/**
 * Admin Subjects Page
 */

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { adminApi } from '@/api/admin'
import { PageHeader, Modal, Badge, EmptyState, FormError } from '@/components/ui'
import toast from 'react-hot-toast'

export default function AdminSubjects() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)

  const { data: subjects, isLoading } = useQuery({
    queryKey: ['subjects-all'],
    queryFn: () => adminApi.getSubjects({ per_page: 100 }),
    select: res => res.data.data,
  })
  const { data: courses } = useQuery({ queryKey: ['courses-all'], queryFn: () => adminApi.getCourses({ per_page: 100 }), select: res => res.data.data })
  const { data: semesters } = useQuery({ queryKey: ['semesters-all'], queryFn: () => adminApi.getSemesters(), select: res => res.data.data })
  const { data: facultyResponse } = useQuery({
    queryKey: ['faculty-all'],
    queryFn: () => adminApi.getFaculty({ per_page: 100 }),
    select: res => res.data.data,
  })

  const createMutation = useMutation({
    mutationFn: adminApi.createSubject,
    onSuccess: () => { qc.invalidateQueries(['subjects-all']); toast.success('Subject created'); setShowModal(false) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const assignFacultyMutation = useMutation({
    mutationFn: ({ subjectId, facultyId }) => adminApi.assignFacultyToSubject(subjectId, facultyId),
    onSuccess: () => { qc.invalidateQueries(['subjects-all']); toast.success('Faculty assignment updated') },
    onError: err => toast.error(err.response?.data?.message || 'Failed to assign faculty'),
  })

  const handleAssignFaculty = (subjectId, facultyId) => {
    assignFacultyMutation.mutate({ subjectId, facultyId })
  }

  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const onSubmit = (data) => createMutation.mutate({
    ...data,
    course_id: data.course_id,
    semester_id: data.semester_id || null,
    credits: parseInt(data.credits),
    hours_per_week: parseInt(data.hours_per_week),
    max_marks: parseFloat(data.max_marks),
    passing_marks: parseFloat(data.passing_marks),
  })

  const typeColors = { theory: 'blue', lab: 'green', elective: 'purple' }

  return (
    <div className="space-y-6">
      <PageHeader title="Subjects" subtitle={`${subjects?.length || 0} subjects`}
        actions={<button onClick={() => { reset({}); setShowModal(true) }} className="btn-primary">+ Add Subject</button>} />

      <div className="card p-0">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Type</th>
                <th>Credits</th>
                <th>Max Marks</th>
                <th>Assigned Faculty</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? <tr><td colSpan={7} className="py-8 text-center text-gray-400">Loading...</td></tr>
                : (subjects || []).length === 0 ? <tr><td colSpan={7}><EmptyState icon="📖" title="No subjects yet" /></td></tr>
                : (subjects || []).map(s => (
                  <tr key={s.id}>
                    <td><span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{s.code}</span></td>
                    <td className="font-medium text-gray-900 dark:text-white">{s.name}</td>
                    <td><Badge variant={typeColors[s.subject_type] || 'gray'}>{s.subject_type}</Badge></td>
                    <td className="text-center">{s.credits}</td>
                    <td className="text-center">{s.max_marks}</td>
                    <td>
                      <select
                        className="form-input text-xs py-1 min-w-[150px]"
                        value={s.faculty_id || ''}
                        onChange={(e) => handleAssignFaculty(s.id, e.target.value)}
                      >
                        <option value="">Unassigned</option>
                        {(facultyResponse || []).map(f => (
                          <option key={f.id} value={f.id}>{f.first_name} {f.last_name}</option>
                        ))}
                      </select>
                    </td>
                    <td><Badge variant={s.is_active ? 'green' : 'gray'}>{s.is_active ? 'Active' : 'Inactive'}</Badge></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Subject" maxWidth="max-w-xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Name *</label><input className="form-input" placeholder="Data Structures" {...register('name', { required: 'Required' })} /><FormError message={errors.name?.message} /></div>
            <div><label className="form-label">Code *</label><input className="form-input" placeholder="CS301" {...register('code', { required: 'Required' })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Course *</label>
              <select className="form-input" {...register('course_id', { required: 'Required' })}>
                <option value="">Select</option>
                {courses?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
            <div><label className="form-label">Semester</label>
              <select className="form-input" {...register('semester_id')}>
                <option value="">None</option>
                {semesters?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="form-label">Type</label>
              <select className="form-input" {...register('subject_type')}>
                <option value="theory">Theory</option>
                <option value="lab">Lab</option>
                <option value="elective">Elective</option>
              </select></div>
            <div><label className="form-label">Credits</label><input type="number" className="form-input" defaultValue={4} {...register('credits')} /></div>
            <div><label className="form-label">Hours/Week</label><input type="number" className="form-input" defaultValue={4} {...register('hours_per_week')} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Max Marks</label><input type="number" className="form-input" defaultValue={100} {...register('max_marks')} /></div>
            <div><label className="form-label">Passing Marks</label><input type="number" className="form-input" defaultValue={40} {...register('passing_marks')} /></div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={createMutation.isPending} className="btn-primary flex-1">Create</button>
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
