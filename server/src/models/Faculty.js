import mongoose from 'mongoose';

const facultySchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  employee_id: {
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
  designation: {
    type: String,
    default: null
  },
  qualification: {
    type: String,
    default: null
  },
  experience_years: {
    type: Number,
    default: 0.0
  },
  specialization: {
    type: String,
    default: null
  },
  joining_date: {
    type: Date,
    default: null
  },
  office_room: {
    type: String,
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
  collection: 'faculty'
});

const Faculty = mongoose.model('Faculty', facultySchema);
export default Faculty;
