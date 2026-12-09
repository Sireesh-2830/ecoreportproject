const { Report } = require('../models/Report');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { RewardTransaction } = require('../models/RewardTransaction');
const { POINTS_ON_RESOLVED } = require('./rewardController');
const { updateStatusSchema } = require('../validators/reportValidators');

// @desc Admin dashboard live stats, charts & overview
// @route GET /api/admin/dashboard
const getDashboardOverview = async (req, res, next) => {
  try {
    const totalReports = await Report.countDocuments();
    const pendingReview = await Report.countDocuments({ status: { $in: ['Submitted', 'Under Review'] } });
    const approvedReports = await Report.countDocuments({ status: 'Approved' });
    const inProgress = await Report.countDocuments({ status: 'In Progress' });
    const resolvedReports = await Report.countDocuments({ status: 'Resolved' });
    const rejectedReports = await Report.countDocuments({ status: 'Rejected' });
    const totalClients = await User.countDocuments({ role: 'client' });

    // Issues by category
    const categoryDistribution = await Report.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } },
      { $sort: { value: -1 } }
    ]);

    // Issues by status
    const statusDistribution = await Report.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { name: '$_id', count: '$count', _id: 0 } }
    ]);

    // Reports over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const reportsOverTime = await Report.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', count: 1, _id: 0 } }
    ]);

    // High priority issues (Critical or High and unresolved)
    const highPriorityIssues = await Report.find({
      severity: { $in: ['High', 'Critical'] },
      status: { $nin: ['Resolved', 'Rejected'] }
    })
      .populate('clientId', 'name city')
      .sort({ severity: 1, createdAt: -1 })
      .limit(6);

    // Recent submissions
    const recentSubmissions = await Report.find()
      .populate('clientId', 'name city')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent administrative activity (extracted from status history)
    const recentActivityReports = await Report.find({ 'statusHistory.1': { $exists: true } })
      .populate('statusHistory.changedBy', 'name role')
      .sort({ updatedAt: -1 })
      .limit(8);

    const recentActivity = [];
    recentActivityReports.forEach(r => {
      // Get the latest history entry
      if (r.statusHistory && r.statusHistory.length > 0) {
        const latestEntry = r.statusHistory[r.statusHistory.length - 1];
        recentActivity.push({
          reportId: r.reportId,
          reportTitle: r.title,
          status: latestEntry.status,
          changedByName: latestEntry.changedByName || 'Admin',
          notes: latestEntry.notes || latestEntry.rejectionReason,
          timestamp: latestEntry.changedAt
        });
      }
    });

    res.status(200).json({
      success: true,
      stats: {
        totalReports,
        pendingReview,
        approvedReports,
        inProgress,
        resolvedReports,
        rejectedReports,
        totalClients
      },
      charts: {
        categoryDistribution,
        statusDistribution,
        reportsOverTime
      },
      highPriorityIssues,
      recentSubmissions,
      recentActivity: recentActivity.slice(0, 6)
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all reports for admin with filters and search
// @route GET /api/admin/reports
const getAdminReports = async (req, res, next) => {
  try {
    const {
      search,
      category,
      city,
      status,
      severity,
      sortBy = 'newest',
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { locality: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { reportId: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (city && city !== 'All') {
      query.city = { $regex: city, $options: 'i' };
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (severity && severity !== 'All') {
      query.severity = severity;
    }

    let sortOption = { createdAt: -1 };
    if (sortBy === 'oldest') sortOption = { createdAt: 1 };
    if (sortBy === 'severity') sortOption = { severity: -1, createdAt: -1 };

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    const total = await Report.countDocuments(query);
    const reports = await Report.find(query)
      .populate('clientId', 'name email city phone')
      .populate('assignedAdminId', 'name')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: reports.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      reports
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update report status & administrative notes
// @route PATCH /api/reports/:id/status
const updateReportStatus = async (req, res, next) => {
  try {
    const parseResult = updateStatusSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        message: parseResult.error.errors[0].message,
        errors: parseResult.error.errors
      });
    }

    const { status, adminNotes, rejectionReason, severity } = parseResult.data;

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    const oldStatus = report.status;
    report.status = status;
    report.assignedAdminId = req.user._id;

    if (adminNotes !== undefined) report.adminNotes = adminNotes;
    if (rejectionReason !== undefined) report.rejectionReason = rejectionReason;
    if (severity) report.severity = severity;

    if (status === 'Resolved' && !report.resolvedAt) {
      report.resolvedAt = new Date();
    } else if (status !== 'Resolved') {
      report.resolvedAt = null;
    }

    // Add status history entry
    report.statusHistory.push({
      status,
      changedBy: req.user._id,
      changedByName: req.user.name,
      notes: adminNotes || '',
      rejectionReason: rejectionReason || '',
      changedAt: new Date()
    });

    let resolvedPointsAwardedNow = 0;
    if (status === 'Resolved' && !report.resolvedPointsAwarded) {
      report.resolvedPointsAwarded = true;
      resolvedPointsAwardedNow = POINTS_ON_RESOLVED;
    }

    await report.save();

    if (resolvedPointsAwardedNow > 0) {
      await User.findByIdAndUpdate(report.clientId, {
        $inc: {
          rewardPoints: resolvedPointsAwardedNow,
          totalPointsEarned: resolvedPointsAwardedNow
        }
      });

      await RewardTransaction.create({
        userId: report.clientId,
        type: 'EARN_RESOLVED',
        points: resolvedPointsAwardedNow,
        title: `Issue Resolved Bonus (${report.reportId})`,
        description: `Earned +${resolvedPointsAwardedNow} EcoPoints because your report "${report.title}" was resolved.`,
        category: 'Points Earned',
        reportId: report._id,
        status: 'Completed'
      });
    }

    // Create notification for the client who submitted the report
    let notifTitle = `Report Status Updated: ${status}`;
    let notifMsg = `Your report "${report.title}" (ID: ${report.reportId}) status has been changed to "${status}".`;

    if (status === 'Rejected') {
      notifTitle = 'Report Declined';
      notifMsg = `Your report "${report.title}" (ID: ${report.reportId}) was declined. Reason: ${rejectionReason}`;
    } else if (status === 'Resolved') {
      notifTitle =
        resolvedPointsAwardedNow > 0
          ? `Issue Resolved (+${resolvedPointsAwardedNow} EcoPoints Bonus)`
          : 'Issue Resolved';
      notifMsg =
        resolvedPointsAwardedNow > 0
          ? `The issue "${report.title}" (ID: ${report.reportId}) has been resolved by municipal authorities. You earned +${resolvedPointsAwardedNow} bonus EcoPoints!`
          : `The issue "${report.title}" (ID: ${report.reportId}) has been resolved by municipal authorities.`;
    }

    await Notification.create({
      userId: report.clientId,
      title: notifTitle,
      message: notifMsg,
      reportId: report._id
    });

    res.status(200).json({
      success: true,
      message: `Report status updated to ${status}`,
      report
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all registered clients
// @route GET /api/admin/clients
const getClients = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

    const query = { role: 'client' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    const total = await User.countDocuments(query);
    const clients = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Aggregate report counts for each client
    const clientIds = clients.map(c => c._id);
    const reportCounts = await Report.aggregate([
      { $match: { clientId: { $in: clientIds } } },
      { $group: { _id: '$clientId', total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } } } }
    ]);

    const countsMap = {};
    reportCounts.forEach(rc => {
      countsMap[rc._id.toString()] = { total: rc.total, resolved: rc.resolved };
    });

    const clientsWithStats = clients.map(client => {
      const stats = countsMap[client._id.toString()] || { total: 0, resolved: 0 };
      return {
        ...client.toObject(),
        reportsCount: stats.total,
        resolvedCount: stats.resolved
      };
    });

    res.status(200).json({
      success: true,
      count: clients.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      clients: clientsWithStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc Toggle client active status
// @route PATCH /api/admin/clients/:id
const toggleClientStatus = async (req, res, next) => {
  try {
    const client = await User.findById(req.params.id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    if (client.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot deactivate administrator accounts via this endpoint'
      });
    }

    const { isActive } = req.body;
    client.isActive = typeof isActive === 'boolean' ? isActive : !client.isActive;
    await client.save();

    res.status(200).json({
      success: true,
      message: `Client account ${client.isActive ? 'activated' : 'deactivated'} successfully`,
      client: {
        id: client._id,
        name: client.name,
        email: client.email,
        isActive: client.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc Detailed analytics data
// @route GET /api/admin/analytics
const getAnalytics = async (req, res, next) => {
  try {
    const totalReports = await Report.countDocuments();
    const resolvedReports = await Report.countDocuments({ status: 'Resolved' });
    const nonRejectedReports = await Report.countDocuments({ status: { $ne: 'Rejected' } });

    // Resolution rate %
    const resolutionRate = nonRejectedReports > 0
      ? Math.round((resolvedReports / nonRejectedReports) * 100)
      : 0;

    // Average resolution time in hours
    const resolvedDocs = await Report.find({
      status: 'Resolved',
      resolvedAt: { $ne: null }
    }).select('createdAt resolvedAt');

    let totalResolutionHours = 0;
    resolvedDocs.forEach(doc => {
      const diffMs = new Date(doc.resolvedAt).getTime() - new Date(doc.createdAt).getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      if (diffHours >= 0) totalResolutionHours += diffHours;
    });

    const avgResolutionHours = resolvedDocs.length > 0
      ? Math.round(totalResolutionHours / resolvedDocs.length)
      : 0;

    const avgResolutionTimeDisplay = avgResolutionHours >= 24
      ? `${(avgResolutionHours / 24).toFixed(1)} days`
      : `${avgResolutionHours} hours`;

    // Most reported categories
    const categoriesStats = await Report.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { category: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } }
    ]);

    // Issues by city
    const cityStats = await Report.aggregate([
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $project: { city: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Pending issues by severity
    const pendingSeverity = await Report.aggregate([
      { $match: { status: { $in: ['Submitted', 'Under Review', 'Approved', 'In Progress'] } } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
      { $project: { severity: '$_id', count: 1, _id: 0 } }
    ]);

    // Daily breakdown last 14 days
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const dailyTrends = await Report.aggregate([
      { $match: { createdAt: { $gte: fourteenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          submitted: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', submitted: 1, _id: 0 } }
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        totalReports,
        resolvedReports,
        resolutionRate,
        avgResolutionTime: avgResolutionTimeDisplay,
        avgResolutionHours,
        categoriesStats,
        cityStats,
        pendingSeverity,
        dailyTrends
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc Export all reports as CSV
// @route GET /api/admin/export/csv
const exportReportsCSV = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });

    const headers = [
      'Report ID',
      'Title',
      'Category',
      'Status',
      'Severity',
      'City',
      'Locality',
      'Citizen Name',
      'Citizen Email',
      'Date Reported',
      'Date Resolved',
      'Image URL'
    ];

    const rows = reports.map(r => [
      `"${r.reportId}"`,
      `"${(r.title || '').replace(/"/g, '""')}"`,
      `"${r.category}"`,
      `"${r.status}"`,
      `"${r.severity}"`,
      `"${(r.city || '').replace(/"/g, '""')}"`,
      `"${(r.locality || '').replace(/"/g, '""')}"`,
      `"${(r.clientId?.name || 'Citizen').replace(/"/g, '""')}"`,
      `"${(r.clientId?.email || '').replace(/"/g, '""')}"`,
      `"${new Date(r.createdAt).toISOString()}"`,
      `"${r.resolvedAt ? new Date(r.resolvedAt).toISOString() : 'N/A'}"`,
      `"${r.imageUrl}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=ecoreport_data_${Date.now()}.csv`);
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardOverview,
  getAdminReports,
  updateReportStatus,
  getClients,
  toggleClientStatus,
  getAnalytics,
  exportReportsCSV
};
