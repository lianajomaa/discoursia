/**
 * FINAL ASSESSMENT  —  /admin/courses/:courseId/assessment
 * The quiz that stands between the last lesson and the certificate.
 * Deleting it asks first and says what happens to students' results.
 */

import { ExternalLink } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { must, useAdminQuery } from '../../lib/admin'
import { hasAr, loadCourseTree, treePrefix } from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import { useT } from '../../i18n/index.jsx'
import { ArabicPending } from '../../components/admin/BilingualField'
import QuizEditor, { QuizSection } from '../../components/admin/QuizEditor'
import { AdminPage, Empty, Query, useAdmin, useSave } from '../../components/admin/AdminUI'

function AssessmentEdit() {
  const { t } = useT()
  const { courseId } = useParams()
  const catalog = useCatalog()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const query = useAdminQuery(`assessment:${courseId}`, () => loadCourseTree(courseId))

  return (
    <Query query={query} label={t('common.loading')}>
      {(tree) => {
        if (!tree.course) {
          return (
            <AdminPage title={t('ac.page.courseNotFound')} back={{ to: '/admin/courses', label: t('ac.list.title') }}>
              <Empty>{t('ac.page.courseGone')}</Empty>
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
                  ...(hasAr(course) ? { title_ar: 'التقييم النهائي' } : {}),
                  passing_score: 70,
                })
                .select('*')
                .single()
            )
            query.setData((t) => ({ ...t, quizzes: [...t.quizzes, row] }))
            catalog.reload()
          }, t('ac.final.added'))

        const remove = async () => {
          const ok = await confirm({
            title: t('ac.final.deleteTitle'),
            body: t('ac.final.deleteBody'),
            action: t('ac.final.delete'),
          })
          if (!ok) return
          await run(async () => {
            must(await supabase.from('quizzes').delete().eq('id', quiz.id).select('id').single())
            query.setData((t) => ({ ...t, quizzes: t.quizzes.filter((q) => q.id !== quiz.id) }))
            catalog.reload()
          }, t('ac.final.deleted'))
        }

        return (
          <AdminPage
            title={t('ac.final.title')}
            lead={course.title}
            back={{ to: `/admin/courses/${course.id}?step=2`, label: course.title }}
            actions={
              quiz ? (
                <a className="btn btn--ghost btn--sm" href={`/courses/${course.slug}/assessment`} target="_blank" rel="noreferrer">
                  {t('ac.previewStudent')} <ExternalLink size={14} aria-hidden="true" />
                </a>
              ) : null
            }
          >
            <ArabicPending show={!hasAr(course)} />

            <QuizSection
              title={t('ac.final.title')}
              lead={t('ac.final.lead')}
              addLabel={t('ac.final.addShort')}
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
