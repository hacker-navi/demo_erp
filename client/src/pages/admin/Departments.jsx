/**
 * Admin Departments Page
 */

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { adminApi } from '@/api/admin'
import { PageHeader, SearchInput, Modal, Badge, EmptyState, FormError } from '@/components/ui'
import toast from 'react-hot-toast'

export default function AdminDepartments() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editDept, setEditDept] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['departments', search],
    queryFn: () => adminApi.getDepartments({ search: search || undefined, per_page: 50 }),
    select: res => res.data.data,
  })

  const createMutation = useMutation({
    mutationFn: adminApi.createDepartment,
    onSuccess: () => { qc.invalidateQueries(['departments']); toast.success('Department created'); setShowModal(false) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateDepartment(id, data),
    onSuccess: () => { qc.invalidateQueries(['departments']); toast.success('Department updated'); setShowModal(false) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteDepartment,
    onSuccess: () => { qc.invalidateQueries(['departments']); toast.success('Department deleted') },
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const openAdd = () => { reset({}); setEditDept(null); setShowModal(true) }
  const openEdit = (dept) => { reset(dept); setEditDept(dept); setShowModal(true) }

  const onSubmit = (data) => {
    if (editDept) updateMutation.mutate({ id: editDept.id, data })
    else createMutation.mutate(data)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        subtitle={`${data?.length || 0} departments`}
        actions={<button onClick={openAdd} className="btn-primary">+ Add Department</button>}
      />

      <div className="card">
        <SearchInput value={search} onChange={setSearch} placeholder="Search departments..." />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-32 bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ))
        ) : (data || []).length === 0 ? (
          <div className="col-span-3">
            <EmptyState icon="🏛️" title="No departments yet" message="Add your first department" />
          </div>
        ) : (
          (data || []).map(dept => (
            <div key={dept.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">🏛️</span>
                    <Badge variant="blue">{dept.code}</Badge>
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{dept.name}</h3>
                  {dept.head_of_department && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Head: {dept.head_of_department}</p>
                  )}
                </div>
                <Badge variant={dept.is_active ? 'green' : 'gray'}>
                  {dept.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => openEdit(dept)} className="btn-secondary text-sm flex-1">Edit</button>
                <button
                  onClick={() => window.confirm('Delete department?') && deleteMutation.mutate(dept.id)}
                  className="btn-danger text-sm flex-1"
                >Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editDept ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="form-label">Department Name *</label>
            <input className="form-input" placeholder="e.g. Computer Science & Engineering"
              {...register('name', { required: 'Required' })} />
            <FormError message={errors.name?.message} />
          </div>
          <div>
            <label className="form-label">Code *</label>
            <input className="form-input" placeholder="e.g. CSE"
              {...register('code', { required: 'Required' })} />
            <FormError message={errors.code?.message} />
          </div>
          <div>
            <label className="form-label">Head of Department</label>
            <input className="form-input" {...register('head_of_department')} />
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea rows={3} className="form-input" {...register('description')} />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary flex-1">
              {editDept ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
