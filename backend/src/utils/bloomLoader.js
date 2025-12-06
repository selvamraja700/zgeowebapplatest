// backend/src/utils/bloomLoader.js
const User = require('../models/User');
const { usernameBloom } = require('./bloomFilter');

async function loadBloomFilter() {
  try {
    const users = await User.find({}, { username: 1 }).lean();

    users.forEach(u => {
      if (u.username) {
        usernameBloom.add(u.username);
      }
    });

    console.log(`🌼 Bloom Filter Loaded: ${users.length} usernames cached`);
  } catch (err) {
    console.error("❌ Bloom Filter Load Failed:", err.message);
  }
}

module.exports = loadBloomFilter;
