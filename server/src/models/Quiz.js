import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema({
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
    default: null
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
  duration_minutes: {
    type: Number,
    default: 30
  },
  total_marks: {
    type: Number,
    default: 0.0
  },
  question_count: {
    type: Number,
    default: 0
  },
  is_published: {
    type: Boolean,
    default: false
  },
  is_ai_generated: {
    type: Boolean,
    default: false
  },
  attempt_count: {
    type: Number,
    default: 0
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
  collection: 'quizzes'
});

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
