/**
 * Admin Semesters Page
 */
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { adminApi } from '@/api/admin'
import { PageHeader, Modal, Badge, EmptyState, FormError } from '@/components/ui'
import toast from 'react-hot-toast'

export default function AdminSemesters() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const { data: semesters, isLoading } = useQuery({ queryKey: ['semesters-all'], queryFn: () => adminApi.getSemesters(), select: res => res.data.data })
  const { data: academicYears } = useQuery({ queryKey: ['academic-years'], queryFn: () => adminApi.getAcademicYears(), select: res => res.data.data })

  const createMutation = useMutation({
    mutationFn: adminApi.createSemester,
    onSuccess: () => { qc.invalidateQueries(['semesters-all']); toast.success('Semester created'); setShowModal(false) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const onSubmit = (data) => createMutation.mutate({ ...data, academic_year_id: data.academic_year_id, semester_number: parseInt(data.semester_number), is_current: data.is_current === 'true' })

  const statusColors = { upcoming: 'gray', ongoing: 'green', completed: 'blue' }

  return (
    <div className="space-y-6">
      <PageHeader title="Semesters" subtitle="Academic semesters"
        actions={<button onClick={() => { reset({}); setShowModal(true) }} className="btn-primary">+ Add Semester</button>} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? Array.from({length:4}).map((_,i) => <div key={i} className="card h-28 bg-gray-100 dark:bg-gray-800 animate-pulse" />)
          : (semesters||[]).length === 0 ? <div className="col-span-3"><EmptyState icon="📅" title="No semesters yet" /></div>
          : (semesters||[]).map(s => (
            <div key={s.id} className="card">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900 dark:text-white">{s.name}</h3>
                <Badge variant={statusColors[s.status] || 'gray'}>{s.status}</Badge>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Semester {s.semester_number}</p>
              <p className="text-xs text-gray-400 mt-1">{s.start_date} → {s.end_date}</p>
              {s.is_current && <Badge variant="green" className="mt-2">Current</Badge>}
            </div>
          ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Semester">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><label className="form-label">Semester Name *</label><input className="form-input" placeholder="Semester 1 - 2024-25" {...register('name', { required: 'Required' })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Semester Number *</label>
              <select className="form-input" {...register('semester_number', { required: 'Required' })}>
                {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n}</option>)}
              </select></div>
            <div><label className="form-label">Academic Year *</label>
              <select className="form-input" {...register('academic_year_id', { required: 'Required' })}>
                <option value="">Select</option>
                {academicYears?.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Start Date *</label><input type="date" className="form-input" {...register('start_date', { required: 'Required' })} /></div>
            <div><label className="form-label">End Date *</label><input type="date" className="form-input" {...register('end_date', { required: 'Required' })} /></div>
          </div>
          <div><label className="form-label">Is Current Semester?</label>
            <select className="form-input" {...register('is_current')}><option value="false">No</option><option value="true">Yes</option></select>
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
