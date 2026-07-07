/**
 * Student Marks Page — Subject-wise grades and exam results
 */
import { useQuery } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { PageHeader, GradeBadge, EmptyState } from '@/components/ui'

const examLabels = {
  internal_1: 'Internal 1', internal_2: 'Internal 2',
  mid_semester: 'Mid Semester', end_semester: 'End Semester',
  practical: 'Practical',
}

export default function StudentMarks() {
  const { data: subjects, isLoading } = useQuery({
    queryKey: ['student-marks'],
    queryFn: () => studentApi.getMarks(),
    select: res => res.data.data,
  })

  return (
    <div className="space-y-6">
      <PageHeader title="My Marks" subtitle="Published exam results and grades" />

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({length:3}).map((_,i) => <div key={i} className="card h-40 bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : (subjects||[]).length === 0 ? (
        <EmptyState icon="📝" title="No marks published yet" message="Your marks will appear here once faculty publishes them" />
      ) : (
        <div className="space-y-4">
          {(subjects||[]).map(subj => {
            const avgPct = subj.exams.length > 0
              ? Math.round(subj.exams.reduce((s, e) => s + (e.marks_obtained / e.max_marks * 100), 0) / subj.exams.length)
              : 0
            return (
              <div key={subj.subject_id} className="card p-0">
                {/* Subject Header */}
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 rounded-t-xl flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs bg-white dark:bg-gray-800 px-2 py-1 rounded border border-gray-200 dark:border-gray-600">{subj.subject_code}</span>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{subj.subject_name}</h3>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Avg Performance</p>
                    <p className={`text-xl font-bold ${avgPct >= 75 ? 'text-green-500' : avgPct >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>{avgPct}%</p>
                  </div>
                </div>

                {/* Exam Results Table */}
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr><th>Exam</th><th className="text-center">Marks Obtained</th><th className="text-center">Max Marks</th><th className="text-center">Percentage</th><th className="text-center">Grade</th></tr>
                    </thead>
                    <tbody>
                      {subj.exams.map((exam, idx) => {
                        const pct = Math.round(exam.marks_obtained / exam.max_marks * 100)
                        return (
                          <tr key={idx}>
                            <td className="font-medium">{examLabels[exam.exam_type] || exam.exam_type}</td>
                            <td className="text-center font-semibold text-primary-600 dark:text-primary-400">{exam.marks_obtained}</td>
                            <td className="text-center text-gray-500">{exam.max_marks}</td>
                            <td className="text-center">
                              <div className="flex items-center justify-center gap-2">
                                <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                                  <div className={`h-1.5 rounded-full ${pct>=75?'bg-green-500':pct>=50?'bg-yellow-500':'bg-red-500'}`} style={{width:`${pct}%`}} />
                                </div>
                                <span className="text-sm">{pct}%</span>
                              </div>
                            </td>
                            <td className="text-center"><GradeBadge grade={exam.grade} /></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
