import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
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
  note_type: {
    type: String,
    default: 'lecture_notes',
    enum: ['lecture_notes', 'reference', 'lab_manual', 'question_paper', 'assignment']
  },
  file_path: {
    type: String,
    required: true
  },
  file_name: {
    type: String,
    required: true
  },
  file_size: {
    type: Number,
    default: null
  },
  file_type: {
    type: String,
    default: null
  },
  download_count: {
    type: Number,
    default: 0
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
  collection: 'notes'
});

const Note = mongoose.model('Note', noteSchema);
export default Note;
