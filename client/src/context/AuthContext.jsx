/**
 * CampusConnect ERP - Auth Context
 * ====================================
 * Global authentication state manager.
 * 
 * WHY REACT CONTEXT?
 * - Avoids "prop drilling" — passing user data through every component.
 * - Any component can access the logged-in user with useAuth() hook.
 * - Handles login, logout, and loading states globally.
 * 
 * USAGE:
 *   const { user, login, logout, isLoading } = useAuth()
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '@/api/auth'
import toast from 'react-hot-toast'

// Create the context
const AuthContext = createContext(null)

/**
 * AuthProvider wraps the entire app and provides auth state.
 * Place it near the top of your component tree (in App.jsx).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)       // Current logged-in user
  const [isLoading, setIsLoading] = useState(true)  // True while checking auth on mount

  /**
   * On app startup, check if there's a saved token in localStorage.
   * If yes, fetch the current user profile to confirm it's still valid.
   */
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token')
      
      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        // Verify token is still valid by fetching user profile
        const response = await authApi.getMe()
        setUser(response.data.data)
      } catch (error) {
        // Token is invalid or expired — clear storage
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  /**
   * Login function.
   * Called from the Login page when user submits the form.
   * Saves tokens to localStorage and updates the user state.
   * 
   * @param {string} email
   * @param {string} password
   * @returns {object} user data
   */
  const login = useCallback(async (email, password) => {
    const response = await authApi.login(email, password)
    const { access_token, refresh_token, user: userData } = response.data.data

    // Save tokens to localStorage
    localStorage.setItem('access_token', access_token)
    localStorage.setItem('refresh_token', refresh_token)
    localStorage.setItem('user', JSON.stringify(userData))

    setUser(userData)
    return userData
  }, [])

  /**
   * Logout function.
   * Clears all stored data and redirects to login.
   */
  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Ignore logout API errors
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      setUser(null)
    }
  }, [])

  /**
   * Update the user state (used after profile update).
   */
  const updateUser = useCallback((updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }))
  }, [])

  // Computed properties
  const isAuthenticated = !!user
  const isAdmin = user?.role?.name === 'admin'
  const isFaculty = user?.role?.name === 'faculty'
  const isStudent = user?.role?.name === 'student'
  const userRole = user?.role?.name || null

  const value = {
    user,
    isAuthenticated,
    isLoading,
    isAdmin,
    isFaculty,
    isStudent,
    userRole,
    login,
    logout,
    updateUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * useAuth — custom hook to access auth context.
 * 
 * Usage:
 *   const { user, login, logout } = useAuth()
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
