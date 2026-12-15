/**
 * OLD QUIZ ADDRESS  —  /courses/:slug/lessons/:lessonId/quiz
 * The knowledge check now lives in the lesson's "Knowledge check" tab, so
 * old links (bookmarks, emails) open it there.
 */

import { Navigate, useParams } from 'react-router-dom'

function QuizPage() {
  const { slug, lessonId } = useParams()
  return <Navigate to={`/courses/${slug}/lessons/${lessonId}?step=check`} replace />
}

export default QuizPage
