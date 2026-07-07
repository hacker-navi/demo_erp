/**
 * Admin Reports Page — Generate PDF and Excel reports
 */
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '@/api/admin'
import { reportsApi } from '@/api/student'
import { PageHeader } from '@/components/ui'
import toast from 'react-hot-toast'

function downloadBlob(response, filename) {
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export default function AdminReports() {
  const [format, setFormat] = useState('pdf')
  const [loading, setLoading] = useState({})

  const { data: depts } = useQuery({ queryKey: ['departments-all'], queryFn: () => adminApi.getDepartments({ per_page: 100 }), select: res => res.data.data })

  const handleReport = async (type, params, filename) => {
    setLoading(p => ({ ...p, [type]: true }))
    try {
      let response
      if (type === 'attendance') response = await reportsApi.getAttendanceReport({ format, ...params })
      else if (type === 'marks') response = await reportsApi.getMarksReport({ format, ...params })
      else if (type === 'students') response = await reportsApi.getStudentsReport({ format, ...params })
      else if (type === 'faculty') response = await reportsApi.getFacultyReport({ format, ...params })

      const ext = format === 'pdf' ? 'pdf' : 'xlsx'
      downloadBlob(response, `${filename}_${new Date().toISOString().split('T')[0]}.${ext}`)
      toast.success(`${filename} downloaded!`)
    } catch (err) {
      toast.error('Failed to generate report. Check that you have data.')
    } finally {
      setLoading(p => ({ ...p, [type]: false }))
    }
  }

  const reports = [
    { key: 'attendance', label: 'Attendance Report', icon: '✅', desc: 'Student-wise attendance summary for all subjects', filename: 'attendance_report' },
    { key: 'marks', label: 'Marks Report', icon: '📝', desc: 'Published marks/grades for all students and subjects', filename: 'marks_report' },
    { key: 'students', label: 'Student List', icon: '🎓', desc: 'Complete list of all active students', filename: 'students_report' },
    { key: 'faculty', label: 'Faculty Report', icon: '👨‍🏫', desc: 'Complete list of all active faculty members', filename: 'faculty_report' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Generate downloadable PDF and Excel reports" />

      {/* Format Selector */}
      <div className="card flex items-center gap-4 w-fit">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Export Format:</p>
        <div className="flex gap-2">
          {['pdf', 'excel'].map(f => (
            <button key={f} onClick={() => setFormat(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${format === f ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
              {f === 'pdf' ? '📄 PDF' : '📊 Excel'}
            </button>
          ))}
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map(r => (
          <div key={r.key} className="card flex flex-col">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{r.icon}</span>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{r.label}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{r.desc}</p>
              </div>
            </div>
            <button
              onClick={() => handleReport(r.key, {}, r.filename)}
              disabled={loading[r.key]}
              className="btn-primary mt-auto"
            >
              {loading[r.key] ? 'Generating...' : `⬇ Download ${format.toUpperCase()}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
