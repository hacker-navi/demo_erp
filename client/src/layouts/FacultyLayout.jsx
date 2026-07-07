/**
 * CampusConnect ERP - Faculty Layout
 * ====================================
 * Top header + horizontal tab bar + full-width content
 */

import { Outlet } from 'react-router-dom'
import TabBar from '@/components/layout/Sidebar'
import Navbar from '@/components/layout/Navbar'

const FACULTY_NAV = [
  { label: 'Dashboard',   path: '/faculty/dashboard',   icon: '📊' },
  { label: 'My Students', path: '/faculty/students',    icon: '👥' },
  { label: 'Attendance',  path: '/faculty/attendance',  icon: '✅' },
  { label: 'Marks',       path: '/faculty/marks',       icon: '📝' },
  { label: 'Study Notes', path: '/faculty/notes',       icon: '📄' },
  { label: 'Assignments', path: '/faculty/assignments', icon: '📋' },
  { label: 'Quizzes',     path: '/faculty/quizzes',     icon: '❓' },
  { label: 'AI Module',   path: '/faculty/ai',          icon: '⚡' },
]

export default function FacultyLayout() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-ink-900">
      <Navbar role="faculty" />
      <TabBar navItems={FACULTY_NAV} />
      <main className="main-content">
        <div className="page-wrapper">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
