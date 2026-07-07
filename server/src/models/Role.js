import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  display_name: {
    type: String,
    required: true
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
  }
}, {
  collection: 'roles'
});

const Role = mongoose.model('Role', roleSchema);
export default Role;
