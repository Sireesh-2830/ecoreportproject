const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const {
  createReport,
  getReports,
  getReportById,
  getMyReports,
  updateReport,
  deleteReport,
  getPublicStats
} = require('../controllers/reportController');
const { updateReportStatus } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Rate limiting for creating reports (prevent spamming)
const reportSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // max 20 reports per 15 min per IP
  message: {
    success: false,
    message: 'Report submission rate limit reached. Please wait a few minutes before submitting another report.'
  }
});

// Public endpoints
router.get('/public/stats', getPublicStats);
router.get('/', getReports);

// Client-specific endpoints (must come before /:id)
router.get('/my-reports', authenticate, getMyReports);

// Submit report
router.post(
  '/',
  authenticate,
  reportSubmitLimiter,
  upload.single('image'),
  createReport
);

// Admin status update route
router.patch('/:id/status', authenticate, authorize('admin'), updateReportStatus);

// Single report routes
router.get('/:id', getReportById);
router.patch('/:id', authenticate, updateReport);
router.delete('/:id', authenticate, deleteReport);

module.exports = router;
