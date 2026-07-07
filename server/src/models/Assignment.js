import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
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
  faculty_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    required: true
  },
  faculty_name: {
    type: String,
    default: null
  },
  section_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Section',
    default: null
  },
  due_date: {
    type: Date,
    required: true
  },
  max_marks: {
    type: Number,
    default: 10.0
  },
  file_path: {
    type: String,
    default: null
  },
  file_name: {
    type: String,
    default: null
  },
  is_active: {
    type: Boolean,
    default: true
  },
  submissions_count: {
    type: Number,
    default: 0
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'assignments'
});

const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;
