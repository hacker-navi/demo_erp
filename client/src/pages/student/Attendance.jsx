/**
 * Student Attendance Page — Detailed subject-wise attendance
 */
import { useQuery } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { PageHeader, AttendanceBadge, EmptyState } from '@/components/ui'

export default function StudentAttendance() {
  const { data: subjects, isLoading } = useQuery({
    queryKey: ['student-attendance'],
    queryFn: () => studentApi.getAttendance(),
    select: res => res.data.data,
  })

  const overall = subjects?.length > 0 ? {
    total: subjects.reduce((s, a) => s + a.total_classes, 0),
    present: subjects.reduce((s, a) => s + a.classes_present, 0),
  } : null

  const overallPct = overall && overall.total > 0 ? Math.round((overall.present / overall.total) * 100) : 0

  return (
    <div className="space-y-6">
      <PageHeader title="My Attendance" subtitle="Subject-wise attendance breakdown" />

      {/* Overall Summary */}
      {overall && (
        <div className="card flex items-center gap-6">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold border-4 shrink-0 ${overallPct >= 75 ? 'border-green-400 text-green-600 bg-green-50' : overallPct >= 60 ? 'border-yellow-400 text-yellow-600 bg-yellow-50' : 'border-red-400 text-red-600 bg-red-50'}`}>
            {overallPct}%
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">Overall Attendance</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{overall.present} present out of {overall.total} total classes</p>
            <AttendanceBadge percentage={overallPct} />
          </div>
          {overallPct < 75 && (
            <div className="ml-auto p-4 bg-red-50 dark:bg-red-900/20 rounded-xl text-sm text-red-700 dark:text-red-400">
              ⚠️ <strong>Warning:</strong> Your attendance is below 75%!<br />
              You need to attend more classes to appear for exams.
            </div>
          )}
        </div>
      )}

      {/* Subject Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({length:6}).map((_,i) => <div key={i} className="card h-32 bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : (subjects||[]).length === 0 ? (
        <EmptyState icon="✅" title="No attendance records yet" message="Attendance will appear here once your faculty marks it" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(subjects||[]).map(a => {
            const barWidth = Math.min(a.attendance_percentage, 100)
            const barColor = a.attendance_percentage >= 75 ? 'bg-green-500' : a.attendance_percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
            return (
              <div key={a.subject_id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{a.subject_name}</p>
                    <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-gray-500">{a.subject_code}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{a.attendance_percentage}%</p>
                    <AttendanceBadge percentage={a.attendance_percentage} />
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-3">
                  <div className={`h-2 rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${barWidth}%` }} />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="font-bold text-gray-900 dark:text-white">{a.total_classes}</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                  <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="font-bold text-green-600">{a.classes_present}</p>
                    <p className="text-xs text-green-500">Present</p>
                  </div>
                  <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <p className="font-bold text-red-500">{a.classes_absent}</p>
                    <p className="text-xs text-red-400">Absent</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
