/**
 * Student Profile Page — View and update personal profile
 */
import { useRef, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { authApi } from '@/api/auth'
import { PageHeader, Badge } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

export default function StudentProfile() {
  const qc = useQueryClient()
  const { updateUser } = useAuth()
  const [editMode, setEditMode] = useState(false)
  const [form, setForm] = useState({ phone: '', address: '' })
  const [avatar, setAvatar] = useState(null)
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' })
  const fileRef = useRef(null)

  const { data: profile, isLoading } = useQuery({
    queryKey: ['student-profile'],
    queryFn: () => studentApi.getProfile(),
    select: res => res.data.data,
    onSuccess: (data) => setForm({ phone: data.phone || '', address: data.address || '' }),
  })

  const updateMutation = useMutation({
    mutationFn: studentApi.updateProfile,
    onSuccess: () => { qc.invalidateQueries(['student-profile']); toast.success('Profile updated!'); setEditMode(false) },
    onError: () => toast.error('Update failed'),
  })

  const pwMutation = useMutation({
    mutationFn: ({ c, n, cn }) => authApi.changePassword(c, n, cn),
    onSuccess: () => { toast.success('Password changed!'); setPwForm({ current_password: '', new_password: '', confirm_password: '' }) },
    onError: err => toast.error(err.response?.data?.message || 'Password change failed'),
  })

  const handleUpdateProfile = () => {
    const fd = new FormData()
    if (form.phone) fd.append('phone', form.phone)
    if (form.address) fd.append('address', form.address)
    if (avatar) fd.append('avatar', avatar)
    updateMutation.mutate(fd)
  }

  const handlePwChange = () => {
    if (pwForm.new_password !== pwForm.confirm_password) { toast.error('Passwords do not match'); return }
    pwMutation.mutate({ c: pwForm.current_password, n: pwForm.new_password, cn: pwForm.confirm_password })
  }

  if (isLoading) return <div className="card p-12 text-center text-gray-400">Loading profile...</div>

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" subtitle="View and update your personal information" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="card flex flex-col items-center text-center">
          {/* Avatar */}
          <div className="relative group cursor-pointer" onClick={() => editMode && fileRef.current?.click()}>
            <div className="w-24 h-24 rounded-full bg-primary-600 flex items-center justify-center text-4xl text-white font-bold">
              {profile?.first_name?.[0]?.toUpperCase()}
            </div>
            {editMode && (
              <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white text-xs">📷 Change</span>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => setAvatar(e.target.files[0])} />
          {avatar && <p className="text-xs text-green-600 mt-1">✓ New photo selected</p>}
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-3">{profile?.first_name} {profile?.last_name}</h2>
          <p className="text-gray-500 dark:text-gray-400">{profile?.email}</p>
          <div className="flex gap-2 mt-2">
            <Badge variant="blue">{profile?.roll_number}</Badge>
            <Badge variant="green">Student</Badge>
          </div>
          <div className="w-full mt-4 space-y-1 text-sm text-left">
            {[['Dept', profile?.department?.name], ['Course', profile?.course?.name], ['Section', profile?.section?.name], ['Semester', `Sem ${profile?.current_semester}`], ['CGPA', profile?.cgpa]].map(([k, v]) => (
              <div key={k} className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-700">
                <span className="text-gray-500 dark:text-gray-400">{k}</span>
                <span className="font-medium text-gray-900 dark:text-white">{v || '—'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Edit Info */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title">Personal Information</h3>
              <button onClick={() => setEditMode(p => !p)} className="btn-secondary text-sm">
                {editMode ? '✕ Cancel' : '✏ Edit'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                ['First Name', profile?.first_name], ['Last Name', profile?.last_name],
                ['Email', profile?.email], ['Roll Number', profile?.roll_number],
                ['Register No.', profile?.register_number], ['Gender', profile?.gender],
                ['Blood Group', profile?.blood_group], ['Date of Birth', profile?.date_of_birth],
                ['Guardian', profile?.guardian_name], ['Guardian Phone', profile?.guardian_phone],
              ].map(([k, v]) => (
                <div key={k}>
                  <label className="form-label">{k}</label>
                  <p className={`text-sm py-2 ${v ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>{v || '—'}</p>
                </div>
              ))}
            </div>

            {editMode && (
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
                <div><label className="form-label">Phone Number</label><input className="form-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
                <div><label className="form-label">Address</label><textarea rows={2} className="form-input" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} /></div>
                <button onClick={handleUpdateProfile} disabled={updateMutation.isPending} className="btn-primary">{updateMutation.isPending ? 'Saving...' : '✓ Save Changes'}</button>
              </div>
            )}
          </div>

          {/* Change Password */}
          <div className="card">
            <h3 className="section-title mb-4">Change Password</h3>
            <div className="space-y-3">
              <div><label className="form-label">Current Password</label><input type="password" className="form-input" value={pwForm.current_password} onChange={e => setPwForm(p => ({ ...p, current_password: e.target.value }))} /></div>
              <div><label className="form-label">New Password</label><input type="password" className="form-input" value={pwForm.new_password} onChange={e => setPwForm(p => ({ ...p, new_password: e.target.value }))} /></div>
              <div><label className="form-label">Confirm New Password</label><input type="password" className="form-input" value={pwForm.confirm_password} onChange={e => setPwForm(p => ({ ...p, confirm_password: e.target.value }))} /></div>
              <button onClick={handlePwChange} disabled={pwMutation.isPending} className="btn-primary">{pwMutation.isPending ? 'Changing...' : 'Change Password'}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
