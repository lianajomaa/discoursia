/**
 * QUIZ EDITOR — one knowledge check or final assessment.
 *
 * Settings (title, description, pass mark) and its questions: the prompt,
 * 2–10 options, which one is correct, and an explanation shown after
 * answering. Questions and answers are stored apart: students can read
 * questions (with access) but never quiz_answer_keys.
 *
 * Arabic (update 005): title, description, prompt, options and explanation
 * have Arabic twins. They show only once the columns exist.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { must, swapOrder, useAdminQuery } from '../../lib/admin'
import { arabicMissing, hasAr } from '../../lib/adminCourse'
import { useT } from '../../i18n/index.jsx'
import BilingualField, { MissingMark } from './BilingualField'
import { Card, Empty, MoveButtons, Query, SaveButton, TextInput, useAdmin, useSave, useUnsavedWarning } from './AdminUI'

const LETTERS = 'ABCDEFGHIJ'

async function loadQuestions(quizId) {
  const questions = must(
    await supabase.from('quiz_questions').select('*').eq('quiz_id', quizId).order('position').order('id')
  )
  const keys = questions.length
    ? must(
        await supabase
          .from('quiz_answer_keys')
          .select('*')
          .in('question_id', questions.map((q) => q.id))
      )
    : []
  const byId = new Map(keys.map((k) => [k.question_id, k]))
  return questions.map((q) => ({
    ...q,
    correct_index: byId.get(q.id)?.correct_index ?? null,
    explanation: byId.get(q.id)?.explanation ?? '',
    explanation_ar: byId.get(q.id)?.explanation_ar ?? '',
  }))
}

function QuizSettings({ quiz, onSaved }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const ar = hasAr(quiz)
  const [form, setForm] = useState({
    title: quiz.title,
    description: quiz.description || '',
    passing_score: quiz.passing_score,
    title_ar: quiz.title_ar || '',
    description_ar: quiz.description_ar || '',
  })
  const dirty =
    form.title !== quiz.title ||
    form.description !== (quiz.description || '') ||
    Number(form.passing_score) !== quiz.passing_score ||
    (ar && (form.title_ar !== (quiz.title_ar || '') || form.description_ar !== (quiz.description_ar || '')))
  useUnsavedWarning(dirty)

  const passField = (
    <TextInput
      label={t('ac.quiz.passMark')}
      type="number"
      min={0}
      max={100}
      value={form.passing_score}
      onChange={(v) => setForm({ ...form, passing_score: v })}
      required
    />
  )

  const save = async (event) => {
    event.preventDefault()
    await run(async () => {
      const row = must(
        await supabase
          .from('quizzes')
          .update({
            title: form.title.trim(),
            description: form.description.trim(),
            passing_score: Number(form.passing_score),
            ...(ar ? { title_ar: form.title_ar.trim(), description_ar: form.description_ar.trim() } : {}),
          })
          .eq('id', quiz.id)
          .select('*')
          .single()
      )
      onSaved(row)
    })
  }

  return (
    <form className="adm-form" onSubmit={save}>
      {ar ? (
        <>
          <BilingualField
            label={t('ac.f.title')}
            value={form.title}
            onChange={(v) => setForm({ ...form, title: v })}
            arValue={form.title_ar}
            onArChange={(v) => setForm({ ...form, title_ar: v })}
            arReady
            required
            maxLength={200}
          />
          <div className="adm-two">{passField}</div>
        </>
      ) : (
        <div className="adm-two">
          <TextInput label={t('ac.f.title')} value={form.title} onChange={(v) => setForm({ ...form, title: v })} required maxLength={200} />
          {passField}
        </div>
      )}
      {quiz.kind === 'final_assessment' ? (
        <BilingualField
          kind="textarea"
          label={t('ac.quiz.description')}
          optional
          rows={2}
          value={form.description}
          onChange={(v) => setForm({ ...form, description: v })}
          arValue={form.description_ar}
          onArChange={(v) => setForm({ ...form, description_ar: v })}
          arReady={ar}
          maxLength={2000}
        />
      ) : null}
      <div className="adm-form-actions">
        <SaveButton busy={busy} disabled={busy || !dirty}>
          {t('ac.quiz.saveSettings')}
        </SaveButton>
        {dirty ? <span className="adm-unsaved">{t('ac.unsaved')}</span> : null}
      </div>
    </form>
  )
}

/** Arabic options to edit: one per English option, or all empty. */
const startArOptions = (question, count) =>
  Array.isArray(question?.options_ar) && question.options_ar.length === count ? question.options_ar : Array(count).fill('')

function QuestionForm({ question, number, onSaved, onCancel, onDelete, position, quizId, arReady }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const [prompt, setPrompt] = useState(question?.prompt || '')
  const [options, setOptions] = useState(question?.options?.length ? question.options : ['', '', '', ''])
  const [correct, setCorrect] = useState(question?.correct_index ?? null)
  const [explanation, setExplanation] = useState(question?.explanation || '')
  // Arabic twins (only used and saved when arReady)
  const [promptAr, setPromptAr] = useState(question?.prompt_ar || '')
  const [optionsAr, setOptionsAr] = useState(() => startArOptions(question, question?.options?.length ? question.options.length : 4))
  const [explanationAr, setExplanationAr] = useState(question?.explanation_ar || '')
  const isNew = !question

  const filled = options.map((o) => o.trim())
  const filledAr = optionsAr.map((o) => o.trim())
  // empty array = no Arabic options; otherwise one per English option
  const savedAr = filledAr.some(Boolean) ? filledAr : []
  const problem = !prompt.trim()
    ? t('ac.q.problemPrompt')
    : filled.filter(Boolean).length < 2
      ? t('ac.q.problemTwo')
      : filled.some((o) => !o)
        ? t('ac.q.problemEmpty')
        : correct == null || correct >= options.length
          ? t('ac.q.problemCorrect')
          : arReady && savedAr.length && savedAr.some((o) => !o)
            ? t('ac.q.problemArabic')
            : ''

  const dirty =
    isNew ||
    prompt !== question.prompt ||
    JSON.stringify(options) !== JSON.stringify(question.options) ||
    correct !== question.correct_index ||
    explanation !== question.explanation ||
    (arReady &&
      (promptAr !== (question.prompt_ar || '') ||
        JSON.stringify(optionsAr) !== JSON.stringify(startArOptions(question, question.options.length)) ||
        explanationAr !== (question.explanation_ar || '')))
  useUnsavedWarning(dirty && (prompt || options.some(Boolean)))

  const setOption = (i, value) => setOptions((list) => list.map((o, j) => (j === i ? value : o)))
  const setOptionAr = (i, value) => setOptionsAr((list) => list.map((o, j) => (j === i ? value : o)))
  const removeOption = (i) => {
    setOptions((list) => list.filter((_, j) => j !== i))
    setOptionsAr((list) => list.filter((_, j) => j !== i))
    if (correct === i) setCorrect(null)
    else if (correct > i) setCorrect(correct - 1)
  }
  const addOption = () => {
    setOptions((list) => [...list, ''])
    setOptionsAr((list) => [...list, ''])
  }

  const save = async (event) => {
    event.preventDefault()
    if (problem) return
    const arQuestion = arReady ? { prompt_ar: promptAr.trim(), options_ar: savedAr } : {}
    const arKey = arReady ? { explanation_ar: explanationAr.trim() } : {}
    await run(async () => {
      let row
      if (isNew) {
        row = must(
          await supabase
            .from('quiz_questions')
            .insert({ quiz_id: quizId, position, prompt: prompt.trim(), options: filled, ...arQuestion })
            .select('*')
            .single()
        )
      } else {
        row = must(
          await supabase
            .from('quiz_questions')
            .update({ prompt: prompt.trim(), options: filled, ...arQuestion })
            .eq('id', question.id)
            .select('*')
            .single()
        )
      }
      must(
        await supabase
          .from('quiz_answer_keys')
          .upsert({ question_id: row.id, correct_index: correct, explanation: explanation.trim(), ...arKey })
          .select('question_id')
          .single()
      )
      onSaved({ ...row, correct_index: correct, explanation: explanation.trim(), explanation_ar: arKey.explanation_ar ?? '' }, isNew)
    }, isNew ? t('ac.q.added') : t('ac.q.saved'))
  }

  return (
    <form className="adm-form adm-question" onSubmit={save}>
      <BilingualField
        kind="textarea"
        label={t('ac.q.number', { n: number })}
        rows={2}
        value={prompt}
        onChange={setPrompt}
        arValue={promptAr}
        onArChange={setPromptAr}
        arReady={arReady}
        maxLength={2000}
        required
      />

      <fieldset className="adm-options">
        <legend>
          {t('ac.q.options')}
          {arReady ? (
            <>
              {' '}
              <MissingMark show={filled.some(Boolean) && filledAr.some((o, i) => !o && filled[i])} />
            </>
          ) : null}
        </legend>
        {options.map((option, i) => {
          const enInput = (
            <input
              value={option}
              onChange={(e) => setOption(i, e.target.value)}
              aria-label={t('ac.q.option', { letter: LETTERS[i] })}
              maxLength={500}
              placeholder={t('ac.q.option', { letter: LETTERS[i] })}
              {...(arReady ? { dir: 'ltr', lang: 'en' } : {})}
            />
          )
          return (
            <div key={i} className={correct === i ? 'adm-option is-correct' : 'adm-option'}>
              <label className="adm-radio" title={t('ac.q.correctAnswer')}>
                <input type="radio" name={`correct-${question?.id || 'new'}`} checked={correct === i} onChange={() => setCorrect(i)} />
                <span>{LETTERS[i]}</span>
              </label>
              {arReady ? (
                <div className="adm-bi">
                  {enInput}
                  <input
                    value={optionsAr[i] ?? ''}
                    onChange={(e) => setOptionAr(i, e.target.value)}
                    aria-label={t('ac.q.optionAr', { letter: LETTERS[i] })}
                    maxLength={500}
                    placeholder={t('ac.q.optionAr', { letter: LETTERS[i] })}
                    dir="rtl"
                    lang="ar"
                  />
                </div>
              ) : (
                enInput
              )}
              {options.length > 2 ? (
                <button type="button" className="adm-x" aria-label={t('ac.q.removeOption', { letter: LETTERS[i] })} onClick={() => removeOption(i)}>
                  &times;
                </button>
              ) : null}
            </div>
          )
        })}
        {options.length < 10 ? (
          <button type="button" className="adm-textlink" onClick={addOption}>
            {t('ac.q.addOption')}
          </button>
        ) : null}
        {arReady ? <small className="adm-muted">{t('ac.q.optionsArHint')}</small> : null}
      </fieldset>

      <BilingualField
        kind="textarea"
        label={t('ac.q.explanation')}
        optional
        hint={t('ac.q.explanationHint')}
        rows={2}
        value={explanation}
        onChange={setExplanation}
        arValue={explanationAr}
        onArChange={setExplanationAr}
        arReady={arReady}
        maxLength={4000}
      />

      <div className="adm-form-actions">
        <SaveButton busy={busy} disabled={busy || Boolean(problem) || !dirty}>
          {isNew ? t('ac.q.add') : t('ac.q.save')}
        </SaveButton>
        {problem && dirty ? <span className="adm-unsaved">{problem}</span> : null}
        {onCancel ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            {t('common.cancel')}
          </button>
        ) : null}
        {onDelete ? (
          <button type="button" className="adm-textlink is-danger" onClick={onDelete} disabled={busy}>
            {t('ac.q.delete')}
          </button>
        ) : null}
      </div>
    </form>
  )
}

function QuizEditor({ quiz, onQuizChange, onDeleteQuiz }) {
  const { t } = useT()
  const { confirm } = useAdmin()
  // questions and answer keys gain their Arabic columns in the same update as quizzes
  const arReady = hasAr(quiz)
  const [run, busy] = useSave()
  const query = useAdminQuery(`quiz:${quiz.id}`, () => loadQuestions(quiz.id))
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)

  const removeQuestion = async (question) => {
    const ok = await confirm({
      title: t('ac.q.deleteTitle'),
      body: t('ac.q.deleteBody', { prompt: question.prompt.slice(0, 120) }),
      action: t('ac.q.delete'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.from('quiz_questions').delete().eq('id', question.id).select('id').single()),
      t('ac.q.deleted')
    )
    if (done) {
      query.setData((list) => list.filter((q) => q.id !== question.id))
      setEditing(null)
      onQuizChange?.()
    }
  }

  const move = async (list, index, direction) => {
    const a = list[index]
    const b = list[index + direction]
    await run(async () => {
      const { aValue, bValue } = await swapOrder('quiz_questions', 'position', a, b)
      query.setData((all) =>
        all
          .map((q) => (q.id === a.id ? { ...q, position: aValue } : q.id === b.id ? { ...q, position: bValue } : q))
          .sort((x, y) => x.position - y.position)
      )
    }, t('ac.orderSaved'))
  }

  return (
    <>
      <QuizSettings key={quiz.updated_at} quiz={quiz} onSaved={(row) => onQuizChange?.(row)} />

      <div className="adm-sub">
        <h3>{t('ac.q.title')}</h3>
        <Query query={query} label={t('ac.q.loading')}>
          {(list) => (
            <>
              {list.length === 0 && !adding ? <Empty>{t('ac.q.empty')}</Empty> : null}
              <ol className="adm-questions">
                {list.map((q, i) =>
                  editing === q.id ? (
                    <li key={q.id}>
                      <QuestionForm
                        question={q}
                        number={i + 1}
                        quizId={quiz.id}
                        arReady={arReady}
                        onCancel={() => setEditing(null)}
                        onDelete={() => removeQuestion(q)}
                        onSaved={(row) => {
                          query.setData((all) => all.map((x) => (x.id === row.id ? row : x)))
                          setEditing(null)
                        }}
                      />
                    </li>
                  ) : (
                    <li key={q.id} className="adm-question-row">
                      <MoveButtons
                        label={t('ac.q.moveLabel', { n: i + 1 })}
                        onUp={i > 0 && !busy ? () => move(list, i, -1) : null}
                        onDown={i < list.length - 1 && !busy ? () => move(list, i, 1) : null}
                      />
                      <button type="button" className="adm-question-summary" onClick={() => setEditing(q.id)}>
                        <strong>
                          {i + 1}. {q.prompt}
                        </strong>
                        <span>
                          {q.correct_index == null ? (
                            <em className="adm-warn">{t('ac.q.noCorrect')}</em>
                          ) : (
                            t('ac.q.correct', { letter: LETTERS[q.correct_index], text: q.options[q.correct_index] })
                          )}
                          {' · '}
                          {t('ac.q.optionCount', { count: q.options.length })}
                          {arReady &&
                          (arabicMissing(q.prompt, q.prompt_ar) ||
                            arabicMissing(q.options, q.options_ar) ||
                            arabicMissing(q.explanation, q.explanation_ar)) ? (
                            <>
                              {' '}
                              <MissingMark show />
                            </>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  )
                )}
              </ol>
              {adding ? (
                <QuestionForm
                  number={list.length + 1}
                  quizId={quiz.id}
                  arReady={arReady}
                  position={(list.at(-1)?.position ?? 0) + 1}
                  onCancel={() => setAdding(false)}
                  onSaved={(row) => {
                    query.setData((all) => [...all, row])
                    setAdding(false)
                    onQuizChange?.()
                  }}
                />
              ) : (
                <div className="adm-form-actions">
                  <button type="button" className="btn btn--solid btn--sm" onClick={() => setAdding(true)} disabled={editing != null}>
                    {t('ac.q.addQuestion')}
                  </button>
                  {onDeleteQuiz ? (
                    <button type="button" className="adm-textlink is-danger" onClick={onDeleteQuiz}>
                      {t('ac.q.deleteQuiz')}
                    </button>
                  ) : null}
                </div>
              )}
            </>
          )}
        </Query>
      </div>
    </>
  )
}

/** The quiz if it exists, otherwise a button that creates it. */
export function QuizSection({ title, lead, addLabel, quiz, onCreate, creating, children }) {
  const { t } = useT()
  return (
    <Card title={title} lead={lead}>
      {quiz ? (
        children
      ) : (
        <div className="adm-form-actions">
          <button type="button" className="btn btn--solid btn--sm" onClick={onCreate} disabled={creating}>
            {creating ? t('ac.creating') : addLabel}
          </button>
        </div>
      )}
    </Card>
  )
}

export default QuizEditor
