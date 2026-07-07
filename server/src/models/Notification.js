import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  notification_type: {
    type: String,
    default: 'info',
    enum: ['info', 'warning', 'success', 'error']
  },
  category: {
    type: String,
    default: 'general',
    enum: ['general', 'announcement', 'assignment', 'quiz', 'marks', 'attendance']
  },
  is_read: {
    type: Boolean,
    default: false
  },
  action_url: {
    type: String,
    default: null
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  read_at: {
    type: Date,
    default: null
  }
}, {
  collection: 'notifications'
});

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
