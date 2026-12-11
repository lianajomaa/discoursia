/** "Send the confirmation link again", with a one-minute countdown. */

import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { friendlyAuthError } from '../../lib/authMessages'

const WAIT_SECONDS = 60

export function useResend(email, next) {
  const { resendConfirmation } = useAuth()
  const [wait, setWait] = useState(0)
  const [message, setMessage] = useState(null) // { tone, text }

  useEffect(() => {
    if (wait <= 0) return undefined
    const timer = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function resend() {
    setMessage(null)
    const { error } = await resendConfirmation(email, next)
    if (error) {
      setMessage({ tone: 'error', text: friendlyAuthError(error) })
    } else {
      setMessage({ tone: 'info', text: 'Sent. The new link replaces the old one.' })
      setWait(WAIT_SECONDS)
    }
  }

  return { wait, message, resend }
}
