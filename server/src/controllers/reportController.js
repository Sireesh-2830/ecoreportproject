const { Report } = require('../models/Report');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { RewardTransaction } = require('../models/RewardTransaction');
const { POINTS_ON_SUBMIT } = require('./rewardController');
const { uploadToCloudinary } = require('../config/cloudinary');
const { createReportSchema } = require('../validators/reportValidators');

// @desc Create a new issue report
// @route POST /api/reports
const createReport = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'A photograph of the issue is required.'
      });
    }

    // Parse coordinates and fields from req.body
    const rawData = {
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      city: req.body.city,
      locality: req.body.locality,
      address: req.body.address || '',
      latitude: req.body.latitude ? parseFloat(req.body.latitude) : null,
      longitude: req.body.longitude ? parseFloat(req.body.longitude) : null,
      observedAt: req.body.observedAt || new Date().toISOString(),
      severity: req.body.severity || 'Medium'
    };

    const parseResult = createReportSchema.safeParse(rawData);
    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        message: parseResult.error.errors[0].message,
        errors: parseResult.error.errors
      });
    }

    const {
      title,
      description,
      category,
      city,
      locality,
      address,
      latitude,
      longitude,
      observedAt,
      severity
    } = parseResult.data;

    // Upload to Cloudinary (or local storage fallback)
    const uploadResult = await uploadToCloudinary(req.file.path);

    const reportId = await Report.generateReportId();

    const report = new Report({
      reportId,
      title,
      description,
      category,
      imageUrl: uploadResult.url,
      imagePublicId: uploadResult.publicId,
      city,
      locality,
      address,
      latitude,
      longitude,
      observedAt: observedAt ? new Date(observedAt) : new Date(),
      severity,
      status: 'Submitted',
      clientId: req.user._id,
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: req.user._id,
          changedByName: req.user.name,
          notes: 'Issue reported by citizen and received by Eco Report.',
          changedAt: new Date()
        }
      ]
    });

    await report.save();

    // Award EcoPoints to citizen on report submission
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { rewardPoints: POINTS_ON_SUBMIT, totalPointsEarned: POINTS_ON_SUBMIT } },
      { new: true }
    );

    await RewardTransaction.create({
      userId: req.user._id,
      type: 'EARN_REPORT',
      points: POINTS_ON_SUBMIT,
      title: `Report Submitted (${report.reportId})`,
      description: `Earned +${POINTS_ON_SUBMIT} EcoPoints for reporting "${report.title}".`,
      category: 'Points Earned',
      reportId: report._id,
      status: 'Completed'
    });

    // Create user notification
    await Notification.create({
      userId: req.user._id,
      title: `Report Submitted (+${POINTS_ON_SUBMIT} EcoPoints Earned)`,
      message: `Your issue report "${report.title}" (ID: ${report.reportId}) has been received. You earned ${POINTS_ON_SUBMIT} EcoPoints toward vouchers and tree planting.`,
      reportId: report._id
    });

    res.status(201).json({
      success: true,
      message: `Issue report submitted! You earned +${POINTS_ON_SUBMIT} EcoPoints.`,
      pointsAwarded: POINTS_ON_SUBMIT,
      rewardPoints: updatedUser?.rewardPoints ?? POINTS_ON_SUBMIT,
      report
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all public reports (with filtering, search, pagination)
// @route GET /api/reports
const getReports = async (req, res, next) => {
  try {
    const {
      search,
      category,
      city,
      status,
      severity,
      sortBy = 'newest',
      page = 1,
      limit = 9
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

    const sortOption = sortBy === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 9;
    const skip = (pageNum - 1) * limitNum;

    const total = await Report.countDocuments(query);
    const reports = await Report.find(query)
      .populate('clientId', 'name city')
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

// @desc Get single report by ID or reportId
// @route GET /api/reports/:id
const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const isObjectId = id.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId ? { $or: [{ _id: id }, { reportId: id }] } : { reportId: id };

    const report = await Report.findOne(query)
      .populate('clientId', 'name city email phone')
      .populate('assignedAdminId', 'name email');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.status(200).json({
      success: true,
      report
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get reports submitted by the logged-in client
// @route GET /api/reports/my-reports
const getMyReports = async (req, res, next) => {
  try {
    const {
      search,
      category,
      status,
      sortBy = 'newest',
      page = 1,
      limit = 10
    } = req.query;

    const query = { clientId: req.user._id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { reportId: { $regex: search, $options: 'i' } },
        { locality: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    const sortOption = sortBy === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    const total = await Report.countDocuments(query);
    const reports = await Report.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    // Calculate client overview stats
    const totalReports = await Report.countDocuments({ clientId: req.user._id });
    const pendingReports = await Report.countDocuments({
      clientId: req.user._id,
      status: { $in: ['Submitted', 'Under Review'] }
    });
    const inProgressReports = await Report.countDocuments({
      clientId: req.user._id,
      status: { $in: ['Approved', 'In Progress'] }
    });
    const resolvedReports = await Report.countDocuments({
      clientId: req.user._id,
      status: 'Resolved'
    });
    const rejectedReports = await Report.countDocuments({
      clientId: req.user._id,
      status: 'Rejected'
    });

    res.status(200).json({
      success: true,
      stats: {
        totalReports,
        pendingReports,
        inProgressReports,
        resolvedReports,
        rejectedReports
      },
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

// @desc Update an existing report (client can only edit if status is Submitted)
// @route PATCH /api/reports/:id
const updateReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Ensure user owns report or is admin
    const isOwner = report.clientId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this report'
      });
    }

    // Clients cannot edit after review has started
    if (!isAdmin && report.status !== 'Submitted') {
      return res.status(400).json({
        success: false,
        message: 'Reports currently under review or processed cannot be edited by clients.'
      });
    }

    const { title, description, category, city, locality, address, severity } = req.body;

    if (title) report.title = title;
    if (description) report.description = description;
    if (category) report.category = category;
    if (city) report.city = city;
    if (locality) report.locality = locality;
    if (address !== undefined) report.address = address;
    if (severity) report.severity = severity;

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      report
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete a report (client only if Submitted; admin anytime)
// @route DELETE /api/reports/:id
const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    const isOwner = report.clientId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this report'
      });
    }

    if (!isAdmin && report.status !== 'Submitted') {
      return res.status(400).json({
        success: false,
        message: 'Only pending submitted reports can be withdrawn by clients.'
      });
    }

    await Report.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc Public platform statistics for landing page
// @route GET /api/reports/public/stats
const getPublicStats = async (req, res, next) => {
  try {
    const totalReports = await Report.countDocuments();
    const resolvedReports = await Report.countDocuments({ status: 'Resolved' });
    const inProgressReports = await Report.countDocuments({
      status: { $in: ['Under Review', 'Approved', 'In Progress'] }
    });
    const totalMembers = await User.countDocuments({ role: 'client' });

    // Category breakdown
    const categoryStats = await Report.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Recent reports for landing page cards
    const recentReports = await Report.find()
      .populate('clientId', 'name city')
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      stats: {
        totalReports,
        resolvedReports,
        inProgressReports,
        activeMembers: totalMembers
      },
      categoryStats,
      recentReports
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  getReports,
  getReportById,
  getMyReports,
  updateReport,
  deleteReport,
  getPublicStats
};
