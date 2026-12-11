/**
 * QUIZ EDITOR — one knowledge check or final assessment.
 *
 * Settings (title, description, pass mark) and its questions: the prompt,
 * 2–10 options, which one is correct, and an explanation shown after
 * answering. Questions and answers are stored apart: students can read
 * questions (with access) but never quiz_answer_keys.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { must, swapOrder, useAdminQuery } from '../../lib/admin'
import { Card, Empty, MoveButtons, Query, SaveButton, TextArea, TextInput, useAdmin, useSave, useUnsavedWarning } from './AdminUI'

const LETTERS = 'ABCDEFGHIJ'

async function loadQuestions(quizId) {
  const questions = must(
    await supabase.from('quiz_questions').select('id, position, prompt, options').eq('quiz_id', quizId).order('position').order('id')
  )
  const keys = questions.length
    ? must(
        await supabase
          .from('quiz_answer_keys')
          .select('question_id, correct_index, explanation')
          .in('question_id', questions.map((q) => q.id))
      )
    : []
  const byId = new Map(keys.map((k) => [k.question_id, k]))
  return questions.map((q) => ({
    ...q,
    correct_index: byId.get(q.id)?.correct_index ?? null,
    explanation: byId.get(q.id)?.explanation ?? '',
  }))
}

function QuizSettings({ quiz, onSaved }) {
  const [run, busy] = useSave()
  const [form, setForm] = useState({
    title: quiz.title,
    description: quiz.description || '',
    passing_score: quiz.passing_score,
  })
  const dirty =
    form.title !== quiz.title || form.description !== (quiz.description || '') || Number(form.passing_score) !== quiz.passing_score
  useUnsavedWarning(dirty)

  const save = async (event) => {
    event.preventDefault()
    await run(async () => {
      const row = must(
        await supabase
          .from('quizzes')
          .update({ title: form.title.trim(), description: form.description.trim(), passing_score: Number(form.passing_score) })
          .eq('id', quiz.id)
          .select('*')
          .single()
      )
      onSaved(row)
    })
  }

  return (
    <form className="adm-form" onSubmit={save}>
      <div className="adm-two">
        <TextInput label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required maxLength={200} />
        <TextInput
          label="Pass mark (%)"
          type="number"
          min={0}
          max={100}
          value={form.passing_score}
          onChange={(v) => setForm({ ...form, passing_score: v })}
          required
        />
      </div>
      {quiz.kind === 'final_assessment' ? (
        <TextArea label="Description" optional rows={2} value={form.description} onChange={(v) => setForm({ ...form, description: v })} maxLength={2000} />
      ) : null}
      <div className="adm-form-actions">
        <SaveButton busy={busy} disabled={busy || !dirty}>
          Save settings
        </SaveButton>
        {dirty ? <span className="adm-unsaved">Unsaved changes</span> : null}
      </div>
    </form>
  )
}

function QuestionForm({ question, number, onSaved, onCancel, onDelete, position, quizId }) {
  const [run, busy] = useSave()
  const [prompt, setPrompt] = useState(question?.prompt || '')
  const [options, setOptions] = useState(question?.options?.length ? question.options : ['', '', '', ''])
  const [correct, setCorrect] = useState(question?.correct_index ?? null)
  const [explanation, setExplanation] = useState(question?.explanation || '')
  const isNew = !question

  const filled = options.map((o) => o.trim())
  const problem = !prompt.trim()
    ? 'Write the question.'
    : filled.filter(Boolean).length < 2
      ? 'Give at least two options.'
      : filled.some((o) => !o)
        ? 'Fill in or remove the empty option.'
        : correct == null || correct >= options.length
          ? 'Choose the correct answer.'
          : ''

  const dirty =
    isNew ||
    prompt !== question.prompt ||
    JSON.stringify(options) !== JSON.stringify(question.options) ||
    correct !== question.correct_index ||
    explanation !== question.explanation
  useUnsavedWarning(dirty && (prompt || options.some(Boolean)))

  const setOption = (i, value) => setOptions((list) => list.map((o, j) => (j === i ? value : o)))
  const removeOption = (i) => {
    setOptions((list) => list.filter((_, j) => j !== i))
    if (correct === i) setCorrect(null)
    else if (correct > i) setCorrect(correct - 1)
  }

  const save = async (event) => {
    event.preventDefault()
    if (problem) return
    await run(async () => {
      let row
      if (isNew) {
        row = must(
          await supabase
            .from('quiz_questions')
            .insert({ quiz_id: quizId, position, prompt: prompt.trim(), options: filled })
            .select('id, position, prompt, options')
            .single()
        )
      } else {
        row = must(
          await supabase
            .from('quiz_questions')
            .update({ prompt: prompt.trim(), options: filled })
            .eq('id', question.id)
            .select('id, position, prompt, options')
            .single()
        )
      }
      must(
        await supabase
          .from('quiz_answer_keys')
          .upsert({ question_id: row.id, correct_index: correct, explanation: explanation.trim() })
          .select('question_id')
          .single()
      )
      onSaved({ ...row, correct_index: correct, explanation: explanation.trim() }, isNew)
    }, isNew ? 'Question added.' : 'Question saved.')
  }

  return (
    <form className="adm-form adm-question" onSubmit={save}>
      <TextArea label={`Question ${number}`} rows={2} value={prompt} onChange={setPrompt} maxLength={2000} required />

      <fieldset className="adm-options">
        <legend>Options — choose the correct one</legend>
        {options.map((option, i) => (
          <div key={i} className={correct === i ? 'adm-option is-correct' : 'adm-option'}>
            <label className="adm-radio" title="Correct answer">
              <input type="radio" name={`correct-${question?.id || 'new'}`} checked={correct === i} onChange={() => setCorrect(i)} />
              <span>{LETTERS[i]}</span>
            </label>
            <input
              value={option}
              onChange={(e) => setOption(i, e.target.value)}
              aria-label={`Option ${LETTERS[i]}`}
              maxLength={500}
              placeholder={`Option ${LETTERS[i]}`}
            />
            {options.length > 2 ? (
              <button type="button" className="adm-x" aria-label={`Remove option ${LETTERS[i]}`} onClick={() => removeOption(i)}>
                &times;
              </button>
            ) : null}
          </div>
        ))}
        {options.length < 10 ? (
          <button type="button" className="adm-textlink" onClick={() => setOptions((list) => [...list, ''])}>
            + Add an option
          </button>
        ) : null}
      </fieldset>

      <TextArea
        label="Explanation"
        optional
        hint="Shown after answering (for the final assessment, only once it is passed)."
        rows={2}
        value={explanation}
        onChange={setExplanation}
        maxLength={4000}
      />

      <div className="adm-form-actions">
        <SaveButton busy={busy} disabled={busy || Boolean(problem) || !dirty}>
          {isNew ? 'Add question' : 'Save question'}
        </SaveButton>
        {problem && dirty ? <span className="adm-unsaved">{problem}</span> : null}
        {onCancel ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
        {onDelete ? (
          <button type="button" className="adm-textlink is-danger" onClick={onDelete} disabled={busy}>
            Delete question
          </button>
        ) : null}
      </div>
    </form>
  )
}

function QuizEditor({ quiz, onQuizChange, onDeleteQuiz }) {
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const query = useAdminQuery(`quiz:${quiz.id}`, () => loadQuestions(quiz.id))
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)

  const removeQuestion = async (question) => {
    const ok = await confirm({
      title: 'Delete this question?',
      body: `"${question.prompt.slice(0, 120)}" and its answer are deleted. This cannot be undone.`,
      action: 'Delete question',
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.from('quiz_questions').delete().eq('id', question.id).select('id').single()),
      'Question deleted.'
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
    }, 'Order saved.')
  }

  return (
    <>
      <QuizSettings key={quiz.updated_at} quiz={quiz} onSaved={(row) => onQuizChange?.(row)} />

      <div className="adm-sub">
        <h3>Questions</h3>
        <Query query={query} label="Loading questions…">
          {(list) => (
            <>
              {list.length === 0 && !adding ? <Empty>No questions yet. Students see “questions are being written”.</Empty> : null}
              <ol className="adm-questions">
                {list.map((q, i) =>
                  editing === q.id ? (
                    <li key={q.id}>
                      <QuestionForm
                        question={q}
                        number={i + 1}
                        quizId={quiz.id}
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
                        label={`question ${i + 1}`}
                        onUp={i > 0 && !busy ? () => move(list, i, -1) : null}
                        onDown={i < list.length - 1 && !busy ? () => move(list, i, 1) : null}
                      />
                      <button type="button" className="adm-question-summary" onClick={() => setEditing(q.id)}>
                        <strong>
                          {i + 1}. {q.prompt}
                        </strong>
                        <span>
                          {q.correct_index == null ? (
                            <em className="adm-warn">No correct answer set</em>
                          ) : (
                            <>Correct: {LETTERS[q.correct_index]}. {q.options[q.correct_index]}</>
                          )}
                          {' · '}
                          {q.options.length} options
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
                    Add a question
                  </button>
                  {onDeleteQuiz ? (
                    <button type="button" className="adm-textlink is-danger" onClick={onDeleteQuiz}>
                      Delete this quiz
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
export function QuizSection({ title, lead, quiz, onCreate, creating, children }) {
  return (
    <Card title={title} lead={lead}>
      {quiz ? (
        children
      ) : (
        <div className="adm-form-actions">
          <button type="button" className="btn btn--solid btn--sm" onClick={onCreate} disabled={creating}>
            {creating ? 'Creating…' : `Add ${title.toLowerCase()}`}
          </button>
        </div>
      )}
    </Card>
  )
}

export default QuizEditor
