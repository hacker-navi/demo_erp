/**
 * Student Quizzes Page — Attempt online quizzes
 */
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { PageHeader, Badge, EmptyState, Modal } from '@/components/ui'
import toast from 'react-hot-toast'

export default function StudentQuizzes() {
  const qc = useQueryClient()
  const [activeQuiz, setActiveQuiz] = useState(null)
  const [quizData, setQuizData] = useState(null)
  const [answers, setAnswers] = useState({})
  const [resultModal, setResultModal] = useState(null)

  const { data: quizzes, isLoading } = useQuery({
    queryKey: ['student-quizzes'],
    queryFn: () => studentApi.getQuizzes(),
    select: res => res.data.data,
  })

  const startQuiz = async (quiz) => {
    try {
      const res = await studentApi.getQuiz(quiz.id)
      setQuizData(res.data.data)
      setAnswers({})
      setActiveQuiz(quiz)
    } catch {
      toast.error('Failed to load quiz')
    }
  }

  const attemptMutation = useMutation({
    mutationFn: ({ quizId, answers }) => studentApi.attemptQuiz(quizId, answers),
    onSuccess: (res) => {
      qc.invalidateQueries(['student-quizzes'])
      setResultModal(res.data.data)
      setActiveQuiz(null)
      setQuizData(null)
    },
    onError: err => toast.error(err.response?.data?.message || 'Submission failed'),
  })

  const handleSubmit = () => {
    if (Object.keys(answers).length < quizData.questions.length) {
      if (!window.confirm(`You have ${quizData.questions.length - Object.keys(answers).length} unanswered question(s). Submit anyway?`)) return
    }
    attemptMutation.mutate({ quizId: quizData.id, answers })
  }

  if (activeQuiz && quizData) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="card">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{quizData.title}</h2>
            <span className="text-sm text-gray-500">⏱ {quizData.duration_minutes} min</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
            <div className="bg-primary-600 h-2 rounded-full transition-all" style={{ width: `${(Object.keys(answers).length / quizData.questions.length) * 100}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-1">{Object.keys(answers).length} / {quizData.questions.length} answered</p>
        </div>

        {quizData.questions.map((q, idx) => (
          <div key={q.id} className={`card border-2 transition-colors ${answers[q.id] ? 'border-primary-200 dark:border-primary-800' : 'border-transparent'}`}>
            <p className="font-medium text-gray-900 dark:text-white mb-4">
              <span className="text-primary-600 dark:text-primary-400 font-bold mr-2">Q{idx + 1}.</span>
              {q.question_text}
            </p>
            <div className="space-y-2">
              {Object.entries(q.options || {}).filter(([, v]) => v).map(([key, value]) => (
                <button key={key}
                  onClick={() => setAnswers(prev => ({ ...prev, [q.id]: key }))}
                  className={`w-full text-left p-3 rounded-xl border-2 transition-all text-sm ${answers[q.id] === key ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium' : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
                  <span className="font-bold mr-2">{key}.</span>{value}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="flex gap-3">
          <button onClick={handleSubmit} disabled={attemptMutation.isPending} className="btn-primary flex-1 py-3 text-lg">
            {attemptMutation.isPending ? '⌛ Submitting...' : '✓ Submit Quiz'}
          </button>
          <button onClick={() => { setActiveQuiz(null); setQuizData(null) }} className="btn-secondary">Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Online Quizzes" subtitle="Attempt available quizzes for your subjects" />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({length:4}).map((_,i) => <div key={i} className="card h-40 bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : (quizzes||[]).length === 0 ? (
        <EmptyState icon="❓" title="No quizzes available" message="Quizzes published by your faculty will appear here" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(quizzes||[]).map(q => (
            <div key={q.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">{q.title}</h3>
                {q.attempt ? <Badge variant="green">Attempted</Badge> : <Badge variant="blue">Available</Badge>}
              </div>
              {q.description && <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{q.description}</p>}
              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                <span>⏱ {q.duration_minutes} min</span>
                <span>❓ {q.question_count} questions</span>
                <span>📊 {q.total_marks} marks</span>
              </div>
              {q.attempt ? (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <p className="text-sm font-medium text-green-700 dark:text-green-400">
                    ✓ Score: {q.attempt.score} / {q.total_marks} ({q.attempt.percentage}%)
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Submitted: {new Date(q.attempt.submitted_at).toLocaleString()}</p>
                </div>
              ) : (
                <button onClick={() => startQuiz(q)} className="btn-primary w-full">▶ Start Quiz</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Result Modal */}
      <Modal isOpen={!!resultModal} onClose={() => setResultModal(null)} title="Quiz Result 🎉">
        {resultModal && (
          <div className="text-center py-4 space-y-4">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold mx-auto border-4 ${resultModal.percentage >= 60 ? 'border-green-400 bg-green-50 text-green-600' : 'border-red-400 bg-red-50 text-red-600'}`}>
              {resultModal.percentage}%
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">Score: {resultModal.score} / {resultModal.total_marks}</p>
              <p className="text-gray-500 dark:text-gray-400">{resultModal.percentage >= 60 ? '🎉 Great job!' : '📚 Keep practicing!'}</p>
            </div>
            <button onClick={() => setResultModal(null)} className="btn-primary">Close</button>
          </div>
        )}
      </Modal>
    </div>
  )
}
