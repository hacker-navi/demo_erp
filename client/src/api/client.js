/**
 * CampusConnect ERP - Axios API Client
 * ========================================
 * This is the central HTTP client that all API calls use.
 * 
 * What it does:
 * 1. Sets the base URL for all API calls (localhost:8000/api/v1)
 * 2. Automatically attaches the JWT token to every request
 * 3. Handles token expiry → automatically refreshes the token
 * 4. Redirects to login if refresh also fails
 * 
 * USAGE:
 *   import api from '@/api/client'
 *   const response = await api.get('/admin/students')
 *   const response = await api.post('/auth/login', { email, password })
 */

import axios from 'axios'

// Create an axios instance with default configuration
const api = axios.create({
  baseURL: '/api/v1',          // Vite proxy forwards this to localhost:8000/api/v1
  timeout: 30000,              // 30 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
})

// ── Request Interceptor ────────────────────────────────────────────────────
// This runs BEFORE every request is sent.
// It automatically adds the JWT token to the Authorization header.

api.interceptors.request.use(
  (config) => {
    // Get the access token from localStorage
    const token = localStorage.getItem('access_token')
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// ── Response Interceptor ──────────────────────────────────────────────────
// This runs AFTER every response is received.
// It handles token expiry (401 errors) by refreshing the token.

let isRefreshing = false    // Prevents multiple simultaneous refresh requests
let failedQueue = []        // Queue of requests that failed while refreshing

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  // Success — just return the response data
  (response) => response,
  
  // Error handler
  async (error) => {
    const originalRequest = error.config

    // If we got a 401 (Unauthorized) and haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem('refresh_token')

      if (!refreshToken) {
        // No refresh token — user must log in again
        logout()
        return Promise.reject(error)
      }

      try {
        // Try to get a new access token
        const response = await axios.post('/api/v1/auth/refresh', {
          refresh_token: refreshToken
        })

        const newToken = response.data.data.access_token
        localStorage.setItem('access_token', newToken)
        
        processQueue(null, newToken)
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        
        return api(originalRequest)
        
      } catch (refreshError) {
        // Refresh failed — log the user out
        processQueue(refreshError, null)
        logout()
        return Promise.reject(refreshError)
        
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// Logout utility — clears localStorage and redirects to login
const logout = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('user')
  window.location.href = '/login'
}

export default api
