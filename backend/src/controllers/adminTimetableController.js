const Timetable = require("../models/Timetable");

exports.saveTimetable = async (req, res) => {
  try {
    const { department, semester, section, weekday, periods } = req.body;

    await Timetable.findOneAndUpdate(
      { department, semester, section, weekday },
      { department, semester, section, weekday, periods },
      { upsert: true }
    );

    res.json({ success: true, message: "Timetable saved successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Error saving timetable" });
  }
};
