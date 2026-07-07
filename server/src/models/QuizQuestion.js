import mongoose from 'mongoose';

const quizQuestionSchema = new mongoose.Schema({
  quiz_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  question_text: {
    type: String,
    required: true
  },
  options: {
    type: Map,
    of: String,
    default: {}
  },
  correct_answer: {
    type: String,
    required: true // "A", "B", "C", or "D"
  },
  explanation: {
    type: String,
    default: null
  },
  marks: {
    type: Number,
    default: 1.0
  },
  order: {
    type: Number,
    default: 1
  }
}, {
  collection: 'quiz_questions'
});

const QuizQuestion = mongoose.model('QuizQuestion', quizQuestionSchema);
export default QuizQuestion;
