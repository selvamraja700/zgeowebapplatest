const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { getTodayTimetable } = require("../controllers/timetableController");

router.get("/today", protect, getTodayTimetable);

module.exports = router;
