import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import User from '../models/User.js';
import Faculty from '../models/Faculty.js';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';
import Section from '../models/Section.js';
import Attendance from '../models/Attendance.js';
import Marks from '../models/Marks.js';
import Note from '../models/Note.js';
import Assignment from '../models/Assignment.js';
import AssignmentSubmission from '../models/AssignmentSubmission.js';
import Quiz from '../models/Quiz.js';
import QuizQuestion from '../models/QuizQuestion.js';
import Notification from '../models/Notification.js';
import settings from '../config/settings.js';
import { success_response, error_response } from '../utils/responses.js';
import { requireFaculty } from '../middleware/auth.js';

const router = express.Router();

// Helper to calculate grade from marks
const calculateGrade = (marks, maxMarks) => {
  const pct = (marks / maxMarks) * 100;
  if (pct >= 90) return "O";
  if (pct >= 80) return "A+";
  if (pct >= 70) return "A";
  if (pct >= 60) return "B+";
  if (pct >= 50) return "B";
  if (pct >= 40) return "C";
  return "F";
};

// Helper to fetch faculty profile corresponding to req.user
const getFacultyProfile = async (user) => {
  return Faculty.findOne({ user_id: user._id });
};

// Configure Multer for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let dest = settings.UPLOAD_DIR;
    if (req.path.includes('/notes/')) {
      dest = path.join(settings.UPLOAD_DIR, 'notes');
    } else if (req.path.includes('/assignments/')) {
      dest = path.join(settings.UPLOAD_DIR, 'assignments');
    }
    fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${crypto.randomUUID()}${ext}`);
  }
});
const upload = multer({ storage });

// ── Dashboard ─────────────────────────────────────────────────────────────────
router.get('/dashboard', requireFaculty, async (req, res, next) => {
  try {
    const fac = await getFacultyProfile(req.user);
    let subjects_count = 0;
    if (fac) {
      subjects_count = await Subject.countDocuments({ faculty_id: fac._id });
    }

    const pending_assignment_reviews = await AssignmentSubmission.countDocuments({ status: "submitted" });

    const { content, statusCode } = success_response({
      faculty_name: req.user.full_name,
      employee_id: fac ? fac.employee_id : "N/A",
      total_subjects: subjects_count,
      average_attendance_percentage: 0, // Placeholder matching python code logic
      pending_assignment_reviews,
    });
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── My Subjects ───────────────────────────────────────────────────────────────
router.get('/my-subjects', requireFaculty, async (req, res, next) => {
  try {
    const fac = await getFacultyProfile(req.user);
    if (!fac) {
      const { content, statusCode } = success_response([]);
      return res.status(statusCode).json(content);
    }

    const subjects = await Subject.find({ faculty_id: fac._id });
    const result = [];
    for (const s of subjects) {
      const d = s.toJSON();
      d.id = s._id.toString();
      if (s.course_id) {
        const sections = await Section.find({ course_id: s.course_id, is_active: true });
        d.sections = sections.map(sec => ({ id: sec._id.toString(), name: sec.name }));
      } else {
        d.sections = [];
      }
      result.push(d);
    }

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Section Students ──────────────────────────────────────────────────────────
router.get('/students/:section_id', requireFaculty, async (req, res, next) => {
  try {
    const { section_id } = req.params;
    const students = await Student.find({ section_id, is_active: true });
    const result = students.map(s => ({ id: s._id.toString(), ...s.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Mark Bulk Attendance ──────────────────────────────────────────────────────
router.post('/attendance/bulk', requireFaculty, async (req, res, next) => {
  try {
    const payload = req.body;
    const fac = await getFacultyProfile(req.user);

    const subject = await Subject.findById(payload.subject_id);
    if (!subject) {
      const { content, statusCode } = error_response("Subject not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const records = payload.records.map(r => ({
      student_id: r.student_id,
      status: r.status || 'present'
    }));

    // Fetch names and roll numbers for records
    const studentIds = records.map(r => r.student_id);
    const students = await Student.find({ _id: { $in: studentIds } });
    const studentMap = students.reduce((acc, s) => {
      acc[s._id.toString()] = { name: `${s.first_name} ${s.last_name}`, roll_number: s.roll_number };
      return acc;
    }, {});

    records.forEach(r => {
      const sInfo = studentMap[r.student_id.toString()] || {};
      r.student_name = sInfo.name || null;
      r.roll_number = sInfo.roll_number || null;
    });

    const present = records.filter(r => r.status === 'present').length;
    const absent = records.length - present;

    const dateVal = payload.date ? new Date(payload.date) : new Date();

    const attendance = new Attendance({
      subject_id: subject._id,
      subject_name: subject.name,
      subject_code: subject.code,
      section_id: payload.section_id,
      faculty_id: fac ? fac._id : req.user._id,
      date: dateVal,
      records,
      total_students: records.length,
      present_count: present,
      absent_count: absent
    });
    await attendance.save();

    const { content, statusCode } = success_response(null, `Attendance marked: ${present} present, ${absent} absent`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Enter Bulk Marks ──────────────────────────────────────────────────────────
router.post('/marks/bulk', requireFaculty, async (req, res, next) => {
  try {
    const payload = req.body;
    const fac = await getFacultyProfile(req.user);

    const subject = await Subject.findById(payload.subject_id);
    if (!subject) {
      const { content, statusCode } = error_response("Subject not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const max_marks = parseFloat(payload.max_marks || '100');
    const exam_type = payload.exam_type || 'mid_semester';

    // Fetch names and roll numbers for students
    const studentIds = payload.records.map(r => r.student_id);
    const students = await Student.find({ _id: { $in: studentIds } });
    const studentMap = students.reduce((acc, s) => {
      acc[s._id.toString()] = { name: `${s.first_name} ${s.last_name}`, roll_number: s.roll_number };
      return acc;
    }, {});

    let saved = 0;
    const marksToInsert = [];
    for (const record of payload.records) {
      const m = parseFloat(record.marks_obtained || '0');
      const grade = calculateGrade(m, max_marks);
      const sInfo = studentMap[record.student_id.toString()] || {};

      marksToInsert.push({
        student_id: record.student_id,
        student_name: sInfo.name || null,
        roll_number: sInfo.roll_number || null,
        subject_id: subject._id,
        subject_name: subject.name,
        subject_code: subject.code,
        faculty_id: fac ? fac._id : req.user._id,
        exam_type,
        marks_obtained: m,
        max_marks,
        passing_marks: subject.passing_marks,
        grade,
        is_published: true
      });
      saved++;
    }

    if (marksToInsert.length > 0) {
      await Marks.insertMany(marksToInsert);
    }

    const { content, statusCode } = success_response(null, `Marks saved for ${saved} students`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Notes / Study Materials ───────────────────────────────────────────────────
router.post('/notes/upload', requireFaculty, upload.single('file'), async (req, res, next) => {
  try {
    const { title, description, note_type, subject_id } = req.body;
    const file = req.file;

    if (!file) {
      const { content, statusCode } = error_response("No file provided", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const fac = await getFacultyProfile(req.user);
    const subject = await Subject.findById(subject_id);
    if (!subject) {
      const { content, statusCode } = error_response("Subject not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const note = new Note({
      title,
      description: description || "",
      note_type: note_type || "lecture_notes",
      subject_id: subject._id,
      subject_name: subject.name,
      faculty_id: fac ? fac._id : req.user._id,
      faculty_name: req.user.full_name,
      file_path: file.path,
      file_name: file.originalname,
      file_size: file.size,
      file_type: file.mimetype
    });
    await note.save();

    const { content, statusCode } = success_response({ id: note._id.toString() }, "Material uploaded!");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.get('/notes', requireFaculty, async (req, res, next) => {
  try {
    const fac = await getFacultyProfile(req.user);
    if (!fac) {
      const { content, statusCode } = success_response([]);
      return res.status(statusCode).json(content);
    }

    const notes = await Note.find({ faculty_id: fac._id });
    const result = notes.map(n => ({ id: n._id.toString(), ...n.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.delete('/notes/:note_id', requireFaculty, async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.note_id);
    if (!note) {
      const { content, statusCode } = error_response("Note not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    // Attempt to delete physical file
    try {
      if (fs.existsSync(note.file_path)) {
        fs.unlinkSync(note.file_path);
      }
    } catch (fErr) {
      console.error(`Failed to delete note file: ${fErr.message}`);
    }

    await Note.deleteOne({ _id: note._id });
    const { content, statusCode } = success_response(null, "Note deleted");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Assignments ───────────────────────────────────────────────────────────────
router.post('/assignments/create', requireFaculty, upload.single('file'), async (req, res, next) => {
  try {
    const { title, description, subject_id, due_date, max_marks } = req.body;
    const file = req.file;

    const fac = await getFacultyProfile(req.user);
    const subject = await Subject.findById(subject_id);
    if (!subject) {
      const { content, statusCode } = error_response("Subject not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const assignment = new Assignment({
      title,
      description: description || "",
      subject_id: subject._id,
      subject_name: subject.name,
      faculty_id: fac ? fac._id : req.user._id,
      faculty_name: req.user.full_name,
      due_date: new Date(due_date),
      max_marks: parseFloat(max_marks || '10.0'),
      file_path: file ? file.path : null,
      file_name: file ? file.originalname : null
    });
    await assignment.save();

    const { content, statusCode } = success_response({ id: assignment._id.toString() }, "Assignment created!");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.get('/assignments', requireFaculty, async (req, res, next) => {
  try {
    const fac = await getFacultyProfile(req.user);
    if (!fac) {
      const { content, statusCode } = success_response([]);
      return res.status(statusCode).json(content);
    }

    const assignments = await Assignment.find({ faculty_id: fac._id });
    const result = assignments.map(a => ({ id: a._id.toString(), ...a.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.get('/assignments/:assignment_id/submissions', requireFaculty, async (req, res, next) => {
  try {
    const subs = await AssignmentSubmission.find({ assignment_id: req.params.assignment_id });
    const result = subs.map(s => ({ id: s._id.toString(), ...s.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.put('/submissions/:submission_id/grade', requireFaculty, async (req, res, next) => {
  try {
    const sub = await AssignmentSubmission.findById(req.params.submission_id);
    if (!sub) {
      const { content, statusCode } = error_response("Submission not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const payload = req.body;
    sub.marks_obtained = parseFloat(payload.marks || '0');
    sub.feedback = payload.feedback || "";
    sub.status = "graded";
    sub.graded_at = new Date();
    await sub.save();

    const { content, statusCode } = success_response(null, "Submission graded!");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Quizzes ───────────────────────────────────────────────────────────────────
router.post('/quizzes', requireFaculty, async (req, res, next) => {
  try {
    const payload = req.body;
    const fac = await getFacultyProfile(req.user);

    let subject_name = null;
    if (payload.subject_id) {
      const subject = await Subject.findById(payload.subject_id);
      subject_name = subject ? subject.name : null;
    }

    const quiz = new Quiz({
      title: payload.title,
      description: payload.description || null,
      subject_id: payload.subject_id || null,
      subject_name,
      faculty_id: fac ? fac._id : req.user._id,
      faculty_name: req.user.full_name,
      duration_minutes: parseInt(payload.duration_minutes || '30', 10),
    });
    await quiz.save();

    const { content, statusCode } = success_response({ id: quiz._id.toString() }, "Quiz created!");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.get('/quizzes', requireFaculty, async (req, res, next) => {
  try {
    const fac = await getFacultyProfile(req.user);
    if (!fac) {
      const { content, statusCode } = success_response([]);
      return res.status(statusCode).json(content);
    }

    const quizzes = await Quiz.find({ faculty_id: fac._id });
    const result = quizzes.map(q => ({ id: q._id.toString(), ...q.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/quizzes/:quiz_id/questions', requireFaculty, async (req, res, next) => {
  try {
    const { quiz_id } = req.params;
    const payload = req.body;

    const quiz = await Quiz.findById(quiz_id);
    if (!quiz) {
      const { content, statusCode } = error_response("Quiz not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const marksVal = parseFloat(payload.marks || '1');
    const orderVal = parseInt(payload.order || (quiz.question_count + 1).toString(), 10);

    const q = new QuizQuestion({
      quiz_id: quiz._id,
      question_text: payload.question_text,
      options: payload.options || {},
      correct_answer: payload.correct_answer || "A",
      explanation: payload.explanation || null,
      marks: marksVal,
      order: orderVal
    });
    await q.save();

    quiz.question_count += 1;
    quiz.total_marks += q.marks;
    await quiz.save();

    const { content, statusCode } = success_response({ id: q._id.toString() }, "Question added!");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.patch('/quizzes/:quiz_id/publish', requireFaculty, async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quiz_id);
    if (!quiz) {
      const { content, statusCode } = error_response("Quiz not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    quiz.is_published = !quiz.is_published;
    await quiz.save();

    const { content, statusCode } = success_response(null, `Quiz ${quiz.is_published ? 'published' : 'unpublished'}`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Announcements ──────────────────────────────────────────────────────────────
router.post('/announcements', requireFaculty, async (req, res, next) => {
  try {
    const payload = req.body;
    const { section_id, title, message } = payload;

    const students = await Student.find({ section_id, is_active: true });
    const studentUserIds = students.map(s => s.user_id);

    const notifications = studentUserIds.map(uid => ({
      user_id: uid,
      title,
      message,
      notification_type: "info",
      category: "announcement",
      is_read: false
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    const { content, statusCode } = success_response(null, `Announcement sent to ${notifications.length} students!`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

export default router;
