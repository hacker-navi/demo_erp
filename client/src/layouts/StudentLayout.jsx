/**
 * CampusConnect ERP - Student Layout
 * =====================================
 * Top header + horizontal tab bar + full-width content
 */

import { Outlet } from 'react-router-dom'
import TabBar from '@/components/layout/Sidebar'
import Navbar from '@/components/layout/Navbar'

const STUDENT_NAV = [
  { label: 'Dashboard',      path: '/student/dashboard',      icon: '📊' },
  { label: 'Attendance',     path: '/student/attendance',     icon: '✅' },
  { label: 'Marks',          path: '/student/marks',          icon: '📝' },
  { label: 'Materials',      path: '/student/materials',      icon: '📚' },
  { label: 'Assignments',    path: '/student/assignments',    icon: '📋' },
  { label: 'Timetable',      path: '/student/timetable',      icon: '🗓' },
  { label: 'Quizzes',        path: '/student/quizzes',        icon: '❓' },
  { label: 'Notifications',  path: '/student/notifications',  icon: '🔔' },
  { label: 'AI Module',      path: '/student/ai',             icon: '⚡' },
  { label: 'Profile',        path: '/student/profile',        icon: '👤' },
]

export default function StudentLayout() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-ink-900">
      <Navbar role="student" />
      <TabBar navItems={STUDENT_NAV} />
      <main className="main-content">
        <div className="page-wrapper">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
