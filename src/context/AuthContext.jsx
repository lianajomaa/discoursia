/**
 * AUTH CONTEXT
 * ---------------------------------------------------------------------------
 * Who is signed in, their profile, and the account actions (sign up, sign in,
 * sign out, password reset). Every page reads it through useAuth().
 *
 * `isAdmin` only decides what the interface SHOWS. It protects nothing: the
 * database refuses admin reads and writes to anyone who is not an admin,
 * whatever the browser claims.
 * ---------------------------------------------------------------------------
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, siteUrl, supabase } from '../lib/supabase'
import { currentLang } from '../i18n/core'

const AuthContext = createContext(null)

// '*' so profiles.language comes along once update 005 has run (and the
// profile still loads before it has)
const PROFILE_COLUMNS = '*'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  // true until we know whether someone is signed in
  const [loading, setLoading] = useState(isSupabaseConfigured)
  // set when the person arrived from a "reset your password" email
  const [passwordRecovery, setPasswordRecovery] = useState(false)

  /* ---------------- session ---------------- */

  useEffect(() => {
    if (!supabase) return undefined
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })

    // Supabase warns against awaiting other Supabase calls inside this
    // callback, so it only records the change; the profile loads below.
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
      if (event === 'SIGNED_OUT') setPasswordRecovery(false)
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const userId = session?.user?.id ?? null

  /* ---------------- profile ---------------- */

  const loadProfile = useCallback(async (id) => {
    if (!supabase || !id) return null
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', id)
      .maybeSingle()
    if (error) throw error
    return data
  }, [])

  // The profile is stored with the id it belongs to, so a profile left over
  // from a previous account is never shown, and "still loading" is simply
  // "the stored id is not the signed-in id yet".
  useEffect(() => {
    if (!userId) return undefined
    let active = true
    loadProfile(userId)
      .then((data) => active && setProfile({ userId, data }))
      .catch(() => active && setProfile({ userId, data: null }))
    return () => {
      active = false
    }
  }, [userId, loadProfile])

  const currentProfile = userId && profile?.userId === userId ? profile.data : null
  const profileLoading = Boolean(userId) && profile?.userId !== userId

  const refreshProfile = useCallback(async () => {
    if (!userId) return null
    const data = await loadProfile(userId)
    setProfile({ userId, data })
    return data
  }, [userId, loadProfile])

  /* ---------------- actions ---------------- */
  // Each returns { error } (a Supabase error or null) so pages can show it.

  // studyGoal / studyDays: the welcome quiz answers (part 8), kept on the
  // profile by the database's sign-up trigger when they are on its list
  const signUp = useCallback(async ({ fullName, email, password, track, next, studyGoal, studyDays }) => {
    if (!supabase) return { error: new Error('not_configured') }
    const callback = `/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ''}`
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        // Only a name and a track. The role is never sent: the database
        // makes every new account a student, whatever is sent here.
        // the language the visitor is using becomes their profile language
        data: {
          full_name: fullName.trim(),
          track,
          language: currentLang(),
          ...(studyGoal ? { study_goal: studyGoal } : {}),
          ...(studyDays ? { study_days: String(studyDays) } : {}),
        },
        emailRedirectTo: siteUrl(callback),
      },
    })
    return { data, error }
  }, [])

  const resendConfirmation = useCallback(async (email, next) => {
    if (!supabase) return { error: new Error('not_configured') }
    const callback = `/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ''}`
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: siteUrl(callback) },
    })
    return { error }
  }, [])

  const signIn = useCallback(async ({ email, password }) => {
    if (!supabase) return { error: new Error('not_configured') }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    return { data, error }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return { error: null }
    const { error } = await supabase.auth.signOut()
    setProfile(null)
    return { error }
  }, [])

  const sendPasswordReset = useCallback(async (email) => {
    if (!supabase) return { error: new Error('not_configured') }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: siteUrl('/reset-password'),
    })
    return { error }
  }, [])

  const updatePassword = useCallback(async (password) => {
    if (!supabase) return { error: new Error('not_configured') }
    const { error } = await supabase.auth.updateUser({ password })
    if (!error) setPasswordRecovery(false)
    return { error }
  }, [])

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      user: session?.user ?? null,
      profile: currentProfile,
      profileLoading,
      isAdmin: currentProfile?.role === 'admin',
      passwordRecovery,
      refreshProfile,
      signUp,
      resendConfirmation,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
    }),
    [
      loading,
      session,
      currentProfile,
      profileLoading,
      passwordRecovery,
      refreshProfile,
      signUp,
      resendConfirmation,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
