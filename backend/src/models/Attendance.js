// backend/src/models/Attendance.js
const mongoose = require('mongoose');

const PeriodAttendanceSchema = new mongoose.Schema(
  {
    slot: { type: Number, required: true },          // period number
    subject: { type: String, default: '' },
    status: {
      type: String,
      enum: ['present', 'absent', 'unknown'],
      default: 'present'
    },
    markedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const AttendanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // date only (no time) – stored as YYYY-MM-DD string
    dateKey: { type: String, required: true }, // e.g. "2025-12-06"

    department: { type: String, uppercase: true, required: true },
    semester: { type: Number, min: 1, max: 8, required: true },
    section: { type: String, uppercase: true, default: 'A' },

    dayName: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true
    },

    // We can store multiple period statuses in a day
    periods: [PeriodAttendanceSchema],

    // For debug
    lastMarkedAt: { type: Date, default: Date.now },

    // Raw last location (optional)
    lastLocation: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    }
  },
  { timestamps: true }
);

// One doc per user per date
AttendanceSchema.index({ user: 1, dateKey: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
