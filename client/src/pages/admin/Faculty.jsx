/**
 * Admin Faculty Page — Full CRUD management for faculty members
 */

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { adminApi } from '@/api/admin'
import { PageHeader, SearchInput, Pagination, Modal, Badge, EmptyState, TableSkeleton, FormError } from '@/components/ui'
import toast from 'react-hot-toast'

export default function AdminFaculty() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-faculty', page, search],
    queryFn: () => adminApi.getFaculty({ page, per_page: 10, search: search || undefined }),
    select: res => res.data,
    keepPreviousData: true,
  })

  const { data: depts } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => adminApi.getDepartments({ per_page: 100 }),
    select: res => res.data.data,
  })

  const createMutation = useMutation({
    mutationFn: adminApi.createFaculty,
    onSuccess: () => { qc.invalidateQueries(['admin-faculty']); toast.success('Faculty created'); setShowModal(false) },
    onError: err => toast.error(err.response?.data?.message || 'Failed to create faculty'),
  })

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteFaculty,
    onSuccess: () => { qc.invalidateQueries(['admin-faculty']); toast.success('Faculty deactivated') },
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const onSubmit = (data) => {
    createMutation.mutate({ ...data, department_id: data.department_id, experience_years: parseFloat(data.experience_years || 0) })
  }

  const faculty = data?.data || []
  const meta = data?.meta || {}

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty"
        subtitle={`${meta.total || 0} faculty members`}
        actions={<button onClick={() => { reset({}); setShowModal(true) }} className="btn-primary">+ Add Faculty</button>}
      />

      <div className="card">
        <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Search by name or employee ID..." />
      </div>

      <div className="card p-0">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Designation</th>
                <th>Department</th>
                <th>Qualification</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="px-4 py-8"><TableSkeleton rows={5} cols={8} /></td></tr>
              ) : faculty.length === 0 ? (
                <tr><td colSpan={8}><EmptyState icon="👨‍🏫" title="No faculty members yet" /></td></tr>
              ) : (
                faculty.map(f => (
                  <tr key={f.id}>
                    <td><span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{f.employee_id}</span></td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 font-semibold text-sm">
                          {f.first_name?.[0]?.toUpperCase()}
                        </div>
                        <p className="font-medium text-gray-900 dark:text-white">{f.first_name} {f.last_name}</p>
                      </div>
                    </td>
                    <td className="text-gray-500 text-sm">{f.email}</td>
                    <td className="text-sm">{f.designation || '—'}</td>
                    <td className="text-sm">{f.department?.name || '—'}</td>
                    <td className="text-sm">{f.qualification || '—'}</td>
                    <td><Badge variant={f.is_active ? 'green' : 'red'}>{f.is_active ? 'Active' : 'Inactive'}</Badge></td>
                    <td>
                      <button
                        onClick={() => window.confirm('Deactivate?') && deleteMutation.mutate(f.id)}
                        disabled={!f.is_active}
                        className="text-xs text-red-600 hover:text-red-800 disabled:opacity-40 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                      >Deactivate</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700">
          <Pagination page={page} totalPages={meta.total_pages || 1} onPageChange={setPage} />
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Faculty Member" maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">First Name *</label><input className="form-input" {...register('first_name', { required: 'Required' })} /><FormError message={errors.first_name?.message} /></div>
            <div><label className="form-label">Last Name *</label><input className="form-input" {...register('last_name', { required: 'Required' })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Email *</label><input type="email" className="form-input" {...register('email', { required: 'Required' })} /></div>
            <div><label className="form-label">Username *</label><input className="form-input" {...register('username', { required: 'Required' })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Password *</label><input type="password" className="form-input" {...register('password', { required: 'Required' })} /></div>
            <div><label className="form-label">Employee ID *</label><input className="form-input" placeholder="FAC2024001" {...register('employee_id', { required: 'Required' })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Department *</label>
              <select className="form-input" {...register('department_id', { required: 'Required' })}>
                <option value="">Select</option>
                {depts?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select></div>
            <div><label className="form-label">Designation</label><input className="form-input" placeholder="Assistant Professor" {...register('designation')} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Qualification</label><input className="form-input" placeholder="Ph.D, M.Tech" {...register('qualification')} /></div>
            <div><label className="form-label">Experience (years)</label><input type="number" className="form-input" {...register('experience_years')} /></div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={createMutation.isPending} className="btn-primary flex-1">{createMutation.isPending ? 'Creating...' : 'Create Faculty'}</button>
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
