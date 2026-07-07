import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roll_number: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  register_number: {
    type: String,
    default: null
  },
  department_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    default: null
  },
  department_name: {
    type: String,
    default: null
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
  section_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Section',
    default: null
  },
  section_name: {
    type: String,
    default: null
  },
  current_semester: {
    type: Number,
    default: 1
  },
  current_year: {
    type: Number,
    default: 1
  },
  cgpa: {
    type: Number,
    default: 0.0
  },
  backlogs: {
    type: Number,
    default: 0
  },
  date_of_birth: {
    type: Date,
    default: null
  },
  gender: {
    type: String,
    default: null
  },
  blood_group: {
    type: String,
    default: null
  },
  address: {
    type: String,
    default: null
  },
  guardian_name: {
    type: String,
    default: null
  },
  guardian_phone: {
    type: String,
    default: null
  },
  admission_year: {
    type: Number,
    default: null
  },
  // Denormalized user fields for quick access
  first_name: {
    type: String,
    default: ""
  },
  last_name: {
    type: String,
    default: ""
  },
  email: {
    type: String,
    default: ""
  },
  is_active: {
    type: Boolean,
    default: true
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
  collection: 'students'
});

const Student = mongoose.model('Student', studentSchema);
export default Student;
