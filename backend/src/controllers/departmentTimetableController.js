const DepartmentTimetable = require("../models/DepartmentTimetable");

// ADMIN: Upload timetable
exports.uploadTimetable = async (req, res) => {
  try {
    const { department, semester, section, days } = req.body;

    let table = await DepartmentTimetable.findOne({ department, semester, section });

    if (!table) {
      table = await DepartmentTimetable.create({
        department,
        semester,
        section,
        isReady: true,
        days
      });
    } else {
      table.days = days;
      table.isReady = true;
      await table.save();
    }

    res.json({ message: `${department} timetable updated.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to upload timetable" });
  }
};
