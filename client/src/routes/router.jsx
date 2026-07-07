/**
 * CampusConnect ERP - Main Router
 * ==================================
 * Defines all application routes and their role requirements.
 * 
 * Route Structure:
 *   /login                    - Public login page
 *   /register                 - Public register page
 *   /forgot-password          - Forgot password
 *   /reset-password           - Reset password
 *   
 *   /admin/*                  - Admin-only routes
 *   /faculty/*                - Faculty-only routes
 *   /student/*                - Student-only routes
 */

import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import ProtectedRoute from './ProtectedRoute'

// Auth Pages
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import ForgotPassword from '@/pages/auth/ForgotPassword'
import ResetPassword from '@/pages/auth/ResetPassword'

// Layouts
import AdminLayout from '@/layouts/AdminLayout'
import FacultyLayout from '@/layouts/FacultyLayout'
import StudentLayout from '@/layouts/StudentLayout'

// Admin Pages
import AdminDashboard from '@/pages/admin/Dashboard'
import AdminStudents from '@/pages/admin/Students'
import AdminFaculty from '@/pages/admin/Faculty'
import AdminDepartments from '@/pages/admin/Departments'
import AdminCourses from '@/pages/admin/Courses'
import AdminSubjects from '@/pages/admin/Subjects'
import AdminSections from '@/pages/admin/Sections'
import AdminSemesters from '@/pages/admin/Semesters'
import AdminNotifications from '@/pages/admin/Notifications'
import AdminReports from '@/pages/admin/Reports'

// Faculty Pages
import FacultyDashboard from '@/pages/faculty/Dashboard'
import FacultyAttendance from '@/pages/faculty/Attendance'
import FacultyMarks from '@/pages/faculty/Marks'
import FacultyNotes from '@/pages/faculty/Notes'
import FacultyAssignments from '@/pages/faculty/Assignments'
import FacultyQuizzes from '@/pages/faculty/Quizzes'
import FacultyStudents from '@/pages/faculty/Students'

// Student Pages
import StudentDashboard from '@/pages/student/Dashboard'
import StudentAttendance from '@/pages/student/Attendance'
import StudentMarks from '@/pages/student/Marks'
import StudentMaterials from '@/pages/student/Materials'
import StudentAssignments from '@/pages/student/Assignments'
import StudentTimetable from '@/pages/student/Timetable'
import StudentQuizzes from '@/pages/student/Quizzes'
import StudentProfile from '@/pages/student/Profile'
import StudentNotifications from '@/pages/student/Notifications'

// AI Module
import AIModule from '@/pages/ai/AIModule'

const router = createBrowserRouter([
  // ── Public Routes ──────────────────────────────────────────────────────────
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/reset-password', element: <ResetPassword /> },

  // ── Root redirect ──────────────────────────────────────────────────────────
  { path: '/', element: <RoleBasedRedirect /> },

  // ── Admin Routes ──────────────────────────────────────────────────────────
  {
    path: '/admin',
    element: (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'students', element: <AdminStudents /> },
      { path: 'faculty', element: <AdminFaculty /> },
      { path: 'departments', element: <AdminDepartments /> },
      { path: 'courses', element: <AdminCourses /> },
      { path: 'subjects', element: <AdminSubjects /> },
      { path: 'sections', element: <AdminSections /> },
      { path: 'semesters', element: <AdminSemesters /> },
      { path: 'notifications', element: <AdminNotifications /> },
      { path: 'reports', element: <AdminReports /> },
      { path: 'ai', element: <AIModule /> },
    ]
  },

  // ── Faculty Routes ────────────────────────────────────────────────────────
  {
    path: '/faculty',
    element: (
      <ProtectedRoute allowedRoles={['faculty', 'admin']}>
        <FacultyLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/faculty/dashboard" replace /> },
      { path: 'dashboard', element: <FacultyDashboard /> },
      { path: 'attendance', element: <FacultyAttendance /> },
      { path: 'marks', element: <FacultyMarks /> },
      { path: 'notes', element: <FacultyNotes /> },
      { path: 'assignments', element: <FacultyAssignments /> },
      { path: 'quizzes', element: <FacultyQuizzes /> },
      { path: 'students', element: <FacultyStudents /> },
      { path: 'ai', element: <AIModule /> },
    ]
  },

  // ── Student Routes ────────────────────────────────────────────────────────
  {
    path: '/student',
    element: (
      <ProtectedRoute allowedRoles={['student']}>
        <StudentLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/student/dashboard" replace /> },
      { path: 'dashboard', element: <StudentDashboard /> },
      { path: 'attendance', element: <StudentAttendance /> },
      { path: 'marks', element: <StudentMarks /> },
      { path: 'materials', element: <StudentMaterials /> },
      { path: 'assignments', element: <StudentAssignments /> },
      { path: 'timetable', element: <StudentTimetable /> },
      { path: 'quizzes', element: <StudentQuizzes /> },
      { path: 'profile', element: <StudentProfile /> },
      { path: 'notifications', element: <StudentNotifications /> },
      { path: 'ai', element: <AIModule /> },
    ]
  },

  // ── 404 Not Found ──────────────────────────────────────────────────────────
  { path: '*', element: <NotFound /> },
])

/**
 * Redirects users to their role-specific dashboard after login.
 */
function RoleBasedRedirect() {
  const { isAuthenticated, userRole, isLoading } = useAuth()

  if (isLoading) return null

  if (!isAuthenticated) return <Navigate to="/login" replace />

  const paths = {
    admin: '/admin/dashboard',
    faculty: '/faculty/dashboard',
    student: '/student/dashboard',
  }

  return <Navigate to={paths[userRole] || '/login'} replace />
}

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950">
      <h1 className="text-6xl font-bold text-primary-600 mb-4">404</h1>
      <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">Page not found</p>
      <a href="/" className="btn-primary">Go Home</a>
    </div>
  )
}

export default function AppRouter() {
  return <RouterProvider router={router} />
}
