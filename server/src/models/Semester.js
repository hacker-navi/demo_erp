import mongoose from 'mongoose';

const semesterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  semester_number: {
    type: Number,
    required: true
  },
  academic_year_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AcademicYear',
    default: null
  },
  academic_year_name: {
    type: String,
    default: null
  },
  start_date: {
    type: Date,
    default: null
  },
  end_date: {
    type: Date,
    default: null
  },
  is_current: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    default: 'upcoming',
    enum: ['upcoming', 'ongoing', 'completed']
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
  collection: 'semesters'
});

const Semester = mongoose.model('Semester', semesterSchema);
export default Semester;
