import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  user_email: {
    type: String,
    default: null
  },
  action: {
    type: String,
    required: true
  },
  resource: {
    type: String,
    default: null
  },
  resource_id: {
    type: String,
    default: null
  },
  ip_address: {
    type: String,
    default: null
  },
  user_agent: {
    type: String,
    default: null
  },
  details: {
    type: String,
    default: null
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'activity_logs'
});

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
