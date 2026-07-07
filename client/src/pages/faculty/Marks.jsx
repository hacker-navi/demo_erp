/**
 * Faculty Marks Entry Page — Bulk marks for all students in a subject
 */
import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { facultyApi } from '@/api/faculty'
import { adminApi } from '@/api/admin'
import { PageHeader, Badge } from '@/components/ui'
import toast from 'react-hot-toast'

export default function FacultyMarks() {
  const [subjectId, setSubjectId] = useState('')
  const [sectionId, setSectionId] = useState('')
  const [examType, setExamType] = useState('mid_semester')
  const [maxMarks, setMaxMarks] = useState(100)
  const [marks, setMarks] = useState({}) // { student_id: marks }

  const { data: subjects } = useQuery({ queryKey: ['faculty-subjects'], queryFn: () => facultyApi.getMySubjects(), select: res => res.data.data })
  const selectedSubjectObj = (subjects || []).find(s => s.id === subjectId)
  const availableSections = selectedSubjectObj?.sections || []

  const { data: students } = useQuery({
    queryKey: ['section-students', sectionId],
    queryFn: () => facultyApi.getSectionStudents(sectionId),
    select: res => res.data.data,
    enabled: !!sectionId,
  })

  const marksMutation = useMutation({
    mutationFn: facultyApi.enterBulkMarks,
    onSuccess: () => toast.success('Marks saved successfully! 📝'),
    onError: err => toast.error(err.response?.data?.message || 'Failed to save marks'),
  })

  const handleSubmit = () => {
    if (!subjectId || !sectionId) { toast.error('Select subject and section'); return }
    const records = Object.entries(marks).map(([student_id, m]) => ({
      student_id,
      marks_obtained: parseFloat(m) || 0,
    }))
    marksMutation.mutate({
      subject_id: subjectId,
      semester_id: null,
      exam_type: examType,
      max_marks: maxMarks,
      records,
    })
  }

  const getGrade = (m) => {
    const pct = (m / maxMarks) * 100
    if (pct >= 90) return { grade: 'O', color: 'text-green-600' }
    if (pct >= 80) return { grade: 'A+', color: 'text-blue-600' }
    if (pct >= 70) return { grade: 'A', color: 'text-blue-500' }
    if (pct >= 60) return { grade: 'B+', color: 'text-yellow-600' }
    if (pct >= 50) return { grade: 'B', color: 'text-yellow-500' }
    if (pct >= 40) return { grade: 'C', color: 'text-orange-500' }
    return { grade: 'F', color: 'text-red-600' }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Enter Marks" subtitle="Record exam scores for your students" />

      <div className="card">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label">Subject *</label>
            <select className="form-input" value={subjectId} onChange={e => { setSubjectId(e.target.value); setSectionId('') }}>
              <option value="">Select Subject</option>
              {(subjects||[]).map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Section *</label>
            <select className="form-input" value={sectionId} onChange={e => setSectionId(e.target.value)}>
              <option value="">Select Section</option>
              {availableSections.map(sec => (
                <option key={sec.id} value={sec.id}>{sec.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Exam Type *</label>
            <select className="form-input" value={examType} onChange={e => setExamType(e.target.value)}>
              <option value="internal_1">Internal 1</option>
              <option value="internal_2">Internal 2</option>
              <option value="mid_semester">Mid Semester</option>
              <option value="end_semester">End Semester</option>
              <option value="practical">Practical</option>
            </select>
          </div>
          <div>
            <label className="form-label">Max Marks</label>
            <input type="number" className="form-input" value={maxMarks} onChange={e => setMaxMarks(parseFloat(e.target.value))} />
          </div>
        </div>
      </div>

      {students && students.length > 0 && (
        <div className="card">
          <h3 className="section-title mb-4">Enter Marks — Max: {maxMarks}</h3>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Marks Obtained</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => {
                  const m = marks[student.id] || ''
                  const { grade, color } = m !== '' ? getGrade(parseFloat(m) || 0) : { grade: '—', color: 'text-gray-400' }
                  const pct = m !== '' ? ((parseFloat(m) || 0) / maxMarks * 100).toFixed(1) : '—'
                  return (
                    <tr key={student.id}>
                      <td><span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{student.roll_number}</span></td>
                      <td className="font-medium">{student.first_name} {student.last_name}</td>
                      <td>
                        <input type="number" min={0} max={maxMarks} step={0.5} placeholder="0"
                          value={m}
                          onChange={e => setMarks(p => ({ ...p, [student.id]: e.target.value }))}
                          className="form-input w-24 text-center"
                        />
                      </td>
                      <td className="text-center">{pct !== '—' ? `${pct}%` : '—'}</td>
                      <td><span className={`font-bold ${color}`}>{grade}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <button onClick={handleSubmit} disabled={marksMutation.isPending} className="btn-primary w-full mt-4 py-3">
            {marksMutation.isPending ? 'Saving...' : '💾 Save Marks'}
          </button>
        </div>
      )}
    </div>
  )
}
