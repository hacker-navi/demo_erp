/**
 * Student Materials Page — Download study notes and references
 */
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { PageHeader, Pagination, Badge, EmptyState } from '@/components/ui'
import toast from 'react-hot-toast'

export default function StudentMaterials() {
  const [page, setPage] = useState(1)
  const [noteType, setNoteType] = useState('')
  const [downloading, setDownloading] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['student-materials', page, noteType],
    queryFn: () => studentApi.getMaterials({ page, per_page: 10, note_type: noteType || undefined }),
    select: res => res.data,
    keepPreviousData: true,
  })

  const notes = data?.data || []
  const meta = data?.meta || {}

  const handleDownload = async (note) => {
    setDownloading(note.id)
    try {
      const response = await studentApi.downloadMaterial(note.id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', note.file_name)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success(`Downloaded: ${note.file_name}`)
    } catch {
      toast.error('Download failed. Try again.')
    } finally {
      setDownloading(null)
    }
  }

  const typeIcons = { lecture_notes: '📄', reference: '📚', lab_manual: '🔬', question_paper: '📝', assignment: '📋' }
  const typeColors = { lecture_notes: 'blue', reference: 'green', lab_manual: 'purple', question_paper: 'red', assignment: 'orange' }
  const formatSize = (b) => b < 1048576 ? `${(b/1024).toFixed(1)} KB` : `${(b/1048576).toFixed(1)} MB`

  return (
    <div className="space-y-6">
      <PageHeader title="Study Materials" subtitle="Download notes, references, and lab manuals uploaded by your faculty" />

      {/* Filter */}
      <div className="card flex flex-wrap gap-2">
        {['', 'lecture_notes', 'reference', 'lab_manual', 'question_paper', 'assignment'].map(type => (
          <button key={type}
            onClick={() => { setNoteType(type); setPage(1) }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${noteType === type ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
            {type ? typeIcons[type] + ' ' + type.replace('_', ' ') : '🔍 All Materials'}
          </button>
        ))}
      </div>

      {/* Materials List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({length:6}).map((_,i) => <div key={i} className="card h-20 bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : notes.length === 0 ? (
        <EmptyState icon="📚" title="No materials found" message="No study materials have been uploaded for your subjects yet" />
      ) : (
        <div className="card p-0">
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {notes.map(note => (
              <div key={note.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                <div className="text-3xl shrink-0">{typeIcons[note.note_type] || '📄'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{note.title}</p>
                  {note.description && <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{note.description}</p>}
                  <div className="flex items-center gap-3 mt-1">
                    <Badge variant={typeColors[note.note_type] || 'gray'}>{note.note_type?.replace('_', ' ')}</Badge>
                    <span className="text-xs text-gray-400">{note.file_name}</span>
                    {note.file_size && <span className="text-xs text-gray-400">{formatSize(note.file_size)}</span>}
                    <span className="text-xs text-gray-400">⬇ {note.download_count}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleDownload(note)}
                  disabled={downloading === note.id}
                  className="btn-primary text-sm shrink-0"
                >
                  {downloading === note.id ? '⬇ Downloading...' : '⬇ Download'}
                </button>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700">
            <Pagination page={page} totalPages={meta.total_pages || 1} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  )
}
