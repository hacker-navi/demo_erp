import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    default: null
  },
  course_name: {
    type: String,
    default: null
  },
  department_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    default: null
  },
  semester_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Semester',
    default: null
  },
  semester_number: {
    type: Number,
    default: null
  },
  subject_type: {
    type: String,
    default: 'theory',
    enum: ['theory', 'lab', 'elective']
  },
  credits: {
    type: Number,
    default: 4
  },
  hours_per_week: {
    type: Number,
    default: 4
  },
  max_marks: {
    type: Number,
    default: 100.0
  },
  passing_marks: {
    type: Number,
    default: 40.0
  },
  faculty_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    default: null
  },
  faculty_name: {
    type: String,
    default: null
  },
  is_active: {
    type: Boolean,
    default: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'subjects'
});

const Subject = mongoose.model('Subject', subjectSchema);
export default Subject;
