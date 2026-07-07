/**
 * CampusConnect ERP - Admin Layout
 * ==================================
 * Top header + horizontal tab bar + full-width content area
 */

import { Outlet } from 'react-router-dom'
import TabBar from '@/components/layout/Sidebar'
import Navbar from '@/components/layout/Navbar'

const ADMIN_NAV = [
  { label: 'Dashboard',     path: '/admin/dashboard',     icon: '📊' },
  { label: 'Students',      path: '/admin/students',      icon: '🎓' },
  { label: 'Faculty',       path: '/admin/faculty',       icon: '👤' },
  { label: 'Departments',   path: '/admin/departments',   icon: '🏛' },
  { label: 'Courses',       path: '/admin/courses',       icon: '📚' },
  { label: 'Subjects',      path: '/admin/subjects',      icon: '📖' },
  { label: 'Sections',      path: '/admin/sections',      icon: '⊞' },
  { label: 'Semesters',     path: '/admin/semesters',     icon: '📅' },
  { label: 'Notifications', path: '/admin/notifications', icon: '🔔' },
  { label: 'Reports',       path: '/admin/reports',       icon: '📋' },
  { label: 'AI Module',     path: '/admin/ai',            icon: '⚡' },
]

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-ink-900">
      <Navbar role="admin" />
      <TabBar navItems={ADMIN_NAV} />
      <main className="main-content">
        <div className="page-wrapper">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
