/**
 * Student Timetable Page — Weekly class schedule
 */
import { useQuery } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { PageHeader, EmptyState } from '@/components/ui'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DAY_COLORS = ['bg-blue-50 dark:bg-blue-900/20', 'bg-purple-50 dark:bg-purple-900/20', 'bg-green-50 dark:bg-green-900/20', 'bg-orange-50 dark:bg-orange-900/20', 'bg-pink-50 dark:bg-pink-900/20', 'bg-teal-50 dark:bg-teal-900/20']

export default function StudentTimetable() {
  const { data: timetable, isLoading } = useQuery({
    queryKey: ['student-timetable'],
    queryFn: () => studentApi.getTimetable(),
    select: res => res.data.data,
  })

  const today = DAYS[new Date().getDay() - 1]

  return (
    <div className="space-y-6">
      <PageHeader title="Class Timetable" subtitle="Your weekly class schedule" />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({length:6}).map((_,i) => <div key={i} className="card h-48 bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : !timetable || Object.keys(timetable).length === 0 ? (
        <EmptyState icon="🗓️" title="No timetable available" message="Your timetable will appear here once it's assigned by the admin" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DAYS.map((day, idx) => {
            const periods = timetable[day] || []
            const isToday = day === today
            return (
              <div key={day} className={`card p-0 ${isToday ? 'ring-2 ring-primary-500' : ''}`}>
                <div className={`px-4 py-3 rounded-t-xl ${DAY_COLORS[idx]} flex items-center justify-between`}>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{day}</h3>
                  {isToday && <span className="text-xs bg-primary-600 text-white px-2 py-0.5 rounded-full">Today</span>}
                </div>
                {periods.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-400 text-sm">No classes</div>
                ) : (
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {periods.map(p => (
                      <div key={p.id} className="px-4 py-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-mono text-gray-500 dark:text-gray-400">{p.start_time} - {p.end_time}</span>
                          {p.room && <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded">🏫 {p.room}</span>}
                        </div>
                        <p className="font-medium text-sm text-gray-900 dark:text-white">{p.subject?.name || 'Unknown Subject'}</p>
                        <p className="text-xs text-gray-400 font-mono">{p.subject?.code}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
