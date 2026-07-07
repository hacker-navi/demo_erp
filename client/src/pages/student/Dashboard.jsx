/**
 * Student Dashboard Page
 */
import { useQuery } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { StatCard, StatCardSkeleton, PageHeader, Badge, AttendanceBadge } from '@/components/ui'

export default function StudentDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: () => studentApi.getDashboard(),
    select: res => res.data.data,
  })

  const { data: attendance } = useQuery({
    queryKey: ['student-attendance-summary'],
    queryFn: () => studentApi.getAttendance(),
    select: res => res.data.data,
  })

  const stats = [
    { icon: '📊', label: 'CGPA',              value: data?.cgpa ?? '—',                  color: 'blue'   },
    { icon: '✅', label: 'Attendance',         value: data ? `${data.attendance_percentage}%` : '—', color: data?.attendance_percentage >= 75 ? 'green' : 'red' },
    { icon: '📚', label: 'Current Semester',   value: data ? `Sem ${data.current_semester}` : '—', color: 'purple' },
    { icon: '📋', label: 'Pending Assignments', value: data?.pending_assignments ?? '—', color: 'orange' },
    { icon: '🔔', label: 'Notifications',      value: data?.unread_notifications ?? '—', color: 'blue'   },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={data ? `Hello, ${data.student_name?.split(' ')[0]} 👋` : 'Student Dashboard'}
        subtitle={data ? `${data.roll_number} • ${data.department} • ${data.course}` : 'Loading...'}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {isLoading ? Array.from({length:5}).map((_,i)=><StatCardSkeleton key={i}/>)
          : stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Academic Info */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card">
            <h3 className="section-title mb-3">Academic Summary</h3>
            <div className="space-y-2 text-sm">
              {[
                ['Department',  data.department || '—'],
                ['Course',      data.course || '—'],
                ['Section',     data.section || '—'],
                ['Year',        `Year ${data.current_year}`],
                ['Semester',    `Semester ${data.current_semester}`],
                ['CGPA',        data.cgpa || '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">{k}</span>
                  <span className="font-medium text-gray-900 dark:text-white">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="section-title mb-3">Attendance Overview</h3>
            <div className="flex flex-col items-center justify-center h-28">
              <div className={`text-5xl font-bold ${data.attendance_percentage >= 75 ? 'text-green-500' : data.attendance_percentage >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
                {data.attendance_percentage}%
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {data.classes_attended} / {data.total_classes_conducted} classes attended
              </p>
              <AttendanceBadge percentage={data.attendance_percentage} />
            </div>
          </div>

          <div className="card">
            <h3 className="section-title mb-3">Quick Links</h3>
            <div className="space-y-2">
              {[
                { label: 'My Attendance',   icon: '✅', path: '/student/attendance'    },
                { label: 'My Marks',        icon: '📝', path: '/student/marks'         },
                { label: 'Study Materials', icon: '📚', path: '/student/materials'     },
                { label: 'My Assignments',  icon: '📋', path: '/student/assignments'   },
                { label: 'Timetable',       icon: '🗓️', path: '/student/timetable'    },
              ].map(item => (
                <a key={item.label} href={item.path}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm text-gray-700 dark:text-gray-300 font-medium">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                  <span className="ml-auto text-gray-400">›</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subject-wise Attendance Table */}
      {attendance && attendance.length > 0 && (
        <div className="card p-0">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
            <h3 className="section-title">Subject-wise Attendance</h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Subject</th><th>Code</th><th className="text-center">Total</th><th className="text-center">Present</th><th className="text-center">Absent</th><th className="text-center">Attendance %</th><th className="text-center">Status</th></tr>
              </thead>
              <tbody>
                {attendance.map(a => (
                  <tr key={a.subject_id}>
                    <td className="font-medium">{a.subject_name}</td>
                    <td><span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{a.subject_code}</span></td>
                    <td className="text-center">{a.total_classes}</td>
                    <td className="text-center text-green-600 font-medium">{a.classes_present}</td>
                    <td className="text-center text-red-500 font-medium">{a.classes_absent}</td>
                    <td className="text-center font-semibold">{a.attendance_percentage}%</td>
                    <td className="text-center"><AttendanceBadge percentage={a.attendance_percentage} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
