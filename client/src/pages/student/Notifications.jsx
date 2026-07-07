/**
 * Student Notifications Page
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { studentApi } from '@/api/student'
import { PageHeader, Badge, EmptyState, Pagination } from '@/components/ui'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function StudentNotifications() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['student-notifications', page],
    queryFn: () => studentApi.getNotifications({ page, per_page: 20 }),
    select: res => res.data,
    keepPreviousData: true,
  })

  const readMutation = useMutation({
    mutationFn: studentApi.markNotificationRead,
    onSuccess: () => qc.invalidateQueries(['student-notifications']),
  })

  const readAllMutation = useMutation({
    mutationFn: studentApi.markAllRead,
    onSuccess: () => { qc.invalidateQueries(['student-notifications']); toast.success('All marked as read') },
  })

  const notifications = data?.data || []
  const meta = data?.meta || {}
  const typeIcons = { info: '📘', warning: '⚠️', success: '✅', error: '❌', announcement: '📢' }

  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" subtitle={`${notifications.filter(n=>!n.is_read).length} unread`}
        actions={<button onClick={() => readAllMutation.mutate()} disabled={readAllMutation.isPending} className="btn-secondary text-sm">Mark All Read</button>}
      />

      <div className="card p-0">
        {isLoading ? <div className="p-6 text-gray-400">Loading...</div>
          : notifications.length === 0 ? <EmptyState icon="🔔" title="No notifications yet" />
          : <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {notifications.map(n => (
                <div key={n.id}
                  onClick={() => !n.is_read && readMutation.mutate(n.id)}
                  className={`px-6 py-4 flex gap-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors ${!n.is_read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                  <div className="text-2xl shrink-0">{typeIcons[n.category] || typeIcons[n.type] || '🔔'}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`font-medium text-sm ${!n.is_read ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>{n.title}</p>
                      <div className="flex items-center gap-2 shrink-0">
                        {!n.is_read && <div className="w-2 h-2 rounded-full bg-primary-500" />}
                        <span className="text-xs text-gray-400">{new Date(n.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
        }
        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700">
          <Pagination page={page} totalPages={meta.total_pages || 1} onPageChange={setPage} />
        </div>
      </div>
    </div>
  )
}
