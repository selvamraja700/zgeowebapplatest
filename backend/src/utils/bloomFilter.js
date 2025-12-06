// backend/src/utils/bloomFilter.js
// Optimized Bloom Filter + DB preload support

const crypto = require('crypto');

const DEFAULT_SIZE = 4096; // Bigger size → less collision → more accurate

class SimpleBloomFilter {
  constructor(size = DEFAULT_SIZE) {
    this.size = size;
    this.bits = new Array(size).fill(0);
  }

  // Two stable hash functions for the bloom filter
  _hashes(value) {
    const clean = value.toLowerCase().trim(); // Normalize input

    const hash1 = crypto.createHash('md5').update(clean).digest('hex');
    const hash2 = crypto.createHash('sha1').update(clean).digest('hex');

    const h1 = parseInt(hash1.slice(0, 8), 16) % this.size;
    const h2 = parseInt(hash2.slice(0, 8), 16) % this.size;

    return [h1, h2];
  }

  // Add username into Bloom filter
  add(value) {
    if (!value) return;
    const [h1, h2] = this._hashes(value);
    this.bits[h1] = 1;
    this.bits[h2] = 1;
  }

  // Check if username might exist
  mightContain(value) {
    if (!value) return false;
    const [h1, h2] = this._hashes(value);
    return this.bits[h1] === 1 && this.bits[h2] === 1;
  }
}

// Create a global filter instance
const usernameBloom = new SimpleBloomFilter();

// -------------------------------------------------------------
// Function to preload all usernames from DB at server start
// -------------------------------------------------------------
async function loadExistingUsernames(UserModel) {
  try {
    const allUsers = await UserModel.find({}, { username: 1 }).lean();

    allUsers.forEach(u => {
      if (u.username) {
        usernameBloom.add(u.username);
      }
    });

    console.log(`🌸 Bloom Filter preloaded with ${allUsers.length} usernames`);
  } catch (err) {
    console.error("❌ Bloom preload error:", err.message);
  }
}

module.exports = { SimpleBloomFilter, usernameBloom, loadExistingUsernames };
