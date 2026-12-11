import { Routes, Route } from 'react-router-dom'

import AcademyLayout from './components/academy/AcademyLayout'

import AcademyHome from './pages/AcademyHome'
import PathPage from './pages/PathPage'
import CoursesIndex from './pages/CoursesIndex'
import Packages from './pages/Packages'
import CourseLanding from './pages/CourseLanding'
import LessonPage from './pages/LessonPage'
import QuizPage from './pages/QuizPage'
import ExercisePage from './pages/ExercisePage'
import AssessmentPage from './pages/AssessmentPage'
import Dashboard from './pages/Dashboard'
import CertificatePage from './pages/CertificatePage'
import Checkout from './pages/Checkout'
import About from './pages/About'
import Contact from './pages/Contact'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import NotFound from './pages/NotFound'

import RequireAuth from './components/auth/RequireAuth'
import SignIn from './pages/auth/SignIn'
import SignUp from './pages/auth/SignUp'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import AuthCallback from './pages/auth/AuthCallback'
import AdminHome from './pages/admin/AdminHome'
import VerifyPage from './pages/VerifyPage'
import CatalogGate from './components/CatalogGate'

/**
 * Standalone learning platform.
 *
 * Unlike the version that lived inside the portfolio, the academy homepage is
 * now the site root — there is no second site to share routes with, so every
 * page sits under one layout.
 */
function App() {
  return (
    <Routes>
      <Route element={<AcademyLayout />}>
        <Route path="/" element={<AcademyHome />} />

        {/* Pages built from the course catalogue wait for it to load. */}
        <Route element={<CatalogGate />}>
          <Route path="/students" element={<PathPage audience="students" />} />
          <Route path="/professionals" element={<PathPage audience="professionals" />} />

          <Route path="/courses" element={<CoursesIndex />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/courses/:slug" element={<CourseLanding />} />
          <Route path="/checkout/:planId" element={<Checkout />} />
        </Route>

        {/* Lessons and personal pages need an account; visitors browse the rest. */}
        <Route element={<RequireAuth />}>
          <Route element={<CatalogGate />}>
            <Route path="/courses/:slug/lessons/:lessonId" element={<LessonPage />} />
            <Route path="/courses/:slug/lessons/:lessonId/quiz" element={<QuizPage />} />
            <Route path="/courses/:slug/lessons/:lessonId/exercise" element={<ExercisePage />} />
            <Route path="/courses/:slug/assessment" element={<AssessmentPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/certificate/:slug" element={<CertificatePage />} />
          </Route>
        </Route>

        {/* public: anyone can check a certificate's serial */}
        <Route path="/verify/:serial" element={<VerifyPage />} />

        <Route element={<RequireAuth admin />}>
          <Route path="/admin" element={<AdminHome />} />
        </Route>

        {/* accounts */}
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />

        {/* anything else */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
