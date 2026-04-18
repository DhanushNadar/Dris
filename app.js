require('dotenv').config();
const express = require('express');
const connectDB = require('./db/index');
const routes = require('./routes/index');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Main router
app.use('/', routes);

// Base route for health check
app.get('/', (req, res) => {
  res.send('DSA Revision Intelligence System (DRIS) is running.');
});

// Start Server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

// Vercel friendly export (Vercel checks for exported app)
if (process.env.NODE_ENV !== 'production') {
  startServer();
}

module.exports = app;
