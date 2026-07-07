/**
 * Faculty Attendance Page — Mark bulk attendance for a class
 */
import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { facultyApi } from '@/api/faculty'
import { PageHeader, Badge } from '@/components/ui'
import toast from 'react-hot-toast'

export default function FacultyAttendance() {
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedSection, setSelectedSection] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [attendance, setAttendance] = useState({}) // { student_id: 'present'|'absent'|'late' }

  const { data: subjects } = useQuery({ queryKey: ['faculty-subjects'], queryFn: () => facultyApi.getMySubjects(), select: res => res.data.data })
  const selectedSubjectObj = (subjects || []).find(s => s.id === selectedSubject)
  const availableSections = selectedSubjectObj?.sections || []

  const { data: students } = useQuery({
    queryKey: ['section-students', selectedSection],
    queryFn: () => facultyApi.getSectionStudents(selectedSection),
    select: res => res.data.data,
    enabled: !!selectedSection,
  })

  const markMutation = useMutation({
    mutationFn: facultyApi.markBulkAttendance,
    onSuccess: () => toast.success('Attendance marked successfully! ✅'),
    onError: err => toast.error(err.response?.data?.message || 'Failed to mark attendance'),
  })

  // Initialize all students as 'present' when students load
  const initializeAttendance = (studentList) => {
    const init = {}
    studentList.forEach(s => { init[s.id] = 'present' })
    setAttendance(init)
  }

  const handleSubmit = () => {
    if (!selectedSubject || !selectedSection) {
      toast.error('Please select subject and section')
      return
    }
    const records = Object.entries(attendance).map(([student_id, status]) => ({
      student_id,
      status
    }))
    markMutation.mutate({
      subject_id: selectedSubject,
      section_id: selectedSection,
      date,
      semester_id: null,
      records,
    })
  }

  const setAll = (status) => {
    const all = {}
    students?.forEach(s => { all[s.id] = status })
    setAttendance(all)
  }

  const statusColors = { present: 'green', absent: 'red', late: 'yellow' }
  const presentCount = Object.values(attendance).filter(v => v === 'present').length
  const absentCount = Object.values(attendance).filter(v => v === 'absent').length

  return (
    <div className="space-y-6">
      <PageHeader title="Mark Attendance" subtitle="Take roll call for your class" />

      {/* Config */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="form-label">Subject *</label>
            <select className="form-input" value={selectedSubject} onChange={e => { setSelectedSubject(e.target.value); setSelectedSection('') }}>
              <option value="">Select Subject</option>
              {(subjects||[]).map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Section *</label>
            <select className="form-input" value={selectedSection} onChange={e => { setSelectedSection(e.target.value); if (students) initializeAttendance(students) }}>
              <option value="">Select Section</option>
              {availableSections.map(sec => (
                <option key={sec.id} value={sec.id}>{sec.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Date *</label>
            <input type="date" className="form-input" value={date} onChange={e => setDate(e.target.value)} max={new Date().toISOString().split('T')[0]} />
          </div>
        </div>
      </div>

      {/* Student List */}
      {students && students.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">{students.length} Students</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Present: <span className="text-green-600 font-semibold">{presentCount}</span> |
                Absent: <span className="text-red-600 font-semibold">{absentCount}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setAll('present')} className="text-xs btn-secondary">All Present</button>
              <button onClick={() => setAll('absent')} className="text-xs bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded-lg transition-colors">All Absent</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {students.map(student => (
              <div key={student.id} className={`p-3 rounded-xl border-2 transition-all ${
                attendance[student.id] === 'present' ? 'border-green-300 bg-green-50 dark:bg-green-900/10' :
                attendance[student.id] === 'absent' ? 'border-red-300 bg-red-50 dark:bg-red-900/10' :
                'border-yellow-300 bg-yellow-50 dark:bg-yellow-900/10'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-xs">
                      {student.first_name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{student.first_name} {student.last_name}</p>
                      <p className="text-xs text-gray-400">{student.roll_number}</p>
                    </div>
                  </div>
                  <Badge variant={statusColors[attendance[student.id]] || 'gray'}>{attendance[student.id] || 'present'}</Badge>
                </div>
                <div className="flex gap-1">
                  {['present','absent','late'].map(s => (
                    <button key={s} onClick={() => setAttendance(p => ({ ...p, [student.id]: s }))}
                      className={`flex-1 text-xs py-1 rounded-lg capitalize transition-colors ${
                        attendance[student.id] === s
                          ? s === 'present' ? 'bg-green-500 text-white' : s === 'absent' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                      }`}>
                      {s === 'present' ? '✓' : s === 'absent' ? '✗' : '~'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <button onClick={handleSubmit} disabled={markMutation.isPending} className="btn-primary w-full text-lg py-3">
              {markMutation.isPending ? 'Saving Attendance...' : `✅ Submit Attendance (${presentCount} present, ${absentCount} absent)`}
            </button>
          </div>
        </div>
      )}

      {selectedSection && (!students || students.length === 0) && (
        <div className="card text-center py-10">
          <p className="text-gray-500 dark:text-gray-400">No students found in this section. Make sure students are enrolled.</p>
        </div>
      )}
    </div>
  )
}
