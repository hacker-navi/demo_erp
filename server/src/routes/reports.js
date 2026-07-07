import express from 'express';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Attendance from '../models/Attendance.js';
import Marks from '../models/Marks.js';
import { generatePdfReport } from '../utils/pdfGenerator.js';
import { generateExcelReport } from '../utils/excelGenerator.js';
import { requireAdmin, requireFaculty } from '../middleware/auth.js';
import { error_response } from '../utils/responses.js';

const router = express.Router();

// Helper to format date string to Date object
const parseDate = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
};

// ── ATTENDANCE REPORT ────────────────────────────────────────────────────────
router.get('/attendance', requireFaculty, async (req, res, next) => {
  try {
    const { section_id, subject_id, from_date, to_date, format = 'pdf' } = req.query;

    const query = { is_active: true };
    if (section_id) {
      query.section_id = section_id;
    }
    const students = await Student.find(query);

    const attFilters = {};
    if (section_id) attFilters.section_id = section_id;
    if (subject_id) attFilters.subject_id = subject_id;
    
    // Date range filter
    const parsedFrom = parseDate(from_date);
    const parsedTo = parseDate(to_date);
    if (parsedFrom || parsedTo) {
      attFilters.date = {};
      if (parsedFrom) attFilters.date.$gte = parsedFrom;
      if (parsedTo) attFilters.date.$lte = parsedTo;
    }

    const attendanceSessions = await Attendance.find(attFilters);

    const headers = ["Roll No", "Student Name", "Subject", "Total Classes", "Present", "Absent", "Attendance %"];
    const data = [];

    for (const student of students) {
      let total = 0;
      let present = 0;
      const studentIdStr = student._id.toString();

      for (const session of attendanceSessions) {
        for (const rec of session.records) {
          if (rec.student_id.toString() === studentIdStr) {
            total += 1;
            if (rec.status === 'present' || rec.status === 'late') {
              present += 1;
            }
            break;
          }
        }
      }

      const absent = total - present;
      const pct = total > 0 ? Math.round((present / total * 100) * 10) / 10 : 0;

      let subj_name = "All Subjects";
      if (subject_id) {
        subj_name = attendanceSessions[0] ? attendanceSessions[0].subject_name : "Unknown";
        if (subj_name === "Unknown" || !attendanceSessions.length) {
          const subj = await Subject.findById(subject_id);
          subj_name = subj ? subj.name : "Unknown";
        }
      }

      const studentName = `${student.first_name} ${student.last_name}`.trim();
      data.push([
        student.roll_number,
        studentName,
        subj_name,
        total,
        present,
        absent,
        `${pct}%`
      ]);
    }

    const dateStr = new Date().toISOString().replace(/[-:T]/g, '').substring(0, 15);
    const timestamp = dateStr;

    if (format === 'pdf') {
      const filename = `attendance_${timestamp}.pdf`;
      const filepath = await generatePdfReport(
        data,
        headers,
        `Attendance Report - ${timestamp}`,
        filename
      );
      res.setHeader('Content-Type', 'application/pdf');
      res.download(filepath, `attendance_report_${timestamp}.pdf`);
    } else {
      const filename = `attendance_${timestamp}.xlsx`;
      const filepath = await generateExcelReport(
        data,
        headers,
        "Attendance Report",
        filename
      );
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.download(filepath, `attendance_report_${timestamp}.xlsx`);
    }
  } catch (error) {
    next(error);
  }
});

// ── MARKS REPORT ──────────────────────────────────────────────────────────────
router.get('/marks', requireFaculty, async (req, res, next) => {
  try {
    const { subject_id, semester_id, format = 'pdf' } = req.query;

    const filters = { is_published: true };
    if (subject_id) filters.subject_id = subject_id;
    if (semester_id) filters.semester_id = semester_id;

    const marksList = await Marks.find(filters);

    const headers = ["Roll No", "Student Name", "Subject", "Exam Type", "Marks Obtained", "Max Marks", "Percentage", "Grade"];
    const data = marksList.map(m => {
      const pct = m.max_marks > 0 ? Math.round((m.marks_obtained / m.max_marks * 100) * 10) / 10 : 0;
      const examLabel = m.exam_type ? m.exam_type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : "";
      return [
        m.roll_number || "",
        m.student_name || "",
        m.subject_name || "",
        examLabel,
        m.marks_obtained,
        m.max_marks,
        `${pct}%`,
        m.grade || ""
      ];
    });

    const timestamp = new Date().toISOString().replace(/[-:T]/g, '').substring(0, 15);

    if (format === 'pdf') {
      const filename = `marks_${timestamp}.pdf`;
      const filepath = await generatePdfReport(data, headers, "Marks Report", filename);
      res.setHeader('Content-Type', 'application/pdf');
      res.download(filepath, `marks_report_${timestamp}.pdf`);
    } else {
      const filename = `marks_${timestamp}.xlsx`;
      const filepath = await generateExcelReport(data, headers, "Marks Report", filename);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.download(filepath, `marks_report_${timestamp}.xlsx`);
    }
  } catch (error) {
    next(error);
  }
});

// ── STUDENT LIST REPORT ────────────────────────────────────────────────────────
router.get('/students', requireAdmin, async (req, res, next) => {
  try {
    const { department_id, course_id, format = 'pdf' } = req.query;

    const filters = { is_active: true };
    if (department_id) filters.department_id = department_id;
    if (course_id) filters.course_id = course_id;

    const students = await Student.find(filters);

    // Batch fetch users to get phone numbers
    const userIds = students.map(s => s.user_id);
    const users = await User.find({ _id: { $in: userIds } });
    const userMap = users.reduce((acc, u) => {
      acc[u._id.toString()] = u;
      return acc;
    }, {});

    const headers = ["Roll No", "Name", "Email", "Phone", "Department", "Course", "Section", "Semester", "CGPA", "Status"];
    const data = students.map(s => {
      const user = userMap[s.user_id.toString()];
      const phone = user ? user.phone : "";
      const email = s.email || (user ? user.email : "");
      const name = `${s.first_name} ${s.last_name}`.trim() || (user ? user.full_name : "");
      return [
        s.roll_number,
        name,
        email,
        phone,
        s.department_name || "",
        s.course_name || "",
        s.section_name || "",
        s.current_semester,
        s.cgpa,
        s.is_active ? "Active" : "Inactive"
      ];
    });

    const timestamp = new Date().toISOString().replace(/[-:T]/g, '').substring(0, 15);

    if (format === 'pdf') {
      const filename = `students_${timestamp}.pdf`;
      const filepath = await generatePdfReport(data, headers, "Student List Report", filename);
      res.setHeader('Content-Type', 'application/pdf');
      res.download(filepath, `students_report_${timestamp}.pdf`);
    } else {
      const filename = `students_${timestamp}.xlsx`;
      const filepath = await generateExcelReport(data, headers, "Student List", filename);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.download(filepath, `students_report_${timestamp}.xlsx`);
    }
  } catch (error) {
    next(error);
  }
});

// ── FACULTY REPORT ────────────────────────────────────────────────────────────
router.get('/faculty', requireAdmin, async (req, res, next) => {
  try {
    const { department_id, format = 'pdf' } = req.query;

    const filters = { is_active: true };
    if (department_id) filters.department_id = department_id;

    const facultyList = await Faculty.find(filters);

    // Batch fetch users for faculty
    const userIds = facultyList.map(f => f.user_id);
    const users = await User.find({ _id: { $in: userIds } });
    const userMap = users.reduce((acc, u) => {
      acc[u._id.toString()] = u;
      return acc;
    }, {});

    const headers = ["Employee ID", "Name", "Email", "Designation", "Qualification", "Department", "Experience"];
    const data = facultyList.map(f => {
      const user = userMap[f.user_id.toString()];
      const name = `${f.first_name} ${f.last_name}`.trim() || (user ? user.full_name : "");
      const email = f.email || (user ? user.email : "");
      return [
        f.employee_id,
        name,
        email,
        f.designation || "",
        f.qualification || "",
        f.department_name || "",
        `${f.experience_years} years`
      ];
    });

    const timestamp = new Date().toISOString().replace(/[-:T]/g, '').substring(0, 15);

    if (format === 'pdf') {
      const filename = `faculty_${timestamp}.pdf`;
      const filepath = await generatePdfReport(data, headers, "Faculty Report", filename);
      res.setHeader('Content-Type', 'application/pdf');
      res.download(filepath, `faculty_report_${timestamp}.pdf`);
    } else {
      const filename = `faculty_${timestamp}.xlsx`;
      const filepath = await generateExcelReport(data, headers, "Faculty", filename);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.download(filepath, `faculty_report_${timestamp}.xlsx`);
    }
  } catch (error) {
    next(error);
  }
});

export default router;
