import mongoose from 'mongoose';

const attendanceRecordSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  student_name: {
    type: String,
    default: null
  },
  roll_number: {
    type: String,
    default: null
  },
  status: {
    type: String,
    default: 'present',
    enum: ['present', 'absent', 'late']
  }
}, {
  _id: false // Disable _id for embedded sub-documents
});

const attendanceSchema = new mongoose.Schema({
  subject_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  subject_name: {
    type: String,
    default: null
  },
  subject_code: {
    type: String,
    default: null
  },
  section_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Section',
    required: true
  },
  faculty_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    required: true
  },
  semester_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Semester',
    default: null
  },
  date: {
    type: Date,
    required: true
  },
  records: [attendanceRecordSchema],
  total_students: {
    type: Number,
    default: 0
  },
  present_count: {
    type: Number,
    default: 0
  },
  absent_count: {
    type: Number,
    default: 0
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'attendance'
});

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
export { attendanceRecordSchema };
