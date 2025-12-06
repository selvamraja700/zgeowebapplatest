// backend/src/models/Timetable.js
const mongoose = require('mongoose');

const PeriodSchema = new mongoose.Schema(
  {
    slot: { type: Number, required: true },          // 1, 2, 3, ...
    startTime: { type: String, required: true },     // "10:00"
    endTime: { type: String, required: true },       // "10:50"
    subject: { type: String, required: true },       // "DBMS"
    staff: { type: String, default: '' },            // "Dr. XXX"
    room: { type: String, default: '' },             // "LAB-1 / 301"
    isLab: { type: Boolean, default: false }
  },
  { _id: false }
);

const DaySchema = new mongoose.Schema(
  {
    dayName: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true
    },
    periods: [PeriodSchema]
  },
  { _id: false }
);

const TimetableSchema = new mongoose.Schema(
  {
    // MCA / MSC / MCOM / MBA
    department: {
      type: String,
      required: true,
      uppercase: true,
      enum: ['MCA', 'MSC', 'MCOM', 'MBA']
    },
    semester: { type: Number, min: 1, max: 8, required: true },
    section: { type: String, uppercase: true, default: 'A' },

    // Weekly timetable
    days: [DaySchema],

    // For future academic year support
    academicYear: { type: String, default: '' }      // "2025-2026"
  },
  { timestamps: true }
);

// One timetable per dept + sem + section
TimetableSchema.index(
  { department: 1, semester: 1, section: 1 },
  { unique: true }
);

module.exports = mongoose.model('Timetable', TimetableSchema);
