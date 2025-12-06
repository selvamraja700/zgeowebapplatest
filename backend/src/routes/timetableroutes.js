const express = require("express");
const router = express.Router();

// TEMP FIX: simple route to prevent crashes
// Later you can add real controllers
router.get("/", (req, res) => {
  res.json({ message: "Timetable route is working!" });
});

module.exports = router;
