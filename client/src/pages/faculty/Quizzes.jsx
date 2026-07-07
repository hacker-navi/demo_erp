/**
 * Faculty Quizzes Page — Create quizzes and manage questions
 */
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { facultyApi } from '@/api/faculty'
import { PageHeader, Badge, EmptyState, Modal } from '@/components/ui'
import toast from 'react-hot-toast'

export default function FacultyQuizzes() {
  const qc = useQueryClient()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [showQuestionForm, setShowQuestionForm] = useState(false)
  const [quizForm, setQuizForm] = useState({ title: '', description: '', duration_minutes: 30, subject_id: '' })
  const [qForm, setQForm] = useState({ question_text: '', options: { A: '', B: '', C: '', D: '' }, correct_answer: 'A', explanation: '', marks: 1, order: 1 })

  const { data: subjects } = useQuery({ queryKey: ['faculty-subjects'], queryFn: () => facultyApi.getMySubjects(), select: res => res.data.data })
  const { data: quizzes, isLoading } = useQuery({ queryKey: ['faculty-quizzes'], queryFn: () => facultyApi.getMyQuizzes(), select: res => res.data.data })

  const createQuizMutation = useMutation({
    mutationFn: facultyApi.createQuiz,
    onSuccess: () => { qc.invalidateQueries(['faculty-quizzes']); toast.success('Quiz created!'); setShowCreateForm(false); setQuizForm({ title: '', description: '', duration_minutes: 30, subject_id: '' }) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const addQuestionMutation = useMutation({
    mutationFn: ({ quizId, data }) => facultyApi.addQuestion(quizId, data),
    onSuccess: () => { qc.invalidateQueries(['faculty-quizzes']); toast.success('Question added!'); setShowQuestionForm(false); setQForm({ question_text: '', options: { A: '', B: '', C: '', D: '' }, correct_answer: 'A', explanation: '', marks: 1, order: 1 }) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const publishMutation = useMutation({
    mutationFn: facultyApi.toggleQuizPublish,
    onSuccess: (_, id) => { qc.invalidateQueries(['faculty-quizzes']); toast.success('Quiz status updated!') },
  })

  const handleAddQuestion = () => {
    if (!qForm.question_text || !qForm.options.A || !qForm.options.B) { toast.error('Fill question and at least 2 options'); return }
    addQuestionMutation.mutate({ quizId: selectedQuiz.id, data: qForm })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Quizzes" subtitle="Create and manage online quizzes for your students"
        actions={<button onClick={() => setShowCreateForm(p => !p)} className="btn-primary">{showCreateForm ? '✕ Cancel' : '+ Create Quiz'}</button>}
      />

      {/* Create Quiz Form */}
      {showCreateForm && (
        <div className="card border-2 border-primary-200 dark:border-primary-800">
          <h3 className="section-title mb-4">Create New Quiz</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="form-label">Quiz Title *</label><input className="form-input" value={quizForm.title} onChange={e => setQuizForm(p => ({ ...p, title: e.target.value }))} /></div>
            <div><label className="form-label">Subject *</label>
              <select className="form-input" value={quizForm.subject_id} onChange={e => setQuizForm(p => ({ ...p, subject_id: e.target.value }))}>
                <option value="">Select Subject</option>
                {(subjects||[]).map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
              </select>
            </div>
            <div><label className="form-label">Duration (minutes)</label><input type="number" className="form-input" value={quizForm.duration_minutes} onChange={e => setQuizForm(p => ({ ...p, duration_minutes: parseInt(e.target.value) }))} /></div>
            <div><label className="form-label">Description</label><input className="form-input" value={quizForm.description} onChange={e => setQuizForm(p => ({ ...p, description: e.target.value }))} /></div>
          </div>
          <button onClick={() => createQuizMutation.mutate({ ...quizForm, subject_id: quizForm.subject_id })} disabled={createQuizMutation.isPending} className="btn-primary mt-4">
            {createQuizMutation.isPending ? 'Creating...' : '✓ Create Quiz'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quizzes List */}
        <div className="space-y-3">
          <h3 className="section-title">My Quizzes ({quizzes?.length || 0})</h3>
          {isLoading ? <div className="text-gray-400">Loading...</div>
            : (quizzes||[]).length === 0 ? <EmptyState icon="❓" title="No quizzes yet" />
            : (quizzes||[]).map(q => (
              <div key={q.id}
                onClick={() => setSelectedQuiz(q)}
                className={`card cursor-pointer hover:shadow-md transition-all ${selectedQuiz?.id === q.id ? 'ring-2 ring-primary-500' : ''}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{q.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
                      <span>⏱ {q.duration_minutes} min</span>
                      <span>❓ {q.question_count} questions</span>
                      <span>👥 {q.attempt_count} attempts</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={q.is_published ? 'green' : 'gray'}>{q.is_published ? 'Published' : 'Draft'}</Badge>
                    {q.is_ai_generated && <Badge variant="purple">🤖 AI</Badge>}
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={(e) => { e.stopPropagation(); publishMutation.mutate(q.id) }} className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${q.is_published ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                    {q.is_published ? '⏸ Unpublish' : '▶ Publish'}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setSelectedQuiz(q); setShowQuestionForm(true) }} className="text-xs btn-primary py-1 px-3">
                    + Add Question
                  </button>
                </div>
              </div>
            ))
          }
        </div>

        {/* Questions View */}
        <div className="card p-0">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h3 className="section-title">{selectedQuiz ? `Questions — ${selectedQuiz.title}` : 'Select a Quiz'}</h3>
            {selectedQuiz && <button onClick={() => setShowQuestionForm(true)} className="text-xs btn-primary py-1 px-3">+ Question</button>}
          </div>
          {!selectedQuiz ? (
            <div className="px-6 py-12 text-center text-gray-400">← Select a quiz to see its questions</div>
          ) : showQuestionForm ? (
            <div className="p-6 space-y-4">
              <h4 className="font-semibold">Add Question</h4>
              <div><label className="form-label">Question *</label><textarea rows={2} className="form-input" value={qForm.question_text} onChange={e => setQForm(p => ({ ...p, question_text: e.target.value }))} /></div>
              {['A','B','C','D'].map(opt => (
                <div key={opt}><label className="form-label">Option {opt}</label>
                  <input className="form-input" value={qForm.options[opt]} onChange={e => setQForm(p => ({ ...p, options: { ...p.options, [opt]: e.target.value } }))} />
                </div>
              ))}
              <div className="grid grid-cols-3 gap-3">
                <div><label className="form-label">Correct Answer</label>
                  <select className="form-input" value={qForm.correct_answer} onChange={e => setQForm(p => ({ ...p, correct_answer: e.target.value }))}>
                    {['A','B','C','D'].map(o => <option key={o} value={o}>{o}</option>)}
                  </select></div>
                <div><label className="form-label">Marks</label><input type="number" className="form-input" value={qForm.marks} onChange={e => setQForm(p => ({ ...p, marks: parseFloat(e.target.value) }))} /></div>
                <div><label className="form-label">Order</label><input type="number" className="form-input" value={qForm.order} onChange={e => setQForm(p => ({ ...p, order: parseInt(e.target.value) }))} /></div>
              </div>
              <div><label className="form-label">Explanation (optional)</label><input className="form-input" value={qForm.explanation} onChange={e => setQForm(p => ({ ...p, explanation: e.target.value }))} /></div>
              <div className="flex gap-3">
                <button onClick={handleAddQuestion} disabled={addQuestionMutation.isPending} className="btn-primary flex-1">{addQuestionMutation.isPending ? 'Adding...' : '✓ Add Question'}</button>
                <button onClick={() => setShowQuestionForm(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {selectedQuiz.question_count === 0 ? (
                <EmptyState icon="❓" title="No questions yet" message="Click '+ Question' to add your first question" />
              ) : (
                <div className="p-6 text-sm text-gray-500">
                  This quiz has {selectedQuiz.question_count} question(s). Total marks: {selectedQuiz.total_marks}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
