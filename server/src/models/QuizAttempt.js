import mongoose from 'mongoose';

const quizAttemptSchema = new mongoose.Schema({
  quiz_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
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
  answers: {
    type: Map,
    of: String,
    default: {}
  },
  score: {
    type: Number,
    default: 0.0
  },
  total_marks: {
    type: Number,
    default: 0.0
  },
  percentage: {
    type: Number,
    default: 0.0
  },
  correct_count: {
    type: Number,
    default: 0
  },
  submitted_at: {
    type: Date,
    default: Date.now
  },
  time_taken_minutes: {
    type: Number,
    default: null
  }
}, {
  collection: 'quiz_attempts'
});

const QuizAttempt = mongoose.model('QuizAttempt', quizAttemptSchema);
export default QuizAttempt;
