import mongoose from 'mongoose';

const assignmentSubmissionSchema = new mongoose.Schema({
  assignment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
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
  file_path: {
    type: String,
    default: null
  },
  file_name: {
    type: String,
    default: null
  },
  submitted_at: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    default: 'submitted',
    enum: ['submitted', 'graded', 'late']
  },
  marks_obtained: {
    type: Number,
    default: null
  },
  feedback: {
    type: String,
    default: null
  },
  graded_at: {
    type: Date,
    default: null
  },
  is_late: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'assignment_submissions'
});

const AssignmentSubmission = mongoose.model('AssignmentSubmission', assignmentSubmissionSchema);
export default AssignmentSubmission;
