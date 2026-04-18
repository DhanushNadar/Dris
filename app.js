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

// Initialize Database (Vercel serverless functions will trigger this on cold boot)
connectDB();

// Only spin up a local port if not in a Vercel production environment
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
