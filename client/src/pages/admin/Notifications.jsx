/**
 * Admin Notifications Page — Broadcast system-wide announcements
 */
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { adminApi } from '@/api/admin'
import { PageHeader, FormError } from '@/components/ui'
import toast from 'react-hot-toast'

export default function AdminNotifications() {
  const createMutation = useMutation({
    mutationFn: adminApi.broadcastNotification,
    onSuccess: () => { toast.success('Notification broadcast sent!'); reset({}) },
    onError: err => toast.error(err.response?.data?.message || 'Failed to send'),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const onSubmit = (data) => createMutation.mutate({ ...data, target_roles: data.target_roles ? [data.target_roles] : ['student', 'faculty'] })

  return (
    <div className="space-y-6">
      <PageHeader title="Broadcast Notifications" subtitle="Send announcements to all users" />

      <div className="max-w-2xl">
        <div className="card">
          <h3 className="section-title mb-4">Send Notification</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="form-label">Notification Title *</label>
              <input className="form-input" placeholder="Important Announcement" {...register('title', { required: 'Required' })} />
              <FormError message={errors.title?.message} />
            </div>
            <div>
              <label className="form-label">Message *</label>
              <textarea rows={4} className="form-input" placeholder="Write your message here..."
                {...register('message', { required: 'Required' })} />
              <FormError message={errors.message?.message} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Target Audience</label>
                <select className="form-input" {...register('target_roles')}>
                  <option value="">All Users</option>
                  <option value="student">Students Only</option>
                  <option value="faculty">Faculty Only</option>
                </select>
              </div>
              <div>
                <label className="form-label">Type</label>
                <select className="form-input" {...register('notification_type')}>
                  <option value="info">📘 Info</option>
                  <option value="warning">⚠️ Warning</option>
                  <option value="success">✅ Success</option>
                  <option value="error">❌ Error</option>
                </select>
              </div>
            </div>
            <div>
              <label className="form-label">Action URL (optional)</label>
              <input className="form-input" placeholder="https://... or /student/materials" {...register('action_url')} />
            </div>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary w-full">
              {createMutation.isPending ? '📤 Sending...' : '📢 Broadcast Notification'}
            </button>
          </form>
        </div>

        <div className="card mt-4">
          <h3 className="section-title mb-3">How Notifications Work</h3>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li className="flex gap-2"><span>📬</span>Broadcast sends to ALL users of the selected role</li>
            <li className="flex gap-2"><span>👁️</span>Students see notifications in the bell icon and Notifications page</li>
            <li className="flex gap-2"><span>📝</span>Faculty can send section-specific announcements from their panel</li>
            <li className="flex gap-2"><span>✅</span>Users can mark notifications as read individually or all at once</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
