const express = require('express');
const router = express.Router();
const {
  getDashboardOverview,
  getAdminReports,
  updateReportStatus,
  getClients,
  toggleClientStatus,
  getAnalytics,
  exportReportsCSV
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require authentication & admin role
router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboardOverview);
router.get('/reports', getAdminReports);
router.patch('/reports/:id/status', updateReportStatus);
router.get('/clients', getClients);
router.patch('/clients/:id', toggleClientStatus);
router.get('/analytics', getAnalytics);
router.get('/export/csv', exportReportsCSV);

module.exports = router;
