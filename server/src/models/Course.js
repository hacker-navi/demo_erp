import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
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
  department_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    default: null
  },
  department_name: {
    type: String,
    default: null
  },
  duration_years: {
    type: Number,
    default: 4
  },
  total_semesters: {
    type: Number,
    default: 8
  },
  description: {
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
  },
  updated_at: {
    type: Date,
    default: null
  }
}, {
  collection: 'courses'
});

const Course = mongoose.model('Course', courseSchema);
export default Course;
