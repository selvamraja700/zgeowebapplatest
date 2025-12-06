// backend/src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const timetableRoutes = require('./routes/timetableRoutes'); // keep import only
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();   // ✅ MUST come before app.use()

// ----------------------
// MIDDLEWARE
// ----------------------
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true
  })
);

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

// Rate limiting for auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20
});
app.use('/api/auth', authLimiter);

// ----------------------
// ROUTES
// ----------------------
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/timetable', timetableRoutes);   // ✅ moved here — correct placement

// ----------------------
// ERROR HANDLER
// ----------------------
app.use(errorHandler);

module.exports = app;
