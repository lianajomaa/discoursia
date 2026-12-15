import { Routes, Route, Navigate } from 'react-router-dom'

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
import WelcomeQuiz from './pages/WelcomeQuiz'
import Help from './pages/Help'
import GroupPage from './pages/GroupPage'
import Groups from './pages/Groups'

import RequireAuth from './components/auth/RequireAuth'
import SignIn from './pages/auth/SignIn'
import SignUp from './pages/auth/SignUp'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import AuthCallback from './pages/auth/AuthCallback'
import AdminLayout from './pages/admin/AdminLayout'
import AdminHome from './pages/admin/AdminHome'
import Students from './pages/admin/Students'
import StudentDetail from './pages/admin/StudentDetail'
import Messages from './pages/admin/Messages'
import Payments from './pages/admin/Payments'
import AdminCourses from './pages/admin/Courses'
import CourseEdit from './pages/admin/CourseEdit'
import LessonEdit from './pages/admin/LessonEdit'
import AssessmentEdit from './pages/admin/AssessmentEdit'
import Plans from './pages/admin/Plans'
import SiteSettings from './pages/admin/SiteSettings'
import Admins from './pages/admin/Admins'
import VerifyPage from './pages/VerifyPage'
import Account from './pages/Account'
import SettingsHub from './pages/admin/SettingsHub'
import AdminHelp from './pages/admin/AdminHelp'
import AdminGroups from './pages/admin/Groups'
import GroupEdit from './pages/admin/GroupEdit'
import Certificates from './pages/admin/Certificates'
import CatalogGate from './components/CatalogGate'
import LearnLayout from './components/learn/LearnLayout'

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
      {/* Learning pages: the slim lesson bar instead of the site header. */}
      <Route element={<LearnLayout />}>
        <Route element={<CatalogGate />}>
          {/* the free preview lesson (and its exercise) opens without an account */}
          <Route element={<RequireAuth allowPreview />}>
            <Route path="/courses/:slug/lessons/:lessonId" element={<LessonPage />} />
            <Route path="/courses/:slug/lessons/:lessonId/exercise" element={<ExercisePage />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="/courses/:slug/assessment" element={<AssessmentPage />} />
          </Route>
        </Route>
      </Route>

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
          {/* the welcome quiz behind "Start free" (no account needed) */}
          <Route path="/start" element={<WelcomeQuiz />} />
        </Route>

        {/* Lessons and personal pages need an account; visitors browse the rest. */}
        <Route element={<RequireAuth />}>
          <Route element={<CatalogGate />}>
            <Route path="/courses/:slug/lessons/:lessonId/quiz" element={<QuizPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/account" element={<Account />} />
            <Route path="/certificate/:slug" element={<CertificatePage />} />
            {/* study groups with weekly milestones (part 12) */}
            <Route path="/groups" element={<Groups />} />
            <Route path="/courses/:slug/group" element={<GroupPage />} />
          </Route>
        </Route>

        {/* public: anyone can check a certificate's serial */}
        <Route path="/verify/:serial" element={<VerifyPage />} />

        {/* admin dashboard: admins only (and the database checks every request) */}
        <Route element={<RequireAuth admin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHome />} />
            <Route path="courses" element={<AdminCourses />} />
            {/* groups: a tab of Courses (part 12) */}
            <Route path="courses/groups" element={<AdminGroups />} />
            <Route path="courses/groups/:groupId" element={<GroupEdit />} />
            <Route path="courses/:courseId" element={<CourseEdit />} />
            <Route path="courses/:courseId/lessons/:lessonId" element={<LessonEdit />} />
            <Route path="courses/:courseId/assessment" element={<AssessmentEdit />} />
            <Route path="students" element={<Students />} />
            <Route path="students/certificates" element={<Certificates />} />
            <Route path="students/:id" element={<StudentDetail />} />
            <Route path="messages" element={<Messages />} />
            <Route path="settings" element={<SettingsHub />}>
              <Route index element={<Navigate to="plans" replace />} />
              <Route path="plans" element={<Plans />} />
              <Route path="site" element={<SiteSettings />} />
              <Route path="admins" element={<Admins />} />
              <Route path="payments" element={<Payments />} />
            </Route>
            <Route path="help" element={<AdminHelp />} />
            {/* old addresses */}
            <Route path="plans" element={<Navigate to="/admin/settings/plans" replace />} />
            <Route path="payments" element={<Navigate to="/admin/settings/payments" replace />} />
            <Route path="admins" element={<Navigate to="/admin/settings/admins" replace />} />
          </Route>
        </Route>

        {/* accounts */}
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        {/* short answers and a way to the team (part 9; part 10 adds messages) */}
        <Route path="/help" element={<Help />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />

        {/* anything else */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
