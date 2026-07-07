/**
 * CampusConnect ERP - Auth API Service
 * =======================================
 * All API calls related to authentication.
 */

import api from './client'

export const authApi = {
  /** Login with email and password */
  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  /** Register a new user */
  register: (data) =>
    api.post('/auth/register', data),

  /** Logout (server-side confirmation) */
  logout: () =>
    api.post('/auth/logout'),

  /** Get current user's profile */
  getMe: () =>
    api.get('/auth/me'),

  /** Request password reset email */
  forgotPassword: (email) =>
    api.post('/auth/forgot-password', { email }),

  /** Reset password with token */
  resetPassword: (token, new_password, confirm_password) =>
    api.post('/auth/reset-password', { token, new_password, confirm_password }),

  /** Change password (logged in) */
  changePassword: (current_password, new_password, confirm_password) =>
    api.post('/auth/change-password', { current_password, new_password, confirm_password }),

  /** Refresh access token */
  refreshToken: (refresh_token) =>
    api.post('/auth/refresh', { refresh_token }),
}
