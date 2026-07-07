/**
 * Admin Sections Page
 */
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { adminApi } from '@/api/admin'
import { PageHeader, Modal, Badge, EmptyState, FormError } from '@/components/ui'
import toast from 'react-hot-toast'

export default function AdminSections() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const { data: sections, isLoading } = useQuery({ queryKey: ['sections-all'], queryFn: () => adminApi.getSections(), select: res => res.data.data })
  const { data: courses } = useQuery({ queryKey: ['courses-all'], queryFn: () => adminApi.getCourses({ per_page: 100 }), select: res => res.data.data })
  const createMutation = useMutation({
    mutationFn: adminApi.createSection,
    onSuccess: () => { qc.invalidateQueries(['sections-all']); toast.success('Section created'); setShowModal(false) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const onSubmit = (data) => createMutation.mutate({ ...data, course_id: data.course_id, year: parseInt(data.year), max_students: parseInt(data.max_students) })

  return (
    <div className="space-y-6">
      <PageHeader title="Sections" subtitle="Class sections by course and year"
        actions={<button onClick={() => { reset({}); setShowModal(true) }} className="btn-primary">+ Add Section</button>} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {isLoading ? Array.from({length:6}).map((_,i) => <div key={i} className="card h-24 bg-gray-100 dark:bg-gray-800 animate-pulse" />)
          : (sections||[]).length === 0 ? <div className="col-span-4"><EmptyState icon="👥" title="No sections yet" /></div>
          : (sections||[]).map(s => (
              <div key={s.id} className="card text-center">
                <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">{s.name}</div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Year {s.year} • Max {s.max_students}</p>
                <code 
                  className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded cursor-pointer block my-1 font-mono hover:bg-gray-200 dark:hover:bg-gray-700" 
                  onClick={() => { navigator.clipboard.writeText(s.id); toast.success('Section ID copied!') }}
                  title="Click to copy ID"
                >
                  ID: {s.id}
                </code>
                <Badge variant={s.is_active ? 'green' : 'gray'} className="mt-1">{s.is_active ? 'Active' : 'Inactive'}</Badge>
              </div>
            ))}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Section">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Section Name *</label><input className="form-input" placeholder="A, B, C" {...register('name', { required: 'Required' })} /></div>
            <div><label className="form-label">Year *</label><select className="form-input" {...register('year', { required: 'Required' })}>{[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Course *</label>
              <select className="form-input" {...register('course_id', { required: 'Required' })}>
                <option value="">Select</option>{courses?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select><FormError message={errors.course_id?.message} /></div>
            <div><label className="form-label">Max Students</label><input type="number" className="form-input" defaultValue={60} {...register('max_students')} /></div>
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
