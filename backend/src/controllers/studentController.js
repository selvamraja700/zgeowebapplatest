// backend/src/controllers/studentController.js

const Timetable = require('../models/Timetable');
const Attendance = require('../models/Attendance');
const DayOverride = require('../models/DayOverride');
const { COLLEGE_LOCATION, RADIUS_METERS } = require('../config/config');

// --------------------------------------------------------
// Helpers
// --------------------------------------------------------

function timeToMinutes(str) {
  const [h, m] = str.split(':').map(Number);
  return h * 60 + m;
}

function toDateKey(date) {
  // YYYY-MM-DD
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayName(date = new Date()) {
  return date.toLocaleString('en-IN', { weekday: 'long' }); // "Monday"
}

function getEffectiveDayName(todayName, overrideDoc) {
  if (!overrideDoc || !overrideDoc.overrideDay) {
    return todayName;
  }
  return overrideDoc.overrideDay;
}

// Haversine distance in meters
function distanceInMeters(lat1, lng1, lat2, lng2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371000; // meters
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// --------------------------------------------------------
// GET /api/student/info-message
// --------------------------------------------------------
exports.getInfoMessage = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { department, semester, section, id: userId } = req.user;

    // For departments not yet configured, show "coming soon"
    if (!['MCA', 'MSC', 'MCOM', 'MBA'].includes(department)) {
      return res.json({
        message: `Timetable for your department will be added soon.`
      });
    }

    // Example requirement: MCA ready now, others "coming soon"
    if (department !== 'MCA') {
      return res.json({
        message: `Timetable for ${department} will be added soon. Attendance logging will still work once timetable is configured.`
      });
    }

    const today = new Date();
    const todayName = getTodayName(today);

    // Check override (if admin changed day order)
    let overrideDoc = await DayOverride.findOne({ user: userId }).lean();
    const effectiveDayName = getEffectiveDayName(todayName, overrideDoc);

    const timetable = await Timetable.findOne({
      department,
      semester,
      section
    }).lean();

    if (!timetable) {
      return res.json({
        message: `Admin has not configured timetable for ${department} Sem ${semester} Section ${section} yet.`
      });
    }

    const todayInfo = timetable.days.find(
      (d) => d.dayName === effectiveDayName
    );

    if (!todayInfo || !todayInfo.periods || todayInfo.periods.length === 0) {
      return res.json({
        message: `No classes scheduled for ${effectiveDayName} in ${department} Sem ${semester} Section ${section}.`
      });
    }

    const nowMinutes = today.getHours() * 60 + today.getMinutes();

    let current = null;
    let next = null;

    for (let i = 0; i < todayInfo.periods.length; i++) {
      const p = todayInfo.periods[i];
      const start = timeToMinutes(p.startTime);
      const end = timeToMinutes(p.endTime);

      if (nowMinutes >= start && nowMinutes <= end) {
        current = p;
        next = todayInfo.periods[i + 1] || null;
        break;
      }

      if (nowMinutes < start) {
        next = p;
        break;
      }
    }

    let message;

    if (current) {
      message =
        `Now: Period ${current.slot} – ${current.subject} ` +
        `(${current.startTime}–${current.endTime})` +
        (current.room ? ` in ${current.room}` : '') +
        (current.staff ? ` · Staff: ${current.staff}` : '');
    } else if (next) {
      message =
        `Next: Period ${next.slot} – ${next.subject} ` +
        `(${next.startTime}–${next.endTime}).` +
        ` Classes for ${effectiveDayName} have not started yet or it is a break time.`;
    } else {
      message = `All classes for ${effectiveDayName} are over for ${department} Sem ${semester} Section ${section}.`;
    }

    return res.json({ message });
  } catch (err) {
    console.error('INFO MESSAGE ERROR:', err);
    next(err);
  }
};

// --------------------------------------------------------
// POST /api/student/attendance/mark
// Body: { lat, lng }
// --------------------------------------------------------
exports.markAttendance = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { lat, lng } = req.body || {};

    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({ message: 'Invalid coordinates' });
    }

    const dist = distanceInMeters(
      lat,
      lng,
      COLLEGE_LOCATION.lat,
      COLLEGE_LOCATION.lng
    );

    const insideCollege = dist <= RADIUS_METERS;

    const now = new Date();
    const dateKey = toDateKey(now);
    const dayName = getTodayName(now);

    const { department, semester, section, id: userId } = req.user;

    let attendance = await Attendance.findOne({
      user: userId,
      dateKey
    });

    if (!attendance) {
      attendance = await Attendance.create({
        user: userId,
        dateKey,
        department,
        semester,
        section,
        dayName,
        periods: [],
        lastLocation: { lat, lng }
      });
    } else {
      attendance.lastLocation = { lat, lng };
    }

    // Simple logic: if inside college, mark a generic "present" record
    // You can later map to specific period using timetable/time
    if (insideCollege) {
      attendance.periods.push({
        slot: attendance.periods.length + 1,
        subject: '',
        status: 'present'
      });
    }

    attendance.lastMarkedAt = now;
    await attendance.save();

    return res.json({
      message: insideCollege
        ? 'Attendance marked for current time.'
        : 'You are outside the college radius. Attendance not marked.',
      insideCollege
    });
  } catch (err) {
    console.error('MARK ATTENDANCE ERROR:', err);
    next(err);
  }
};

// --------------------------------------------------------
// GET /api/student/attendance/summary
// Returns today/week/month quick stats
// --------------------------------------------------------
exports.getAttendanceSummary = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const userId = req.user.id;
    const now = new Date();

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - 6); // last 7 days

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayDocs = await Attendance.find({
      user: userId,
      createdAt: { $gte: startOfToday }
    }).lean();

    const weekDocs = await Attendance.find({
      user: userId,
      createdAt: { $gte: startOfWeek }
    }).lean();

    const monthDocs = await Attendance.find({
      user: userId,
      createdAt: { $gte: startOfMonth }
    }).lean();

    const calcStats = (docs) => {
      let present = 0;
      let total = 0;
      docs.forEach((d) => {
        d.periods.forEach((p) => {
          total += 1;
          if (p.status === 'present') present += 1;
        });
      });
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
      return { present, total, percentage };
    };

    res.json({
      today: calcStats(todayDocs),
      week: calcStats(weekDocs),
      month: calcStats(monthDocs)
    });
  } catch (err) {
    console.error('SUMMARY ERROR:', err);
    next(err);
  }
};

// --------------------------------------------------------
// POST /api/student/override-day
// Body: { overrideDay: "Monday" | "Tuesday" | ... | null }
// --------------------------------------------------------
exports.setOverrideDay = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { overrideDay } = req.body || {};
    const allowed = [null, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    if (!allowed.includes(overrideDay)) {
      return res.status(400).json({ message: 'Invalid overrideDay' });
    }

    const userId = req.user.id;

    const doc = await DayOverride.findOneAndUpdate(
      { user: userId },
      { overrideDay, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    res.json({
      message: 'Override day updated',
      overrideDay: doc.overrideDay
    });
  } catch (err) {
    console.error('OVERRIDE DAY ERROR:', err);
    next(err);
  }
};
