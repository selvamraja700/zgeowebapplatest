// backend/src/routes/studentRoutes.js
const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const studentController = require('../controllers/studentController');

// Info panel message – used by Dashboard + InfoPanel
router.get('/info-message', auth, studentController.getInfoMessage);

// Mark attendance with GPS coords
router.post('/attendance/mark', auth, studentController.markAttendance);

// Summary for today/week/month
router.get('/attendance/summary', auth, studentController.getAttendanceSummary);

// Day-order override (for special days)
router.post('/override-day', auth, studentController.setOverrideDay);

module.exports = router;
