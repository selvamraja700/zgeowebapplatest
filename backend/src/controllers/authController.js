// backend/src/controllers/authController.js

const User = require("../models/User");
const { usernameBloom } = require("../utils/bloomFilter");
const { signToken } = require("../utils/jwtUtils");
const bcrypt = require("bcryptjs");

// -------------------------------------------------------------
// BLOOM FILTER INITIALIZATION
// -------------------------------------------------------------
let bloomInitialized = false;

async function initUsernameBloom() {
  if (bloomInitialized) return;

  const allUsers = await User.find({}, { username: 1 }).lean();
  allUsers.forEach((u) => usernameBloom.add(u.username));

  bloomInitialized = true;
  console.log(`🌸 Bloom Filter Loaded with ${allUsers.length} usernames`);
}

// -------------------------------------------------------------
// COOKIE TOKEN SENDER
// -------------------------------------------------------------
const sendToken = (res, user) => {
  const token = signToken({
    id: user._id,
    role: user.role,
    department: user.department,
    semester: user.semester,
    section: user.section
  });

  res.cookie("accessToken", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 24 * 60 * 60 * 1000
  });

  return token;
};

// -------------------------------------------------------------
// USERNAME CHECK WITH EXACT 3 SUGGESTIONS
// -------------------------------------------------------------
exports.checkUsername = async (req, res, next) => {
  try {
    await initUsernameBloom();

    const { username } = req.params;
    if (!username) return res.status(400).json({ message: "Username required" });

    const clean = username.trim().toLowerCase();

    // If bloom says NO → available
    if (!usernameBloom.mightContain(clean)) {
      return res.json({ available: true, suggestions: [] });
    }

    // Double-check from DB
    const exists = await User.findOne({ username: clean }).lean();

    if (!exists) {
      return res.json({ available: true, suggestions: [] });
    }

    // -------------------------------------------------
    // Generate 3 clean suggestions
    // -------------------------------------------------
    const suggestions = [];
    const base = clean.replace(/[^a-zA-Z0-9]/g, "");

    let attempts = 0;
    while (suggestions.length < 3 && attempts < 30) {
      attempts++;

      const rand = Math.floor(Math.random() * 900) + 100; // 100–999
      const candidate = `${base}_${rand}`;

      const existsCandidate = await User.findOne({ username: candidate });
      if (!existsCandidate && !suggestions.includes(candidate)) {
        suggestions.push(candidate);
      }
    }

    return res.json({
      available: false,
      suggestions
    });

  } catch (err) {
    console.error("USERNAME CHECK ERROR:", err);
    next(err);
  }
};

// -------------------------------------------------------------
// REGISTER USER
// -------------------------------------------------------------
exports.register = async (req, res, next) => {
  try {
    await initUsernameBloom();

    const { username, email, fullName, password, department } = req.body;

    if (!username || !email || !fullName || !password || !department) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Duplicate check
    const exists = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (exists) {
      return res.status(400).json({ message: "Username or Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      username,
      email,
      fullName,
      passwordHash: hashedPassword,
      department
    });

    // Update bloom filter
    usernameBloom.add(username);

    sendToken(res, user);

    return res.status(201).json({
      user: {
        id: user._id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        department: user.department,
        semester: user.semester,
        section: user.section
      }
    });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    next(err);
  }
};

// -------------------------------------------------------------
// LOGIN
// -------------------------------------------------------------
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(401).json({ message: "Incorrect password" });
    }

    sendToken(res, user);

    res.json({
      user: {
        id: user._id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        department: user.department,
        semester: user.semester,
        section: user.section
      }
    });
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// LOGOUT
// -------------------------------------------------------------
exports.logout = async (req, res, next) => {
  try {
    res.clearCookie("accessToken");
    res.json({ message: "Logged out" });
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// GET ME
// -------------------------------------------------------------
exports.getMe = async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });

    const user = await User.findById(req.user.id).lean();

    if (!user) return res.status(401).json({ message: "User not found" });

    res.json({
      user: {
        id: user._id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        department: user.department,
        semester: user.semester,
        section: user.section
      }
    });
  } catch (err) {
    next(err);
  }
};
