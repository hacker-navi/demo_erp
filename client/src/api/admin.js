/**
 * CampusConnect ERP - Admin API Service
 */

import api from './client'

export const adminApi = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),

  // Departments
  getDepartments: (params) => api.get('/admin/departments', { params }),
  createDepartment: (data) => api.post('/admin/departments', data),
  updateDepartment: (id, data) => api.put(`/admin/departments/${id}`, data),
  deleteDepartment: (id) => api.delete(`/admin/departments/${id}`),

  // Courses
  getCourses: (params) => api.get('/admin/courses', { params }),
  createCourse: (data) => api.post('/admin/courses', data),
  updateCourse: (id, data) => api.put(`/admin/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`),

  // Subjects
  getSubjects: (params) => api.get('/admin/subjects', { params }),
  createSubject: (data) => api.post('/admin/subjects', data),
  assignFacultyToSubject: (subjectId, facultyId) =>
    api.put(`/admin/subjects/${subjectId}/assign-faculty?faculty_id=${facultyId}`),

  // Students
  getStudents: (params) => api.get('/admin/students', { params }),
  getStudent: (id) => api.get(`/admin/students/${id}`),
  createStudent: (data) => api.post('/admin/students', data),
  updateStudent: (id, data) => api.put(`/admin/students/${id}`, data),
  deleteStudent: (id) => api.delete(`/admin/students/${id}`),

  // Faculty
  getFaculty: (params) => api.get('/admin/faculty', { params }),
  createFaculty: (data) => api.post('/admin/faculty', data),
  updateFaculty: (id, data) => api.put(`/admin/faculty/${id}`, data),
  deleteFaculty: (id) => api.delete(`/admin/faculty/${id}`),

  // Academic Years
  getAcademicYears: () => api.get('/admin/academic-years'),
  createAcademicYear: (data) => api.post('/admin/academic-years', data),

  // Semesters
  getSemesters: (params) => api.get('/admin/semesters', { params }),
  createSemester: (data) => api.post('/admin/semesters', data),

  // Sections
  getSections: (params) => api.get('/admin/sections', { params }),
  createSection: (data) => api.post('/admin/sections', data),

  // Notifications
  broadcastNotification: (data) => api.post('/admin/notifications/broadcast', data),

  // Seed
  seed: () => api.post('/admin/seed'),
}
