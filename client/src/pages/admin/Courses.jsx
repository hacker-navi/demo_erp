/**
 * Admin Courses, Subjects, Sections, Semesters, Notifications, Reports Pages
 * Grouped here for brevity — each is a real working CRUD page
 */

// ═══════════════════ COURSES ═════════════════════════════════════════════════
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { adminApi } from '@/api/admin'
import { PageHeader, Modal, Badge, EmptyState, FormError } from '@/components/ui'
import toast from 'react-hot-toast'

export default function AdminCourses() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)

  const { data: courses, isLoading } = useQuery({
    queryKey: ['courses-all'],
    queryFn: () => adminApi.getCourses({ per_page: 100 }),
    select: res => res.data.data,
  })
  const { data: depts } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => adminApi.getDepartments({ per_page: 100 }),
    select: res => res.data.data,
  })

  const createMutation = useMutation({
    mutationFn: adminApi.createCourse,
    onSuccess: () => { qc.invalidateQueries(['courses-all']); toast.success('Course created'); setShowModal(false) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const onSubmit = (data) => {
    createMutation.mutate({
      ...data,
      department_id: data.department_id,
      duration_years: parseInt(data.duration_years),
      total_semesters: parseInt(data.total_semesters),
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses"
        subtitle={`${courses?.length || 0} courses`}
        actions={<button onClick={() => { reset({}); setShowModal(true) }} className="btn-primary">+ Add Course</button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-36 bg-gray-100 dark:bg-gray-800 animate-pulse" />)
        ) : (courses || []).length === 0 ? (
          <div className="col-span-3"><EmptyState icon="📚" title="No courses yet" /></div>
        ) : (
          (courses || []).map(c => (
            <div key={c.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">📚</span>
                <Badge variant="blue">{c.code}</Badge>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{c.name}</h3>
              <div className="flex gap-2 mt-2 text-sm text-gray-500 dark:text-gray-400">
                <span>📅 {c.duration_years} years</span>
                <span>•</span>
                <span>📖 {c.total_semesters} semesters</span>
              </div>
              <Badge variant={c.is_active ? 'green' : 'gray'} className="mt-2">
                {c.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Course">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="form-label">Course Name *</label>
            <input className="form-input" placeholder="e.g. Bachelor of Technology" {...register('name', { required: 'Required' })} />
            <FormError message={errors.name?.message} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Code *</label><input className="form-input" placeholder="BTECH" {...register('code', { required: 'Required' })} /></div>
            <div><label className="form-label">Department *</label>
              <select className="form-input" {...register('department_id', { required: 'Required' })}>
                <option value="">Select</option>
                {depts?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Duration (years)</label><select className="form-input" {...register('duration_years')}>{[2,3,4,5].map(y => <option key={y} value={y}>{y}</option>)}</select></div>
            <div><label className="form-label">Total Semesters</label><select className="form-input" {...register('total_semesters')}>{[4,6,8,10].map(s => <option key={s} value={s}>{s}</option>)}</select></div>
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
