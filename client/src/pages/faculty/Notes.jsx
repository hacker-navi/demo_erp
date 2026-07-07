/**
 * Faculty Notes / Study Materials Upload Page
 */
import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { facultyApi } from '@/api/faculty'
import { PageHeader, Badge, EmptyState } from '@/components/ui'
import toast from 'react-hot-toast'

export default function FacultyNotes() {
  const qc = useQueryClient()
  const fileRef = useRef(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', note_type: 'lecture_notes', subject_id: '' })
  const [file, setFile] = useState(null)

  const { data: subjects } = useQuery({ queryKey: ['faculty-subjects'], queryFn: () => facultyApi.getMySubjects(), select: res => res.data.data })
  const { data: notes, isLoading } = useQuery({ queryKey: ['faculty-notes'], queryFn: () => facultyApi.getMyNotes(), select: res => res.data.data })

  const uploadMutation = useMutation({
    mutationFn: facultyApi.uploadNote,
    onSuccess: () => { qc.invalidateQueries(['faculty-notes']); toast.success('Note uploaded!'); setShowForm(false); setFile(null); setForm({ title: '', description: '', note_type: 'lecture_notes', subject_id: '' }) },
    onError: err => toast.error(err.response?.data?.message || 'Upload failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: facultyApi.deleteNote,
    onSuccess: () => { qc.invalidateQueries(['faculty-notes']); toast.success('Note deleted') },
  })

  const handleUpload = () => {
    if (!form.title || !form.subject_id || !file) { toast.error('Fill all required fields and select a file'); return }
    const fd = new FormData()
    fd.append('title', form.title)
    fd.append('description', form.description)
    fd.append('note_type', form.note_type)
    fd.append('subject_id', form.subject_id)
    fd.append('file', file)
    uploadMutation.mutate(fd)
  }

  const typeIcons = { lecture_notes: '📄', assignment: '📋', reference: '📚', lab_manual: '🔬', question_paper: '📝' }
  const typeColors = { lecture_notes: 'blue', assignment: 'orange', reference: 'green', lab_manual: 'purple', question_paper: 'red' }

  const formatSize = (bytes) => {
    if (!bytes) return '—'
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Study Materials"
        subtitle="Upload notes, references, and lab manuals for your students"
        actions={<button onClick={() => setShowForm(p => !p)} className="btn-primary">{showForm ? '✕ Cancel' : '+ Upload Material'}</button>}
      />

      {/* Upload Form */}
      {showForm && (
        <div className="card border-2 border-primary-200 dark:border-primary-800">
          <h3 className="section-title mb-4">Upload Study Material</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Title *</label>
              <input className="form-input" placeholder="e.g. Unit 1 - Introduction to OOP" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">Subject *</label>
              <select className="form-input" value={form.subject_id} onChange={e => setForm(p => ({ ...p, subject_id: e.target.value }))}>
                <option value="">Select Subject</option>
                {(subjects || []).map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Material Type</label>
              <select className="form-input" value={form.note_type} onChange={e => setForm(p => ({ ...p, note_type: e.target.value }))}>
                <option value="lecture_notes">Lecture Notes</option>
                <option value="reference">Reference Material</option>
                <option value="lab_manual">Lab Manual</option>
                <option value="question_paper">Question Paper</option>
                <option value="assignment">Assignment Brief</option>
              </select>
            </div>
            <div>
              <label className="form-label">File * (PDF, PPT, DOCX — max 50MB)</label>
              <input ref={fileRef} type="file" accept=".pdf,.ppt,.pptx,.docx,.doc" onChange={e => setFile(e.target.files[0])}
                className="form-input file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-primary-100 file:text-primary-700 file:text-sm cursor-pointer" />
              {file && <p className="text-xs text-green-600 mt-1">✓ {file.name} ({formatSize(file.size)})</p>}
            </div>
            <div className="md:col-span-2">
              <label className="form-label">Description (optional)</label>
              <textarea rows={2} className="form-input" placeholder="Brief description for students..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
          </div>
          <button onClick={handleUpload} disabled={uploadMutation.isPending} className="btn-primary mt-4">
            {uploadMutation.isPending ? '⬆ Uploading...' : '⬆ Upload Material'}
          </button>
        </div>
      )}

      {/* Notes List */}
      <div className="card p-0">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="section-title">Uploaded Materials ({notes?.length || 0})</h3>
        </div>
        {isLoading ? (
          <div className="p-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse" />)}</div>
        ) : (notes || []).length === 0 ? (
          <EmptyState icon="📄" title="No materials uploaded yet" message="Upload lecture notes, references, or lab manuals for your students" />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {(notes || []).map(note => (
              <div key={note.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                <div className="text-3xl">{typeIcons[note.note_type] || '📄'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{note.title}</p>
                  {note.description && <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{note.description}</p>}
                  <div className="flex items-center gap-3 mt-1">
                    <Badge variant={typeColors[note.note_type] || 'gray'}>{note.note_type.replace('_', ' ')}</Badge>
                    <span className="text-xs text-gray-400">{note.file_name}</span>
                    <span className="text-xs text-gray-400">{formatSize(note.file_size)}</span>
                    <span className="text-xs text-gray-400">⬇ {note.download_count} downloads</span>
                  </div>
                </div>
                <button
                  onClick={() => window.confirm('Delete this material?') && deleteMutation.mutate(note.id)}
                  className="text-sm text-red-600 hover:text-red-800 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors shrink-0"
                >
                  🗑 Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
