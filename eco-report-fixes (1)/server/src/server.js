require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { seedInitialDataIfEmpty } = require('./scripts/seed');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const rewardRoutes = require('./routes/rewardRoutes');

const app = express();

// Render/Vercel/etc. sit behind a reverse proxy. Without this, rate limiting
// and secure cookies don't see the real client IP / HTTPS.
app.set('trust proxy', 1);

// Security and middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false // Allows inline scripts & map tiles in dev
  })
);

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  // Remove any trailing slash so it matches the browser's Origin header exactly
  process.env.CLIENT_URL ? process.env.CLIENT_URL.trim().replace(/\/+$/, '') : null
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps, curl, postman)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Static files for local uploads fallback
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Health Check
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'ok',
    db: isDbConnected ? 'connected' : 'disconnected',
    time: new Date().toISOString()
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/rewards', rewardRoutes);

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource not found on endpoint ${req.originalUrl}`
  });
});

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect DB and start server
const startServer = async () => {
  try {
    if (process.env.NODE_ENV === 'production') {
      const { isCloudinaryConfigured } = require('./config/cloudinary');
      if (!isCloudinaryConfigured()) {
        console.warn(
          'WARNING: Cloudinary is not configured. Uploaded images will be stored on local disk and WILL BE LOST on restart/redeploy.'
        );
      }
      if (!process.env.CLIENT_URL) {
        console.warn('WARNING: CLIENT_URL is not set. Browsers on your frontend domain will be blocked by CORS.');
      }
    }
    await connectDB();
    await seedInitialDataIfEmpty();
    const server = app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`Eco Report Server running on port ${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`===============================================`);
    });
    return server;
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
