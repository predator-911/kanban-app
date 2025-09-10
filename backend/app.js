const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./models');

const app = express();
app.use(cors());
app.use(express.json());

// API routes
app.use('/api/boards', require('./routes/boardRoutes'));
app.use('/api/columns', require('./routes/columnRoutes'));
app.use('/api/cards', require('./routes/cardRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Sync DB
db.sequelize.sync().then(() => console.log('DB synced'));

// Serve React frontend build
app.use(express.static(path.join(__dirname, '../frontend/build')));

// For any frontend route, serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

module.exports = app;
