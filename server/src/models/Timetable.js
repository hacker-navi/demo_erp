import mongoose from 'mongoose';

const timetableSchema = new mongoose.Schema({
  section_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Section',
    required: true
  },
  section_name: {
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
  faculty_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    default: null
  },
  faculty_name: {
    type: String,
    default: null
  },
  day_of_week: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  },
  start_time: {
    type: String,
    required: true // e.g. "09:00"
  },
  end_time: {
    type: String,
    required: true // e.g. "10:00"
  },
  room: {
    type: String,
    default: null
  },
  semester_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Semester',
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
  collection: 'timetable'
});

const Timetable = mongoose.model('Timetable', timetableSchema);
export default Timetable;
