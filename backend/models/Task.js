const mongoose = require('mongoose');

const logEntrySchema = new mongoose.Schema({
  timestamp: Number,
  operation: String,
  duration_seconds: Number,
  error: mongoose.Schema.Types.Mixed,
}, { _id: false });

const taskSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  inputText: {
    type: String,
    required: true,
  },
  operation: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Running', 'Success', 'Failed'],
    default: 'Pending',
  },
  result: {
    type: mongoose.Schema.Types.Mixed,
  },
  logs: {
    type: [logEntrySchema],
    default: [],
  },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
