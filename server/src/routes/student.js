import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';
import Attendance from '../models/Attendance.js';
import Marks from '../models/Marks.js';
import Note from '../models/Note.js';
import Assignment from '../models/Assignment.js';
import AssignmentSubmission from '../models/AssignmentSubmission.js';
import Quiz from '../models/Quiz.js';
import QuizQuestion from '../models/QuizQuestion.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Notification from '../models/Notification.js';
import Timetable from '../models/Timetable.js';
import settings from '../config/settings.js';
import { success_response, paginated_response, error_response } from '../utils/responses.js';
import { requireStudent, requireAnyRole } from '../middleware/auth.js';

const router = express.Router();

// Helper to fetch student profile corresponding to req.user
const getStudentProfile = async (user) => {
  return Student.findOne({ user_id: user._id });
};

// Configure Multer for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let dest = settings.UPLOAD_DIR;
    if (req.path.includes('/submit')) {
      dest = path.join(settings.UPLOAD_DIR, 'submissions');
    } else if (req.path.includes('/profile')) {
      dest = path.join(settings.UPLOAD_DIR, 'avatars');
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
router.get('/dashboard', requireStudent, async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.user);
    if (!student) {
      const { content, statusCode } = success_response({ student_name: req.user.full_name });
      return res.status(statusCode).json(content);
    }

    // Calculate overall attendance
    const all_attendance = await Attendance.find({});
    let total = 0;
    let present = 0;
    const studentIdStr = student._id.toString();

    for (const a of all_attendance) {
      for (const r of a.records) {
        if (r.student_id.toString() === studentIdStr) {
          total += 1;
          if (r.status === 'present') {
            present += 1;
          }
        }
      }
    }

    const att_pct = total ? Math.round((present / total * 100) * 10) / 10 : 0;

    // Pending assignments
    const assignments = await Assignment.find({ is_active: true });
    const assignmentIds = assignments.map(a => a._id.toString());
    const submissions = await AssignmentSubmission.find({ student_id: student._id });
    const submittedIds = submissions.map(s => s.assignment_id.toString());
    const pending = assignmentIds.filter(aid => !submittedIds.includes(aid)).length;

    // Unread notifications
    const unread = await Notification.countDocuments({ user_id: req.user._id, is_read: false });

    const { content, statusCode } = success_response({
      student_name: req.user.full_name,
      roll_number: student.roll_number,
      department: student.department_name,
      course: student.course_name,
      section: student.section_name,
      current_semester: student.current_semester,
      current_year: student.current_year,
      cgpa: student.cgpa,
      attendance_percentage: att_pct,
      classes_attended: present,
      total_classes_conducted: total,
      pending_assignments: pending,
      unread_notifications: unread,
    });
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Attendance ─────────────────────────────────────────────────────────────────
router.get('/attendance', requireStudent, async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.user);
    if (!student) {
      const { content, statusCode } = success_response([]);
      return res.status(statusCode).json(content);
    }

    // Get all attendance records grouped by subject
    const all_attendance = await Attendance.find({});
    const subject_stats = {};
    const studentIdStr = student._id.toString();

    for (const a of all_attendance) {
      for (const r of a.records) {
        if (r.student_id.toString() === studentIdStr) {
          const sid = a.subject_id.toString();
          if (!subject_stats[sid]) {
            subject_stats[sid] = {
              subject_id: sid,
              subject_name: a.subject_name,
              subject_code: a.subject_code,
              total_classes: 0,
              classes_present: 0,
              classes_absent: 0,
            };
          }
          subject_stats[sid].total_classes += 1;
          if (r.status === 'present') {
            subject_stats[sid].classes_present += 1;
          } else {
            subject_stats[sid].classes_absent += 1;
          }
        }
      }
    }

    const result = Object.values(subject_stats).map(s => {
      const total = s.total_classes;
      s.attendance_percentage = total ? Math.round((s.classes_present / total * 100) * 10) / 10 : 0;
      return s;
    });

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Marks ─────────────────────────────────────────────────────────────────────
router.get('/marks', requireStudent, async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.user);
    if (!student) {
      const { content, statusCode } = success_response([]);
      return res.status(statusCode).json(content);
    }

    const marks = await Marks.find({ student_id: student._id, is_published: true });

    // Group by subject
    const grouped = {};
    for (const m of marks) {
      const sid = m.subject_id.toString();
      if (!grouped[sid]) {
        grouped[sid] = {
          subject_id: sid,
          subject_name: m.subject_name,
          subject_code: m.subject_code,
          exams: []
        };
      }
      grouped[sid].exams.push({
        exam_type: m.exam_type,
        marks_obtained: m.marks_obtained,
        max_marks: m.max_marks,
        grade: m.grade,
      });
    }

    const { content, statusCode } = success_response(Object.values(grouped));
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Study Materials ───────────────────────────────────────────────────────────
router.get('/materials', requireStudent, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const per_page = parseInt(req.query.per_page || '10', 10);
    const { note_type } = req.query;

    let filter = { is_active: true };
    if (note_type) {
      filter.note_type = note_type;
    }

    const total = await Note.countDocuments(filter);
    const notes = await Note.find(filter)
      .skip((page - 1) * per_page)
      .limit(per_page);

    const result = notes.map(n => ({ id: n._id.toString(), ...n.toJSON() }));
    const { content, statusCode } = paginated_response(result, total, page, per_page);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.get('/materials/:note_id/download', requireStudent, async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.note_id);
    if (!note || !fs.existsSync(note.file_path)) {
      const { content, statusCode } = error_response("File not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    note.download_count += 1;
    await note.save();

    res.download(note.file_path, note.file_name);
  } catch (error) {
    next(error);
  }
});

// ── Assignments ────────────────────────────────────────────────────────────────
router.get('/assignments', requireStudent, async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.user);
    if (!student) {
      const { content, statusCode } = success_response([]);
      return res.status(statusCode).json(content);
    }

    const assignments = await Assignment.find({ is_active: true });
    const submissions = await AssignmentSubmission.find({ student_id: student._id });
    const subMap = submissions.reduce((acc, s) => {
      acc[s.assignment_id.toString()] = s;
      return acc;
    }, {});

    const result = assignments.map(a => {
      const is_overdue = a.due_date ? a.due_date < new Date() : false;
      const sub = subMap[a._id.toString()];
      return {
        id: a._id.toString(),
        title: a.title,
        description: a.description,
        due_date: a.due_date ? a.due_date.toISOString() : null,
        max_marks: a.max_marks,
        is_overdue,
        subject_name: a.subject_name,
        submission: sub ? {
          id: sub._id.toString(),
          status: sub.status,
          marks_obtained: sub.marks_obtained,
          feedback: sub.feedback,
          submitted_at: sub.submitted_at ? sub.submitted_at.toISOString() : null,
        } : null,
      };
    });

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/assignments/:assignment_id/submit', requireStudent, upload.single('file'), async (req, res, next) => {
  try {
    const { assignment_id } = req.params;
    const file = req.file;

    if (!file) {
      const { content, statusCode } = error_response("No file uploaded", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const student = await getStudentProfile(req.user);
    if (!student) {
      const { content, statusCode } = error_response("Student profile not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const assignment = await Assignment.findById(assignment_id);
    if (!assignment) {
      const { content, statusCode } = error_response("Assignment not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    // Check if already submitted
    const existing = await AssignmentSubmission.findOne({
      assignment_id: assignment._id,
      student_id: student._id
    });
    if (existing) {
      const { content, statusCode } = error_response("Assignment already submitted", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const is_late = assignment.due_date ? assignment.due_date < new Date() : false;

    const sub = new AssignmentSubmission({
      assignment_id: assignment._id,
      student_id: student._id,
      student_name: req.user.full_name,
      roll_number: student.roll_number,
      file_path: file.path,
      file_name: file.originalname,
      submitted_at: new Date(),
      status: is_late ? "late" : "submitted",
      is_late
    });
    await sub.save();

    // Update assignment submission count
    assignment.submissions_count += 1;
    await assignment.save();

    const { content, statusCode } = success_response(null, "Assignment submitted successfully!");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Timetable ─────────────────────────────────────────────────────────────────
router.get('/timetable', requireStudent, async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.user);
    if (!student || !student.section_id) {
      const { content, statusCode } = success_response({});
      return res.status(statusCode).json(content);
    }

    const entries = await Timetable.find({ section_id: student.section_id, is_active: true });

    // Group by day of week
    const timetable = {};
    for (const entry of entries) {
      const day = entry.day_of_week;
      if (!timetable[day]) {
        timetable[day] = [];
      }
      timetable[day].push({
        id: entry._id.toString(),
        subject: { name: entry.subject_name, code: entry.subject_code },
        start_time: entry.start_time,
        end_time: entry.end_time,
        room: entry.room,
        faculty_name: entry.faculty_name,
      });
    }

    // Sort each day's periods by start time
    for (const day of Object.keys(timetable)) {
      timetable[day].sort((a, b) => a.start_time.localeCompare(b.start_time));
    }

    const { content, statusCode } = success_response(timetable);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Quizzes ───────────────────────────────────────────────────────────────────
router.get('/quizzes', requireStudent, async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.user);
    if (!student) {
      const { content, statusCode } = success_response([]);
      return res.status(statusCode).json(content);
    }

    const quizzes = await Quiz.find({ is_published: true });
    const attempts = await QuizAttempt.find({ student_id: student._id });
    const attemptMap = attempts.reduce((acc, a) => {
      acc[a.quiz_id.toString()] = a;
      return acc;
    }, {});

    const result = quizzes.map(q => {
      const attempt = attemptMap[q._id.toString()];
      return {
        id: q._id.toString(),
        title: q.title,
        description: q.description,
        duration_minutes: q.duration_minutes,
        question_count: q.question_count,
        total_marks: q.total_marks,
        attempt: attempt ? {
          score: attempt.score,
          percentage: attempt.percentage,
          submitted_at: attempt.submitted_at.toISOString(),
        } : null,
      };
    });

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.get('/quizzes/:quiz_id', requireStudent, async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quiz_id);
    if (!quiz || !quiz.is_published) {
      const { content, statusCode } = error_response("Quiz not found or not published", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const questions = await QuizQuestion.find({ quiz_id: quiz._id });
    questions.sort((a, b) => a.order - b.order);

    // Hide correct_answer and explanation when serving to student
    const q_data = questions.map(q => ({
      id: q._id.toString(),
      question_text: q.question_text,
      options: q.options ? Object.fromEntries(q.options) : {},
      marks: q.marks
    }));

    const { content, statusCode } = success_response({
      id: quiz._id.toString(),
      title: quiz.title,
      duration_minutes: quiz.duration_minutes,
      total_marks: quiz.total_marks,
      questions: q_data,
    });
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/quizzes/:quiz_id/attempt', requireStudent, async (req, res, next) => {
  try {
    const { quiz_id } = req.params;
    const { answers } = req.body; // {question_id: selected_option}

    const student = await getStudentProfile(req.user);
    if (!student) {
      const { content, statusCode } = error_response("Student profile not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const quiz = await Quiz.findById(quiz_id);
    if (!quiz) {
      const { content, statusCode } = error_response("Quiz not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    // Check if already attempted
    const existing = await QuizAttempt.findOne({ quiz_id: quiz._id, student_id: student._id });
    if (existing) {
      const { content, statusCode } = error_response("Quiz already attempted", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const questions = await QuizQuestion.find({ quiz_id: quiz._id });

    let score = 0.0;
    let correct_count = 0;
    for (const q of questions) {
      const selected = answers ? answers[q._id.toString()] : null;
      if (selected && selected === q.correct_answer) {
        score += q.marks;
        correct_count += 1;
      }
    }

    const percentage = quiz.total_marks ? Math.round((score / quiz.total_marks * 100) * 10) / 10 : 0;

    const attempt = new QuizAttempt({
      quiz_id: quiz._id,
      student_id: student._id,
      student_name: req.user.full_name,
      answers: answers || {},
      score,
      total_marks: quiz.total_marks,
      percentage,
      correct_count
    });
    await attempt.save();

    quiz.attempt_count += 1;
    await quiz.save();

    const { content, statusCode } = success_response({
      score,
      total_marks: quiz.total_marks,
      percentage,
      correct_count
    }, `Quiz submitted! Score: ${score}/${quiz.total_marks}`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Notifications ─────────────────────────────────────────────────────────────
router.get('/notifications', requireAnyRole, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const per_page = parseInt(req.query.per_page || '20', 10);

    const all_notifs = await Notification.find({ user_id: req.user._id }).sort({ created_at: -1 });
    const total = all_notifs.length;
    const start = (page - 1) * per_page;
    const items = all_notifs.slice(start, start + per_page);

    const result = items.map(n => ({ id: n._id.toString(), ...n.toJSON() }));
    const { content, statusCode } = paginated_response(result, total, page, per_page);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/notifications/:notif_id/read', requireAnyRole, async (req, res, next) => {
  try {
    const n = await Notification.findById(req.params.notif_id);
    if (!n) {
      const { content, statusCode } = error_response("Notification not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    n.is_read = true;
    n.read_at = new Date();
    await n.save();

    const { content, statusCode } = success_response(null, "Marked as read");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/notifications/mark-all-read', requireAnyRole, async (req, res, next) => {
  try {
    const notifs = await Notification.find({ user_id: req.user._id, is_read: false });
    for (const n of notifs) {
      n.is_read = true;
      n.read_at = new Date();
      await n.save();
    }

    const { content, statusCode } = success_response(null, `${notifs.length} notifications marked as read`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Profile ───────────────────────────────────────────────────────────────────
router.get('/profile', requireStudent, async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.user);
    if (!student) {
      const { content, statusCode } = success_response({ id: req.user._id.toString(), email: req.user.email });
      return res.status(statusCode).json(content);
    }

    const { content, statusCode } = success_response({
      id: student._id.toString(),
      user_id: req.user._id.toString(),
      email: req.user.email,
      first_name: req.user.first_name,
      last_name: req.user.last_name,
      phone: req.user.phone,
      avatar: req.user.avatar,
      roll_number: student.roll_number,
      register_number: student.register_number,
      department: { name: student.department_name },
      course: { name: student.course_name },
      section: { name: student.section_name },
      current_semester: student.current_semester,
      current_year: student.current_year,
      cgpa: student.cgpa,
      date_of_birth: student.date_of_birth ? student.date_of_birth.toISOString().split('T')[0] : null,
      gender: student.gender,
      blood_group: student.blood_group,
      address: student.address,
      guardian_name: student.guardian_name,
      guardian_phone: student.guardian_phone,
    });
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.patch('/profile', requireStudent, upload.single('avatar'), async (req, res, next) => {
  try {
    const { phone, address } = req.body;
    const avatar = req.file;

    const user = req.user;

    if (phone) {
      user.phone = phone;
    }
    if (avatar) {
      user.avatar = `/uploads/avatars/${path.basename(avatar.path)}`;
    }
    await user.save();

    const student = await getStudentProfile(user);
    if (student && address) {
      student.address = address;
      await student.save();
    }

    const { content, statusCode } = success_response(null, "Profile updated!");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

export default router;
