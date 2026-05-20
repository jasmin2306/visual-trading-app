require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', service: 'trading-backend', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/trading', require('./routes/trading'));

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EACCES' || err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} unavailable (${err.code}). Set PORT in .env to another port (e.g. 5050).`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
