import express from 'express';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Subject from '../models/Subject.js';
import Section from '../models/Section.js';
import Semester from '../models/Semester.js';
import AcademicYear from '../models/AcademicYear.js';
import Faculty from '../models/Faculty.js';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import Notification from '../models/Notification.js';
import Role from '../models/Role.js';
import { hash_password } from '../utils/hashing.js';
import { success_response, paginated_response, error_response } from '../utils/responses.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// ── Seed Demo Data ────────────────────────────────────────────────────────────
router.post('/seed', async (req, res, next) => {
  try {
    // Check if admin already exists
    const admin = await User.findOne({ email: "admin@campusconnect.com" });
    if (admin) {
      const { content, statusCode } = success_response(null, "Demo data already seeded!");
      return res.status(statusCode).json(content);
    }

    // Create admin user
    const admin_user = new User({
      email: "admin@campusconnect.com",
      username: "admin",
      hashed_password: await hash_password("Admin@123"),
      first_name: "Admin",
      last_name: "User",
      role: "admin",
      is_active: true,
      status: "active",
    });
    await admin_user.save();

    // Seed roles
    await Role.deleteMany({});
    await Role.insertMany([
      { name: "admin", display_name: "Administrator", description: "System administrator with full access" },
      { name: "faculty", display_name: "Faculty Member", description: "Teachers and academic staff" },
      { name: "student", display_name: "Student", description: "Enrolled students" }
    ]);

    // Create a demo department
    const dept = new Department({
      name: "Computer Science & Engineering",
      code: "CSE",
      head_of_department: "Dr. Admin"
    });
    await dept.save();

    // Create demo academic year
    const ay = new AcademicYear({
      name: "2024-25",
      is_current: true
    });
    await ay.save();

    // Create demo semester
    const sem = new Semester({
      name: "Semester 1 - 2024-25",
      semester_number: 1,
      academic_year_id: ay._id,
      academic_year_name: ay.name,
      is_current: true,
      status: "ongoing"
    });
    await sem.save();

    // Create demo course
    const course = new Course({
      name: "Bachelor of Technology",
      code: "BTECH",
      department_id: dept._id,
      department_name: dept.name,
      duration_years: 4,
      total_semesters: 8
    });
    await course.save();

    // Create demo faculty
    const fac_user = new User({
      email: "faculty@campusconnect.com",
      username: "faculty",
      hashed_password: await hash_password("Faculty@123"),
      first_name: "Jane",
      last_name: "Doe",
      role: "faculty",
      is_active: true,
      status: "active",
    });
    await fac_user.save();

    const fac = new Faculty({
      user_id: fac_user._id,
      employee_id: "FAC2024001",
      department_id: dept._id,
      department_name: dept.name,
      designation: "Assistant Professor",
      qualification: "Ph.D, M.Tech",
      experience_years: 5.0,
      first_name: fac_user.first_name,
      last_name: fac_user.last_name,
      email: fac_user.email,
      is_active: true,
    });
    await fac.save();

    // Create demo subject and assign it to the faculty member
    const subj = new Subject({
      name: "Data Structures",
      code: "CS301",
      course_id: course._id,
      course_name: course.name,
      department_id: dept._id,
      semester_id: sem._id,
      semester_number: 1,
      subject_type: "theory",
      credits: 4,
      hours_per_week: 4,
      max_marks: 100.0,
      passing_marks: 40.0,
      faculty_id: fac._id,
      faculty_name: `${fac.first_name} ${fac.last_name}`,
      is_active: true,
    });
    await subj.save();

    // Create demo section
    const sec = new Section({
      name: "Section A",
      year: 1,
      course_id: course._id,
      course_name: course.name,
      department_id: dept._id,
      max_students: 60,
      is_active: true,
    });
    await sec.save();

    // Create demo student and enroll them in the section
    const stud_user = new User({
      email: "student@campusconnect.com",
      username: "student",
      hashed_password: await hash_password("Student@123"),
      first_name: "John",
      last_name: "Smith",
      role: "student",
      is_active: true,
      status: "active",
    });
    await stud_user.save();

    const student = new Student({
      user_id: stud_user._id,
      roll_number: "STU2024001",
      department_id: dept._id,
      department_name: dept.name,
      course_id: course._id,
      course_name: course.name,
      current_semester: 1,
      current_year: 1,
      section_id: sec._id,
      section_name: sec.name,
      first_name: stud_user.first_name,
      last_name: stud_user.last_name,
      email: stud_user.email,
      is_active: true,
    });
    await student.save();

    const { content, statusCode } = success_response(
      null,
      "✅ Demo data seeded successfully! Logins: admin@campusconnect.com / Admin@123, faculty@campusconnect.com / Faculty@123, student@campusconnect.com / Student@123"
    );
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Dashboard ─────────────────────────────────────────────────────────────────
router.get('/dashboard', requireAdmin, async (req, res, next) => {
  try {
    const total_students = await Student.countDocuments({ is_active: true });
    const total_faculty = await Faculty.countDocuments({ is_active: true });
    const total_depts = await Department.countDocuments({ is_active: true });
    const total_courses = await Course.countDocuments({ is_active: true });
    const total_subjects = await Subject.countDocuments({ is_active: true });

    // Students per department
    const depts = await Department.find({ is_active: true });
    const dept_stats = [];
    for (const d of depts) {
      const count = await Student.countDocuments({ department_id: d._id, is_active: true });
      dept_stats.append ? dept_stats.push({ department: d.name, count }) : dept_stats.push({ department: d.name, count });
    }

    // Attendance percentage
    const all_attendance = await Attendance.find({});
    const total_classes = all_attendance.reduce((sum, a) => sum + (a.total_students || 0), 0);
    const present = all_attendance.reduce((sum, a) => sum + (a.present_count || 0), 0);
    const att_pct = total_classes ? Math.round((present / total_classes * 100) * 10) / 10 : 0;

    const { content, statusCode } = success_response({
      total_students,
      total_faculty,
      total_departments: total_depts,
      total_courses,
      total_subjects,
      attendance_percentage: att_pct,
      students_per_department: dept_stats,
    });
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Students CRUD ─────────────────────────────────────────────────────────────
router.get('/students', requireAdmin, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const per_page = parseInt(req.query.per_page || '10', 10);
    const search = req.query.search;

    let filter = {};
    if (search) {
      const s = new RegExp(search, 'i');
      filter = {
        $or: [
          { first_name: s },
          { last_name: s },
          { email: s },
          { roll_number: s }
        ]
      };
    }

    const total = await Student.countDocuments(filter);
    const students = await Student.find(filter)
      .skip((page - 1) * per_page)
      .limit(per_page);

    const result = students.map(st => {
      const d = st.toJSON();
      d.id = st._id.toString();
      d.department = st.department_name ? { name: st.department_name } : null;
      d.course = st.course_name ? { name: st.course_name } : null;
      return d;
    });

    const { content, statusCode } = paginated_response(result, total, page, per_page);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/students', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;

    // Create user account
    const existing = await User.findOne({ email: payload.email });
    if (existing) {
      const { content, statusCode } = error_response("Email already exists", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const hashedPassword = await hash_password(payload.password);
    const user = new User({
      email: payload.email,
      username: payload.username,
      hashed_password: hashedPassword,
      first_name: payload.first_name,
      last_name: payload.last_name,
      phone: payload.phone || null,
      role: "student",
      is_active: true,
      status: "active"
    });
    await user.save();

    // Resolve department and course names
    let dept_name = null;
    if (payload.department_id) {
      const dept = await Department.findById(payload.department_id);
      dept_name = dept ? dept.name : null;
    }
    let course_name = null;
    if (payload.course_id) {
      const course = await Course.findById(payload.course_id);
      course_name = course ? course.name : null;
    }
    let section_name = null;
    if (payload.section_id) {
      const sec = await Section.findById(payload.section_id);
      section_name = sec ? sec.name : null;
    }

    const student = new Student({
      user_id: user._id,
      roll_number: payload.roll_number,
      department_id: payload.department_id || null,
      department_name: dept_name,
      course_id: payload.course_id || null,
      course_name: course_name,
      section_id: payload.section_id || null,
      section_name: section_name,
      current_semester: payload.current_semester || 1,
      current_year: payload.current_year || 1,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      is_active: true
    });
    await student.save();

    const { content, statusCode } = success_response({ id: student._id.toString() }, "Student created successfully", 201);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.delete('/students/:student_id', requireAdmin, async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.student_id);
    if (!student) {
      const { content, statusCode } = error_response("Student not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    student.is_active = false;
    await student.save();

    // Also deactivate user
    const user = await User.findById(student.user_id);
    if (user) {
      user.is_active = false;
      user.status = "inactive";
      await user.save();
    }

    const { content, statusCode } = success_response(null, "Student deactivated");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Faculty CRUD ──────────────────────────────────────────────────────────────
router.get('/faculty', requireAdmin, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const per_page = parseInt(req.query.per_page || '10', 10);
    const search = req.query.search;

    let filter = {};
    if (search) {
      const s = new RegExp(search, 'i');
      filter = {
        $or: [
          { first_name: s },
          { last_name: s },
          { email: s },
          { employee_id: s }
        ]
      };
    }

    const total = await Faculty.countDocuments(filter);
    const faculty = await Faculty.find(filter)
      .skip((page - 1) * per_page)
      .limit(per_page);

    const result = faculty.map(f => {
      const d = f.toJSON();
      d.id = f._id.toString();
      d.department = f.department_name ? { name: f.department_name } : null;
      return d;
    });

    const { content, statusCode } = paginated_response(result, total, page, per_page);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/faculty', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;

    const existing = await User.findOne({ email: payload.email });
    if (existing) {
      const { content, statusCode } = error_response("Email already exists", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const hashedPassword = await hash_password(payload.password);
    const user = new User({
      email: payload.email,
      username: payload.username,
      hashed_password: hashedPassword,
      first_name: payload.first_name,
      last_name: payload.last_name,
      role: "faculty",
      is_active: true,
      status: "active"
    });
    await user.save();

    let dept_name = null;
    if (payload.department_id) {
      const dept = await Department.findById(payload.department_id);
      dept_name = dept ? dept.name : null;
    }

    const faculty = new Faculty({
      user_id: user._id,
      employee_id: payload.employee_id,
      department_id: payload.department_id || null,
      department_name: dept_name,
      designation: payload.designation || null,
      qualification: payload.qualification || null,
      experience_years: parseFloat(payload.experience_years || '0'),
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      is_active: true
    });
    await faculty.save();

    const { content, statusCode } = success_response({ id: faculty._id.toString() }, "Faculty created successfully");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.delete('/faculty/:faculty_id', requireAdmin, async (req, res, next) => {
  try {
    const fac = await Faculty.findById(req.params.faculty_id);
    if (!fac) {
      const { content, statusCode } = error_response("Faculty not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    fac.is_active = false;
    await fac.save();

    const { content, statusCode } = success_response(null, "Faculty deactivated");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Departments CRUD ──────────────────────────────────────────────────────────
router.get('/departments', requireAdmin, async (req, res, next) => {
  try {
    const search = req.query.search;
    let filter = {};
    if (search) {
      filter.name = new RegExp(search, 'i');
    }

    const depts = await Department.find(filter);
    const result = depts.map(d => ({ id: d._id.toString(), ...d.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/departments', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;

    const existing = await Department.findOne({ code: payload.code });
    if (existing) {
      const { content, statusCode } = error_response("Department code already exists", 409, "CONFLICT");
      return res.status(statusCode).json(content);
    }

    const dept = new Department({
      name: payload.name,
      code: payload.code,
      description: payload.description || null,
      head_of_department: payload.head_of_department || null,
      is_active: true
    });
    await dept.save();

    const { content, statusCode } = success_response({ ...dept.toJSON(), id: dept._id.toString() }, "Department created", 201);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.put('/departments/:dept_id', requireAdmin, async (req, res, next) => {
  try {
    const dept = await Department.findById(req.params.dept_id);
    if (!dept) {
      const { content, statusCode } = error_response("Department not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    const payload = req.body;
    for (const key of Object.keys(payload)) {
      dept[key] = payload[key];
    }
    dept.updated_at = new Date();
    await dept.save();

    const { content, statusCode } = success_response(null, "Department updated");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.delete('/departments/:dept_id', requireAdmin, async (req, res, next) => {
  try {
    const dept = await Department.findById(req.params.dept_id);
    if (!dept) {
      const { content, statusCode } = error_response("Department not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    await Department.deleteOne({ _id: dept._id });
    const { content, statusCode } = success_response(null, "Department deleted");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Courses CRUD ──────────────────────────────────────────────────────────────
router.get('/courses', requireAdmin, async (req, res, next) => {
  try {
    const courses = await Course.find({});
    const result = courses.map(c => ({ id: c._id.toString(), ...c.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/courses', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;
    let dept_name = null;
    if (payload.department_id) {
      const dept = await Department.findById(payload.department_id);
      dept_name = dept ? dept.name : null;
    }

    const course = new Course({
      name: payload.name,
      code: payload.code,
      department_id: payload.department_id || null,
      department_name: dept_name,
      duration_years: parseInt(payload.duration_years || '4', 10),
      total_semesters: parseInt(payload.total_semesters || '8', 10)
    });
    await course.save();

    const { content, statusCode } = success_response({ ...course.toJSON(), id: course._id.toString() }, "Course created", 201);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Subjects CRUD ─────────────────────────────────────────────────────────────
router.get('/subjects', requireAdmin, async (req, res, next) => {
  try {
    const subjects = await Subject.find({});
    const result = subjects.map(s => ({ id: s._id.toString(), ...s.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/subjects', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;
    let course_name = null;
    let dept_id = null;
    if (payload.course_id) {
      const course = await Course.findById(payload.course_id);
      course_name = course ? course.name : null;
      dept_id = course ? course.department_id : null;
    }

    const subj = new Subject({
      name: payload.name,
      code: payload.code,
      course_id: payload.course_id || null,
      course_name: course_name,
      department_id: dept_id,
      semester_id: payload.semester_id || null,
      semester_number: parseInt(payload.semester_number || '1', 10),
      subject_type: payload.subject_type || 'theory',
      credits: parseInt(payload.credits || '4', 10),
      hours_per_week: parseInt(payload.hours_per_week || '4', 10),
      max_marks: parseFloat(payload.max_marks || '100'),
      passing_marks: parseFloat(payload.passing_marks || '40')
    });
    await subj.save();

    const { content, statusCode } = success_response({ id: subj._id.toString() }, "Subject created");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.put('/subjects/:subject_id/assign-faculty', requireAdmin, async (req, res, next) => {
  try {
    const { subject_id } = req.params;
    const { faculty_id } = req.query;

    const subj = await Subject.findById(subject_id);
    if (!subj) {
      const { content, statusCode } = error_response("Subject not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    if (!faculty_id || faculty_id === 'undefined' || faculty_id === '') {
      subj.faculty_id = null;
      subj.faculty_name = null;
      await subj.save();
      const { content, statusCode } = success_response(null, "Faculty unassigned successfully");
      return res.status(statusCode).json(content);
    }

    const fac = await Faculty.findById(faculty_id);
    if (!fac) {
      const { content, statusCode } = error_response("Faculty not found", 404, "NOT_FOUND");
      return res.status(statusCode).json(content);
    }

    subj.faculty_id = fac._id;
    subj.faculty_name = `${fac.first_name} ${fac.last_name}`;
    await subj.save();

    const { content, statusCode } = success_response(null, "Faculty assigned successfully");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Sections CRUD ─────────────────────────────────────────────────────────────
router.get('/sections', requireAdmin, async (req, res, next) => {
  try {
    const sections = await Section.find({});
    const result = sections.map(s => ({ id: s._id.toString(), ...s.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/sections', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;
    let course_name = null;
    let dept_id = null;
    if (payload.course_id) {
      const course = await Course.findById(payload.course_id);
      course_name = course ? course.name : null;
      dept_id = course ? course.department_id : null;
    }

    const section = new Section({
      name: payload.name,
      year: parseInt(payload.year || '1', 10),
      course_id: payload.course_id || null,
      course_name: course_name,
      department_id: dept_id,
      max_students: parseInt(payload.max_students || '60', 10)
    });
    await section.save();

    const { content, statusCode } = success_response({ id: section._id.toString() }, "Section created");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Semesters CRUD ────────────────────────────────────────────────────────────
router.get('/semesters', requireAdmin, async (req, res, next) => {
  try {
    const sems = await Semester.find({});
    const result = sems.map(s => ({ id: s._id.toString(), ...s.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

router.post('/semesters', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;
    let ay_name = null;
    if (payload.academic_year_id) {
      const ay = await AcademicYear.findById(payload.academic_year_id);
      ay_name = ay ? ay.name : null;
    }

    const sem = new Semester({
      name: payload.name,
      semester_number: parseInt(payload.semester_number, 10),
      academic_year_id: payload.academic_year_id || null,
      academic_year_name: ay_name,
      start_date: payload.start_date || null,
      end_date: payload.end_date || null,
      is_current: payload.is_current || false
    });
    await sem.save();

    const { content, statusCode } = success_response({ id: sem._id.toString() }, "Semester created");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Academic Years ─────────────────────────────────────────────────────────────
router.get('/academic-years', requireAdmin, async (req, res, next) => {
  try {
    const years = await AcademicYear.find({});
    const result = years.map(y => ({ id: y._id.toString(), ...y.toJSON() }));

    const { content, statusCode } = success_response(result);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Broadcast Notification ────────────────────────────────────────────────────
router.post('/notifications/broadcast', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;
    const target_roles = payload.target_roles || ["student", "faculty"];

    const users = await User.find({ role: { $in: target_roles }, is_active: true });

    const notifications = users.map(u => ({
      user_id: u._id,
      title: payload.title,
      message: payload.message,
      notification_type: payload.notification_type || "info",
      category: "announcement",
      action_url: payload.action_url || null,
      is_read: false
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    const { content, statusCode } = success_response(null, `Notification sent to ${notifications.length} users`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

export default router;
