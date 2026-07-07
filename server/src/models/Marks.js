import mongoose from 'mongoose';

const marksSchema = new mongoose.Schema({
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
  semester_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Semester',
    default: null
  },
  faculty_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    default: null
  },
  exam_type: {
    type: String,
    required: true,
    enum: ['internal_1', 'internal_2', 'mid_semester', 'end_semester', 'practical']
  },
  marks_obtained: {
    type: Number,
    required: true
  },
  max_marks: {
    type: Number,
    default: 100.0
  },
  passing_marks: {
    type: Number,
    default: 40.0
  },
  grade: {
    type: String,
    default: null,
    enum: ['O', 'A+', 'A', 'B+', 'B', 'C', 'F', null]
  },
  is_published: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: null
  }
}, {
  collection: 'marks'
});

const Marks = mongoose.model('Marks', marksSchema);
export default Marks;
