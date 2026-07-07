/**
 * Faculty Students Page — View students and send announcements
 */
import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { facultyApi } from '@/api/faculty'
import { PageHeader, EmptyState, Modal } from '@/components/ui'
import toast from 'react-hot-toast'

export default function FacultyStudents() {
  const [sectionId, setSectionId] = useState('')
  const [inputId, setInputId] = useState('')
  const [announcementModal, setAnnouncementModal] = useState(false)
  const [announcement, setAnnouncement] = useState({ title: '', message: '' })

  const { data: students, isLoading, refetch } = useQuery({
    queryKey: ['section-students-view', sectionId],
    queryFn: () => facultyApi.getSectionStudents(sectionId),
    select: res => res.data.data,
    enabled: !!sectionId,
  })

  const announceMutation = useMutation({
    mutationFn: () => facultyApi.sendAnnouncement(sectionId, announcement.title, announcement.message),
    onSuccess: () => { toast.success(`Announcement sent to ${students?.length || 0} students!`); setAnnouncementModal(false); setAnnouncement({ title: '', message: '' }) },
    onError: () => toast.error('Failed to send announcement'),
  })

  return (
    <div className="space-y-6">
      <PageHeader title="My Students" subtitle="View enrolled students and send announcements" />

      {/* Section Selector */}
      <div className="card">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="form-label">Enter Section ID to Load Students</label>
            <input type="text" className="form-input" placeholder="e.g. 659f12345678901234567890 (get ID from Admin)" value={inputId} onChange={e => setInputId(e.target.value)} />
          </div>
          <button onClick={() => setSectionId(inputId)} className="btn-primary h-10 px-6">Load Students</button>
        </div>
      </div>

      {/* Students Grid */}
      {sectionId && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Section {sectionId} — {students?.length || 0} Students</h3>
            {students && students.length > 0 && (
              <button onClick={() => setAnnouncementModal(true)} className="btn-primary">📢 Send Announcement</button>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({length:8}).map((_,i) => <div key={i} className="h-20 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse" />)}
            </div>
          ) : (students||[]).length === 0 ? (
            <EmptyState icon="👥" title="No students found" message="This section has no enrolled students yet" />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {(students||[]).map(s => (
                <div key={s.id} className="p-3 border border-gray-200 dark:border-gray-700 rounded-xl text-center hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-bold text-lg mx-auto mb-2">
                    {s.first_name?.[0]?.toUpperCase()}
                  </div>
                  <p className="font-medium text-sm text-gray-900 dark:text-white">{s.first_name} {s.last_name}</p>
                  <p className="text-xs text-gray-400 font-mono">{s.roll_number}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Announcement Modal */}
      <Modal isOpen={announcementModal} onClose={() => setAnnouncementModal(false)} title="Send Announcement">
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">This will notify all <strong>{students?.length}</strong> students in section {sectionId}.</p>
          <div><label className="form-label">Title *</label><input className="form-input" placeholder="e.g. Class Postponed Tomorrow" value={announcement.title} onChange={e => setAnnouncement(p => ({ ...p, title: e.target.value }))} /></div>
          <div><label className="form-label">Message *</label><textarea rows={4} className="form-input" placeholder="Write your announcement..." value={announcement.message} onChange={e => setAnnouncement(p => ({ ...p, message: e.target.value }))} /></div>
          <div className="flex gap-3">
            <button onClick={() => announceMutation.mutate()} disabled={!announcement.title || !announcement.message || announceMutation.isPending} className="btn-primary flex-1">
              {announceMutation.isPending ? 'Sending...' : '📢 Send to All Students'}
            </button>
            <button onClick={() => setAnnouncementModal(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
