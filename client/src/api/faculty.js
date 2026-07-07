/**
 * CampusConnect ERP - Faculty API Service
 */

import api from './client'

export const facultyApi = {
  getDashboard: () => api.get('/faculty/dashboard'),
  getMySubjects: () => api.get('/faculty/my-subjects'),
  getSectionStudents: (sectionId) => api.get(`/faculty/students/${sectionId}`),

  // Attendance
  markBulkAttendance: (data) => api.post('/faculty/attendance/bulk', data),
  getAttendance: (params) => api.get('/faculty/attendance', { params }),
  editAttendance: (id, status, remarks) =>
    api.put(`/faculty/attendance/${id}?new_status=${status}${remarks ? `&remarks=${remarks}` : ''}`),

  // Marks
  enterBulkMarks: (data) => api.post('/faculty/marks/bulk', data),
  getMarks: (params) => api.get('/faculty/marks', { params }),
  publishMarks: (marksId) => api.put(`/faculty/marks/${marksId}/publish`),

  // Notes
  getMyNotes: (params) => api.get('/faculty/notes', { params }),
  uploadNote: (formData) => api.post('/faculty/notes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteNote: (id) => api.delete(`/faculty/notes/${id}`),

  // Assignments
  getMyAssignments: (params) => api.get('/faculty/assignments', { params }),
  createAssignment: (formData) => api.post('/faculty/assignments/create', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getSubmissions: (assignmentId) => api.get(`/faculty/assignments/${assignmentId}/submissions`),
  gradeSubmission: (submissionId, marks, feedback) =>
    api.put(`/faculty/assignments/submissions/${submissionId}/grade?marks_obtained=${marks}${feedback ? `&feedback=${feedback}` : ''}`),

  // Quizzes
  getMyQuizzes: () => api.get('/faculty/quizzes'),
  createQuiz: (data) => api.post('/faculty/quizzes', data),
  addQuestion: (quizId, data) => api.post(`/faculty/quizzes/${quizId}/questions`, data),
  toggleQuizPublish: (quizId) => api.put(`/faculty/quizzes/${quizId}/publish`),

  // Announcements
  sendAnnouncement: (sectionId, title, message) =>
    api.post(`/faculty/announcements?section_id=${sectionId}&title=${encodeURIComponent(title)}&message=${encodeURIComponent(message)}`),
}
