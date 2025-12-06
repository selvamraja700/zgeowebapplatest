const mongoose = require("mongoose");

const periodSchema = new mongoose.Schema({
  start: String,    // "10:00"
  end: String,      // "11:00"
  subject: String,
  teacher: String
});

const daySchema = new mongoose.Schema({
  day: { type: String, required: true }, // Monday, Tuesday...
  periods: [periodSchema]
});

const departmentTimetableSchema = new mongoose.Schema({
  department: { type: String, required: true, uppercase: true }, // MCA / MSC / MBA
  semester: { type: Number, required: true },
  section: { type: String, default: "A" },
  isReady: { type: Boolean, default: false }, // timetable uploaded or not
  days: [daySchema]
}, { timestamps: true });

module.exports = mongoose.model("DepartmentTimetable", departmentTimetableSchema);
