/**
 * CampusConnect ERP - Admin Dashboard
 * ======================================
 * Shows key metrics and charts for the administrator.
 * 
 * Charts:
 * - Students per Department (Doughnut)
 * - Attendance Overview (Bar)
 * - Monthly trends (Line)
 */

import { useQuery } from '@tanstack/react-query'
import { Doughnut, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, Title,
  PointElement, LineElement,
} from 'chart.js'

import { adminApi } from '@/api/admin'
import { StatCard, StatCardSkeleton, PageHeader } from '@/components/ui'

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement)

export default function AdminDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard(),
    select: res => res.data.data,
  })

  if (error) return (
    <div className="card text-center py-10 text-red-500">
      Failed to load dashboard. Make sure the backend is running and you've called /admin/seed.
    </div>
  )

  const stats = [
    { icon: '🎓', label: 'Total Students',    value: data?.total_students    ?? '—', color: 'blue'   },
    { icon: '👨‍🏫', label: 'Total Faculty',     value: data?.total_faculty     ?? '—', color: 'purple' },
    { icon: '🏛️', label: 'Departments',        value: data?.total_departments ?? '—', color: 'green'  },
    { icon: '📚', label: 'Courses',            value: data?.total_courses     ?? '—', color: 'orange' },
    { icon: '📖', label: 'Subjects',           value: data?.total_subjects    ?? '—', color: 'red'    },
    { icon: '✅', label: 'Attendance %',       value: data ? `${data.attendance_percentage}%` : '—', color: 'green' },
  ]

  // Chart data — students per department
  const deptData = data?.students_per_department || []
  const doughnutData = {
    labels: deptData.map(d => d.department),
    datasets: [{
      data: deptData.map(d => d.count),
      backgroundColor: [
        '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16',
      ],
      borderWidth: 2,
      borderColor: '#ffffff',
    }]
  }

  const barData = {
    labels: deptData.map(d => d.department.substring(0, 6)),
    datasets: [{
      label: 'Student Count',
      data: deptData.map(d => d.count),
      backgroundColor: '#3b82f6',
      borderRadius: 6,
    }]
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Overview of your college management system"
        actions={
          <button
            onClick={() => adminApi.seed().then(() => window.location.reload())}
            className="btn-secondary text-sm"
          >
            🌱 Seed Demo Data
          </button>
        }
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats.map(s => (
              <StatCard key={s.label} icon={s.icon} label={s.label} value={s.value} color={s.color} />
            ))
        }
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Students per Department — Doughnut */}
        <div className="card">
          <h3 className="section-title mb-4">Students per Department</h3>
          {deptData.length > 0 ? (
            <div className="flex justify-center">
              <div style={{ width: 280, height: 280 }}>
                <Doughnut
                  data={doughnutData}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } },
                    },
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400">
              No department data yet
            </div>
          )}
        </div>

        {/* Student Count by Department — Bar */}
        <div className="card">
          <h3 className="section-title mb-4">Department-wise Enrollment</h3>
          {deptData.length > 0 ? (
            <Bar
              data={barData}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                  x: { grid: { display: false } }
                }
              }}
            />
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400">
              No data yet. Add departments and students first.
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="section-title mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Add Student',    icon: '➕🎓', path: '/admin/students'     },
            { label: 'Add Faculty',    icon: '➕👨‍🏫', path: '/admin/faculty'      },
            { label: 'Add Department', icon: '➕🏛️', path: '/admin/departments'   },
            { label: 'View Reports',   icon: '📋',    path: '/admin/reports'       },
          ].map(action => (
            <a
              key={action.label}
              href={action.path}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300 transition-all duration-200 text-center"
            >
              <span className="text-2xl">{action.icon}</span>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{action.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
