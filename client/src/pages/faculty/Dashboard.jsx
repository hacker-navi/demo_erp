/**
 * Faculty Dashboard Page
 */
import { useQuery } from '@tanstack/react-query'
import { facultyApi } from '@/api/faculty'
import { StatCard, StatCardSkeleton, PageHeader, EmptyState } from '@/components/ui'

export default function FacultyDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['faculty-dashboard'],
    queryFn: () => facultyApi.getDashboard(),
    select: res => res.data.data,
  })

  const { data: subjects, isLoading: subjectsLoading } = useQuery({
    queryKey: ['faculty-subjects'],
    queryFn: () => facultyApi.getMySubjects(),
    select: res => res.data.data,
  })

  const stats = [
    { icon: '📚', label: 'My Subjects',        value: data?.total_subjects ?? '—', color: 'blue'   },
    { icon: '✅', label: 'Avg Attendance',      value: data ? `${data.average_attendance_percentage}%` : '—', color: 'green' },
    { icon: '📋', label: 'Pending Reviews',     value: data?.pending_assignment_reviews ?? '—', color: 'orange' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={data ? `Welcome, ${data.faculty_name?.split(' ')[0]} 👋` : 'Faculty Dashboard'}
        subtitle={data ? `Employee ID: ${data.employee_id}` : 'Loading...'}
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isLoading ? Array.from({length:3}).map((_,i)=><StatCardSkeleton key={i}/>) : stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* My Subjects */}
      <div className="card">
        <h3 className="section-title mb-4">My Subjects</h3>
        {subjectsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Array.from({length:4}).map((_,i) => <div key={i} className="h-20 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse" />)}
          </div>
        ) : (subjects||[]).length === 0 ? (
          <EmptyState icon="📖" title="No subjects assigned" message="Contact admin to assign subjects to you" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(subjects||[]).map(s => (
              <div key={s.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-2 py-0.5 rounded">{s.code}</span>
                  <span className="text-xs text-gray-400 capitalize">{s.subject_type}</span>
                </div>
                <p className="font-medium text-gray-900 dark:text-white text-sm">{s.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.credits} credits</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="section-title mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Mark Attendance', icon: '✅', path: '/faculty/attendance' },
            { label: 'Enter Marks',     icon: '📝', path: '/faculty/marks'      },
            { label: 'Upload Notes',    icon: '📄', path: '/faculty/notes'      },
            { label: 'Create Quiz',     icon: '❓', path: '/faculty/quizzes'    },
          ].map(a => (
            <a key={a.label} href={a.path} className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300 transition-all duration-200 text-center">
              <span className="text-2xl">{a.icon}</span>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{a.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
