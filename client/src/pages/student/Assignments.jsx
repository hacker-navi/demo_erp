/**
 * Student Assignments Page — View and submit assignments
 */
import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { PageHeader, Badge, EmptyState, Modal } from '@/components/ui'
import toast from 'react-hot-toast'

export default function StudentAssignments() {
  const qc = useQueryClient()
  const [submitModal, setSubmitModal] = useState(null)
  const [file, setFile] = useState(null)
  const fileRef = useRef(null)

  const { data: assignments, isLoading } = useQuery({
    queryKey: ['student-assignments'],
    queryFn: () => studentApi.getAssignments(),
    select: res => res.data.data,
  })

  const submitMutation = useMutation({
    mutationFn: ({ id, formData }) => studentApi.submitAssignment(id, formData),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries(['student-assignments'])
      toast.success('Assignment submitted successfully! 📤')
      setSubmitModal(null)
      setFile(null)
    },
    onError: err => toast.error(err.response?.data?.message || 'Submission failed'),
  })

  const handleSubmit = () => {
    if (!file) { toast.error('Please select a file'); return }
    const fd = new FormData()
    fd.append('file', file)
    submitMutation.mutate({ id: submitModal.id, formData: fd })
  }

  const pending = assignments?.filter(a => !a.submission && !a.is_overdue) || []
  const submitted = assignments?.filter(a => a.submission) || []
  const overdue = assignments?.filter(a => !a.submission && a.is_overdue) || []

  const statusColor = { submitted: 'blue', graded: 'green', late: 'yellow', pending: 'gray' }

  return (
    <div className="space-y-6">
      <PageHeader title="Assignments" subtitle="View and submit your assignments" />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending', count: pending.length, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
          { label: 'Submitted', count: submitted.length, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Overdue', count: overdue.length, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
        ].map(s => (
          <div key={s.label} className={`card text-center ${s.bg}`}>
            <p className={`text-3xl font-bold ${s.color}`}>{s.count}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({length:4}).map((_,i) => <div key={i} className="card h-24 bg-gray-100 dark:bg-gray-800 animate-pulse" />)}</div>
      ) : (assignments||[]).length === 0 ? (
        <EmptyState icon="📋" title="No assignments yet" />
      ) : (
        <div className="space-y-3">
          {(assignments||[]).map(a => {
            const dueDate = new Date(a.due_date)
            const hoursLeft = Math.round((dueDate - Date.now()) / 3600000)
            return (
              <div key={a.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{a.title}</h3>
                      {a.is_overdue && !a.submission && <Badge variant="red">Overdue</Badge>}
                      {a.submission && <Badge variant={statusColor[a.submission.status] || 'gray'}>{a.submission.status}</Badge>}
                      {!a.submission && !a.is_overdue && <Badge variant="yellow">Due Soon</Badge>}
                    </div>
                    {a.description && <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{a.description}</p>}
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span>📅 Due: {dueDate.toLocaleString()}</span>
                      {!a.submission && !a.is_overdue && hoursLeft > 0 && <span className="text-orange-500 font-medium">⏱ {hoursLeft}h remaining</span>}
                      <span>📊 Max Marks: {a.max_marks}</span>
                    </div>
                    {a.submission?.marks_obtained !== null && a.submission?.marks_obtained !== undefined && (
                      <div className="mt-2 flex items-center gap-3">
                        <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">Score: {a.submission.marks_obtained}/{a.max_marks}</span>
                        {a.submission.feedback && <span className="text-xs text-gray-500 italic">"{a.submission.feedback}"</span>}
                      </div>
                    )}
                  </div>
                  {!a.submission && (
                    <button onClick={() => setSubmitModal(a)} className="btn-primary text-sm shrink-0">
                      📤 Submit
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Submit Modal */}
      <Modal isOpen={!!submitModal} onClose={() => { setSubmitModal(null); setFile(null) }} title={`Submit: ${submitModal?.title}`}>
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Due: {submitModal && new Date(submitModal.due_date).toLocaleString()}</p>
          <div>
            <label className="form-label">Upload Your Work *</label>
            <input ref={fileRef} type="file" onChange={e => setFile(e.target.files[0])}
              className="form-input file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-primary-100 file:text-primary-700 file:text-sm cursor-pointer" />
            {file && <p className="text-xs text-green-600 mt-1">✓ {file.name}</p>}
          </div>
          <div className="flex gap-3">
            <button onClick={handleSubmit} disabled={submitMutation.isPending} className="btn-primary flex-1">
              {submitMutation.isPending ? '⬆ Uploading...' : '📤 Submit Assignment'}
            </button>
            <button onClick={() => { setSubmitModal(null); setFile(null) }} className="btn-secondary flex-1">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
