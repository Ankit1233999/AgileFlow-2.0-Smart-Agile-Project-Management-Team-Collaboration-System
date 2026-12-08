const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const teamRoutes = require('./routes/teamRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

dotenv.config();

const app = express();

// Support single or comma-separated CLIENT_URLs and strip trailing slashes
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(
        cleanOrigin
      );
      if (
        allowedOrigins.includes(cleanOrigin) ||
        allowedOrigins.includes('*') ||
        (process.env.VERCEL !== '1' && isLocalhost)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure MongoDB connection before API routes (falls back to Virtual DB locally)
let dbChecked = false;
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState === 1) return next();
  if (!dbChecked) {
    dbChecked = true;
    try {
      await connectDB();
    } catch {
      if (process.env.VERCEL === '1') {
        res.status(503);
        return next(
          new Error(
            'Database is not connected. Set a valid MONGO_URI in Vercel Environment Variables.'
          )
        );
      }
      console.warn(
        'MongoDB not running locally — using Virtual Database (backend/.virtual-db.json).'
      );
    }
  }
  next();
});

// API Routes
app.get('/', (req, res) => {
  res.json({
    name: 'AgileFlow 2.0 API',
    status: 'Running',
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'AgileFlow 2.0 backend is healthy',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'virtual-local',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`AgileFlow 2.0 backend running on http://localhost:${PORT}`);
    connectDB()
      .then(() => {
        dbChecked = true;
      })
      .catch(() => {
        dbChecked = true;
        console.warn(
          'MongoDB not running locally — using Virtual Database (backend/.virtual-db.json).'
        );
      });
  });
}

module.exports = app;
