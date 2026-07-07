/**
 * CampusConnect ERP - Admin Students Page
 * ==========================================
 * Full CRUD management for students.
 * Features: Search, Filter, Pagination, Add, Edit, Delete
 */

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { adminApi } from '@/api/admin'
import {
  PageHeader, SearchInput, Pagination, Modal,
  Badge, EmptyState, TableSkeleton, FormError
} from '@/components/ui'
import toast from 'react-hot-toast'

export default function AdminStudents() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editStudent, setEditStudent] = useState(null)

  // Fetch students
  const { data, isLoading } = useQuery({
    queryKey: ['admin-students', page, search],
    queryFn: () => adminApi.getStudents({ page, per_page: 10, search: search || undefined }),
    select: res => res.data,
    keepPreviousData: true,
  })

  // Fetch departments and courses for the form dropdowns
  const { data: depts } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => adminApi.getDepartments({ per_page: 100 }),
    select: res => res.data.data,
  })
  const { data: courses } = useQuery({
    queryKey: ['courses-all'],
    queryFn: () => adminApi.getCourses({ per_page: 100 }),
    select: res => res.data.data,
  })

  // Create mutation
  const createMutation = useMutation({
    mutationFn: adminApi.createStudent,
    onSuccess: () => {
      qc.invalidateQueries(['admin-students'])
      toast.success('Student created successfully')
      setShowModal(false)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create student'),
  })

  // Delete mutation (soft delete)
  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteStudent,
    onSuccess: () => {
      qc.invalidateQueries(['admin-students'])
      toast.success('Student deactivated')
    },
    onError: () => toast.error('Failed to deactivate student'),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const openAddModal = () => {
    reset({})
    setEditStudent(null)
    setShowModal(true)
  }

  const onSubmit = (data) => {
    createMutation.mutate({
      ...data,
      role_id: 3,
      department_id: data.department_id,
      course_id: data.course_id,
      current_semester: parseInt(data.current_semester),
      current_year: parseInt(data.current_year),
    })
  }

  const students = data?.data || []
  const meta = data?.meta || {}

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        subtitle={`${meta.total || 0} total students`}
        actions={
          <button onClick={openAddModal} className="btn-primary">
            + Add Student
          </button>
        }
      />

      {/* Search & Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <SearchInput
              value={search}
              onChange={(v) => { setSearch(v); setPage(1) }}
              placeholder="Search by name, email, or roll number..."
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student</th>
                <th>Email</th>
                <th>Department</th>
                <th>Course</th>
                <th>Semester</th>
                <th>CGPA</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} className="px-4 py-8"><TableSkeleton rows={5} cols={9} /></td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan={9}><EmptyState icon="🎓" title="No students found" message="Add your first student or adjust the search" /></td></tr>
              ) : (
                students.map(s => (
                  <tr key={s.id}>
                    <td>
                      <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {s.roll_number}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-semibold text-sm">
                          {s.first_name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{s.first_name} {s.last_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-gray-500 dark:text-gray-400 text-sm">{s.email}</td>
                    <td className="text-sm">{s.department?.name || '—'}</td>
                    <td className="text-sm">{s.course?.name || '—'}</td>
                    <td className="text-center">
                      <Badge variant="blue">Sem {s.current_semester}</Badge>
                    </td>
                    <td className="font-semibold text-primary-600 dark:text-primary-400">{s.cgpa}</td>
                    <td>
                      <Badge variant={s.is_active ? 'green' : 'red'}>
                        {s.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            if (window.confirm(`Deactivate ${s.first_name}?`)) {
                              deleteMutation.mutate(s.id)
                            }
                          }}
                          disabled={!s.is_active}
                          className="text-xs text-red-600 hover:text-red-800 disabled:opacity-40 px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          Deactivate
                        </button>
                      </div>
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

      {/* Add Student Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Student" maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">First Name *</label>
              <input className="form-input" {...register('first_name', { required: 'Required' })} />
              <FormError message={errors.first_name?.message} />
            </div>
            <div>
              <label className="form-label">Last Name *</label>
              <input className="form-input" {...register('last_name', { required: 'Required' })} />
              <FormError message={errors.last_name?.message} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Email *</label>
              <input type="email" className="form-input" {...register('email', { required: 'Required' })} />
            </div>
            <div>
              <label className="form-label">Username *</label>
              <input className="form-input" {...register('username', { required: 'Required' })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Password *</label>
              <input type="password" className="form-input" placeholder="Min 8 chars, 1 uppercase, 1 number"
                {...register('password', { required: 'Required', minLength: { value: 8, message: 'Min 8 chars' } })} />
              <FormError message={errors.password?.message} />
            </div>
            <div>
              <label className="form-label">Roll Number *</label>
              <input className="form-input" placeholder="e.g. CS2024001"
                {...register('roll_number', { required: 'Required' })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Department *</label>
              <select className="form-input" {...register('department_id', { required: 'Required' })}>
                <option value="">Select Department</option>
                {depts?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <FormError message={errors.department_id?.message} />
            </div>
            <div>
              <label className="form-label">Course *</label>
              <select className="form-input" {...register('course_id', { required: 'Required' })}>
                <option value="">Select Course</option>
                {courses?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <FormError message={errors.course_id?.message} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Current Semester</label>
              <select className="form-input" {...register('current_semester')}>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Current Year</label>
              <select className="form-input" {...register('current_year')}>
                {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Phone (optional)</label>
            <input type="tel" className="form-input" {...register('phone')} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={createMutation.isPending} className="btn-primary flex-1">
              {createMutation.isPending ? 'Creating...' : 'Create Student'}
            </button>
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
