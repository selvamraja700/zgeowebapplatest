// backend/server.js
const http = require('http');
const dotenv = require('dotenv');
const app = require('./app');
const connectDB = require('./config/db');
const loadBloomFilter = require('./utils/bloomLoader');

dotenv.config();

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// DATABASE + BLOOM FILTER LOAD
connectDB().then(async () => {
  await loadBloomFilter();   // 🌼 Load usernames
  server.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });
});
