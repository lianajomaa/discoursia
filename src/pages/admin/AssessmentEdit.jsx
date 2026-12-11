/**
 * FINAL ASSESSMENT  —  /admin/courses/:courseId/assessment
 * The quiz that stands between the last lesson and the certificate.
 */

import { ExternalLink } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { must, useAdminQuery } from '../../lib/admin'
import { loadCourseTree, treePrefix } from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import QuizEditor, { QuizSection } from '../../components/admin/QuizEditor'
import { AdminPage, Empty, Query, useAdmin, useSave } from '../../components/admin/AdminUI'

function AssessmentEdit() {
  const { courseId } = useParams()
  const catalog = useCatalog()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const query = useAdminQuery(`assessment:${courseId}`, () => loadCourseTree(courseId))

  return (
    <Query query={query} label="Loading…">
      {(tree) => {
        if (!tree.course) {
          return (
            <AdminPage title="Course not found" back={{ to: '/admin/courses', label: 'Courses' }}>
              <Empty>This course no longer exists.</Empty>
            </AdminPage>
          )
        }
        const { course } = tree
        const quiz = tree.quizzes.find((q) => q.kind === 'final_assessment')

        const create = () =>
          run(async () => {
            const row = must(
              await supabase
                .from('quizzes')
                .insert({
                  course_id: course.id,
                  kind: 'final_assessment',
                  key: `${treePrefix(tree)}-final`,
                  title: 'Final Assessment',
                  passing_score: 70,
                })
                .select('*')
                .single()
            )
            query.setData((t) => ({ ...t, quizzes: [...t.quizzes, row] }))
            catalog.reload()
          }, 'Final assessment added. Now add its questions.')

        const remove = async () => {
          const ok = await confirm({
            title: 'Delete the final assessment?',
            body: "All its questions and students' results are deleted. After this, finishing every lesson is enough for the certificate. This cannot be undone.",
            action: 'Delete assessment',
            typeToConfirm: 'DELETE',
          })
          if (!ok) return
          await run(async () => {
            must(await supabase.from('quizzes').delete().eq('id', quiz.id).select('id').single())
            query.setData((t) => ({ ...t, quizzes: t.quizzes.filter((q) => q.id !== quiz.id) }))
            catalog.reload()
          }, 'Final assessment deleted.')
        }

        return (
          <AdminPage
            title="Final assessment"
            lead={course.title}
            back={{ to: `/admin/courses/${course.id}`, label: course.title }}
            actions={
              quiz ? (
                <a className="btn btn--ghost btn--sm" href={`/courses/${course.slug}/assessment`} target="_blank" rel="noreferrer">
                  Preview as student <ExternalLink size={14} aria-hidden="true" />
                </a>
              ) : null
            }
          >
            <QuizSection
              title="Final assessment"
              lead="Students must pass it to earn the certificate. They see the correct answers only once they pass."
              quiz={quiz}
              onCreate={create}
              creating={busy}
            >
              {quiz ? (
                <QuizEditor
                  quiz={quiz}
                  onQuizChange={(row) => {
                    if (row) query.setData((t) => ({ ...t, quizzes: t.quizzes.map((q) => (q.id === row.id ? row : q)) }))
                    catalog.reload()
                  }}
                  onDeleteQuiz={remove}
                />
              ) : null}
            </QuizSection>
          </AdminPage>
        )
      }}
    </Query>
  )
}

export default AssessmentEdit
