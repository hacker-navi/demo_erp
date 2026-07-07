/**
 * CampusConnect ERP - Student API Service
 */

import api from './client'

export const studentApi = {
  getDashboard: () => api.get('/student/dashboard'),
  getAttendance: (params) => api.get('/student/attendance', { params }),
  getDetailedAttendance: (subjectId, params) =>
    api.get('/student/attendance/detailed', { params: { subject_id: subjectId, ...params } }),
  getMarks: (params) => api.get('/student/marks', { params }),
  getMaterials: (params) => api.get('/student/materials', { params }),
  downloadMaterial: (noteId) => api.get(`/student/materials/${noteId}/download`, { responseType: 'blob' }),
  getAssignments: () => api.get('/student/assignments'),
  submitAssignment: (assignmentId, formData) =>
    api.post(`/student/assignments/${assignmentId}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getTimetable: () => api.get('/student/timetable'),
  getQuizzes: () => api.get('/student/quizzes'),
  getQuiz: (quizId) => api.get(`/student/quizzes/${quizId}`),
  attemptQuiz: (quizId, answers) => api.post(`/student/quizzes/${quizId}/attempt`, answers),
  getNotifications: (params) => api.get('/student/notifications', { params }),
  markNotificationRead: (id) => api.put(`/student/notifications/${id}/read`),
  markAllRead: () => api.put('/student/notifications/read-all'),
  getProfile: () => api.get('/student/profile'),
  updateProfile: (formData) => api.put('/student/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
}

/**
 * Reports API
 */
export const reportsApi = {
  getAttendanceReport: (params) => api.get('/reports/attendance', { params, responseType: 'blob' }),
  getMarksReport: (params) => api.get('/reports/marks', { params, responseType: 'blob' }),
  getStudentsReport: (params) => api.get('/reports/students', { params, responseType: 'blob' }),
  getFacultyReport: (params) => api.get('/reports/faculty', { params, responseType: 'blob' }),
}

/**
 * AI Module API
 */
export const aiApi = {
  uploadPdf: (formData) => api.post('/ai/upload-pdf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  summarize: (text, style) => {
    const form = new FormData()
    form.append('text', text)
    form.append('style', style || 'concise')
    return api.post('/ai/summarize', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  generateFlashcards: (text, count) => {
    const form = new FormData()
    form.append('text', text)
    form.append('count', count || 10)
    return api.post('/ai/flashcards', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  generateQuiz: (text, numQuestions, difficulty) => {
    const form = new FormData()
    form.append('text', text)
    form.append('num_questions', numQuestions || 5)
    form.append('difficulty', difficulty || 'medium')
    return api.post('/ai/generate-quiz', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  chat: (question, context) => {
    const form = new FormData()
    form.append('question', question)
    form.append('context', context)
    return api.post('/ai/chat', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
}
