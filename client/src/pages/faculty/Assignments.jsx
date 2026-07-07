/**
 * Faculty Assignments Page — Create assignments and grade submissions
 */
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { facultyApi } from '@/api/faculty'
import { PageHeader, Badge, EmptyState, Modal } from '@/components/ui'
import toast from 'react-hot-toast'

export default function FacultyAssignments() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [gradeModal, setGradeModal] = useState(null) // submission to grade
  const [gradeData, setGradeData] = useState({ marks: '', feedback: '' })
  const [form, setForm] = useState({ title: '', description: '', due_date: '', max_marks: 10, subject_id: '' })
  const [file, setFile] = useState(null)

  const { data: subjects } = useQuery({ queryKey: ['faculty-subjects'], queryFn: () => facultyApi.getMySubjects(), select: res => res.data.data })
  const { data: assignments, isLoading } = useQuery({ queryKey: ['faculty-assignments'], queryFn: () => facultyApi.getMyAssignments(), select: res => res.data.data })
  const { data: submissions } = useQuery({
    queryKey: ['assignment-submissions', selectedAssignment?.id],
    queryFn: () => facultyApi.getSubmissions(selectedAssignment.id),
    select: res => res.data.data,
    enabled: !!selectedAssignment,
  })

  const createMutation = useMutation({
    mutationFn: facultyApi.createAssignment,
    onSuccess: () => { qc.invalidateQueries(['faculty-assignments']); toast.success('Assignment created!'); setShowForm(false); setFile(null); setForm({ title: '', description: '', due_date: '', max_marks: 10, subject_id: '' }) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const gradeMutation = useMutation({
    mutationFn: ({ id, marks, feedback }) => facultyApi.gradeSubmission(id, marks, feedback),
    onSuccess: () => { qc.invalidateQueries(['assignment-submissions']); toast.success('Submission graded!'); setGradeModal(null) },
    onError: () => toast.error('Failed to grade'),
  })

  const handleCreate = () => {
    if (!form.title || !form.subject_id || !form.due_date) { toast.error('Fill all required fields'); return }
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (file) fd.append('file', file)
    createMutation.mutate(fd)
  }

  const statusColors = { submitted: 'blue', graded: 'green', late: 'yellow', pending: 'gray' }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments"
        subtitle="Create and manage student assignments"
        actions={<button onClick={() => setShowForm(p => !p)} className="btn-primary">{showForm ? '✕ Cancel' : '+ Create Assignment'}</button>}
      />

      {/* Create Form */}
      {showForm && (
        <div className="card border-2 border-primary-200 dark:border-primary-800">
          <h3 className="section-title mb-4">Create New Assignment</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="form-label">Title *</label><input className="form-input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></div>
            <div><label className="form-label">Subject *</label>
              <select className="form-input" value={form.subject_id} onChange={e => setForm(p => ({ ...p, subject_id: e.target.value }))}>
                <option value="">Select Subject</option>
                {(subjects||[]).map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
              </select>
            </div>
            <div><label className="form-label">Due Date & Time *</label><input type="datetime-local" className="form-input" value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} /></div>
            <div><label className="form-label">Max Marks</label><input type="number" className="form-input" value={form.max_marks} onChange={e => setForm(p => ({ ...p, max_marks: e.target.value }))} /></div>
            <div className="md:col-span-2"><label className="form-label">Description</label><textarea rows={3} className="form-input" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} /></div>
            <div><label className="form-label">Attachment (optional)</label><input type="file" onChange={e => setFile(e.target.files[0])} className="form-input file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-primary-100 file:text-primary-700 file:text-sm cursor-pointer" /></div>
          </div>
          <button onClick={handleCreate} disabled={createMutation.isPending} className="btn-primary mt-4">{createMutation.isPending ? 'Creating...' : '✓ Create Assignment'}</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assignments List */}
        <div className="card p-0">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700"><h3 className="section-title">My Assignments ({assignments?.length || 0})</h3></div>
          {isLoading ? <div className="p-6 text-gray-400">Loading...</div>
            : (assignments||[]).length === 0 ? <EmptyState icon="📋" title="No assignments yet" />
            : <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {(assignments||[]).map(a => (
                  <div key={a.id}
                    onClick={() => setSelectedAssignment(a)}
                    className={`px-6 py-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors ${selectedAssignment?.id === a.id ? 'bg-primary-50 dark:bg-primary-900/20 border-r-2 border-primary-500' : ''}`}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium text-gray-900 dark:text-white">{a.title}</p>
                      <Badge variant="blue">{a.submissions_count} submissions</Badge>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Due: {new Date(a.due_date).toLocaleString()}</p>
                    <p className="text-xs text-gray-400">Max Marks: {a.max_marks}</p>
                  </div>
                ))}
              </div>
          }
        </div>

        {/* Submissions Panel */}
        <div className="card p-0">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
            <h3 className="section-title">{selectedAssignment ? `Submissions — ${selectedAssignment.title}` : 'Select an assignment'}</h3>
          </div>
          {!selectedAssignment ? (
            <div className="px-6 py-12 text-center text-gray-400">← Click an assignment to see submissions</div>
          ) : (submissions||[]).length === 0 ? (
            <EmptyState icon="📭" title="No submissions yet" message="Students haven't submitted yet" />
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {(submissions||[]).map(s => (
                <div key={s.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{s.student?.name}</p>
                      <p className="text-xs text-gray-400">{s.student?.roll_number} • {s.submitted_at ? new Date(s.submitted_at).toLocaleString() : '—'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={statusColors[s.status] || 'gray'}>{s.status}</Badge>
                      {s.marks_obtained !== null && <span className="text-sm font-semibold text-primary-600">{s.marks_obtained}/{selectedAssignment?.max_marks}</span>}
                    </div>
                  </div>
                  {s.feedback && <p className="text-xs text-gray-500 mt-1 italic">"{s.feedback}"</p>}
                  <div className="flex gap-2 mt-2">
                    {s.file_path && (
                      <a href={`/uploads/${s.file_path}`} target="_blank" rel="noreferrer" className="text-xs text-primary-600 hover:underline">📎 View File</a>
                    )}
                    {s.status !== 'graded' && (
                      <button onClick={() => { setGradeModal(s); setGradeData({ marks: '', feedback: '' }) }} className="text-xs btn-primary py-1 px-2">Grade</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grade Modal */}
      <Modal isOpen={!!gradeModal} onClose={() => setGradeModal(null)} title={`Grade — ${gradeModal?.student?.name}`}>
        <div className="space-y-4">
          <div>
            <label className="form-label">Marks Obtained * (Max: {selectedAssignment?.max_marks})</label>
            <input type="number" min={0} max={selectedAssignment?.max_marks} step={0.5} className="form-input"
              value={gradeData.marks} onChange={e => setGradeData(p => ({ ...p, marks: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Feedback</label>
            <textarea rows={3} className="form-input" placeholder="Comments for the student..."
              value={gradeData.feedback} onChange={e => setGradeData(p => ({ ...p, feedback: e.target.value }))} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => gradeMutation.mutate({ id: gradeModal.id, marks: parseFloat(gradeData.marks), feedback: gradeData.feedback })}
              disabled={gradeMutation.isPending} className="btn-primary flex-1">
              {gradeMutation.isPending ? 'Grading...' : '✓ Submit Grade'}
            </button>
            <button onClick={() => setGradeModal(null)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
