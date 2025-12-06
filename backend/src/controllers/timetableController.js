const Timetable = require('../models/Timetable');
const moment = require('moment');

exports.getTodayTimetable = async (req, res) => {
  try {
    const user = req.user; // department, semester, section from JWT

    const timetable = await Timetable.findOne({
      department: user.department,
      semester: user.semester,
      section: user.section
    });

    if (!timetable) {
      return res.json({
        message: "Timetable not uploaded yet for your department.",
        today: []
      });
    }

    const todayName = moment().format("dddd"); // Monday, Tuesday, ...

    const todayData = timetable.days.find(d => d.dayName === todayName);

    if (!todayData) {
      return res.json({
        message: "No timetable for today (Holiday or Sunday).",
        today: []
      });
    }

    return res.json({
      message: "Today's Timetable Loaded.",
      today: todayData.periods
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error loading timetable" });
  }
};
