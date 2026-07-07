/**
 * CampusConnect ERP - Protected Route
 * ======================================
 * Redirects unauthenticated users to the login page.
 * Also checks for role-based access.
 * 
 * USAGE:
 *   <ProtectedRoute allowedRoles={['admin']}>
 *     <AdminDashboard />
 *   </ProtectedRoute>
 */

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

/**
 * ProtectedRoute component.
 * 
 * @param {string[]} allowedRoles - Roles that can access this route.
 *   If empty/undefined, all authenticated users can access.
 * @param {ReactNode} children - The page component to render.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, isLoading, userRole } = useAuth()
  const location = useLocation()

  // Show nothing while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  // Not logged in → redirect to login page
  // Save the current path so we can redirect back after login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Logged in but wrong role → redirect to their dashboard
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    const dashboardPaths = {
      admin: '/admin/dashboard',
      faculty: '/faculty/dashboard',
      student: '/student/dashboard',
    }
    return <Navigate to={dashboardPaths[userRole] || '/login'} replace />
  }

  return children
}
