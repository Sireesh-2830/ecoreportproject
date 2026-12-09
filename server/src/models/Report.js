const mongoose = require('mongoose');

const CATEGORIES = [
  'Garbage and Waste',
  'Water Pollution',
  'Air Pollution',
  'Damaged Roads',
  'Open Drains',
  'Water Leakage',
  'Illegal Dumping',
  'Broken Streetlights',
  'Damaged Public Property',
  'Tree Cutting',
  'Other Environmental Issues'
];

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

const STATUSES = [
  'Submitted',
  'Under Review',
  'Approved',
  'In Progress',
  'Resolved',
  'Rejected'
];

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: STATUSES,
    required: true
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  changedByName: {
    type: String,
    default: 'System'
  },
  notes: {
    type: String,
    default: ''
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  changedAt: {
    type: Date,
    default: Date.now
  }
});

const reportSchema = new mongoose.Schema(
  {
    reportId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Issue description is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES
    },
    imageUrl: {
      type: String,
      required: [true, 'Image photograph is required']
    },
    imagePublicId: {
      type: String,
      default: ''
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    locality: {
      type: String,
      required: [true, 'Locality or Area is required'],
      trim: true
    },
    address: {
      type: String,
      trim: true,
      default: ''
    },
    latitude: {
      type: Number,
      default: null
    },
    longitude: {
      type: Number,
      default: null
    },
    observedAt: {
      type: Date,
      default: Date.now
    },
    severity: {
      type: String,
      enum: SEVERITIES,
      default: 'Medium'
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Submitted',
      index: true
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    assignedAdminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    adminNotes: {
      type: String,
      default: ''
    },
    rejectionReason: {
      type: String,
      default: ''
    },
    statusHistory: [statusHistorySchema],
    resolvedAt: {
      type: Date,
      default: null
    },
    resolvedPointsAwarded: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Helper to generate a unique readable Report ID
reportSchema.statics.generateReportId = async function () {
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const count = await this.countDocuments();
  const sequence = String(count + 1).padStart(4, '0');
  return `ECO-${year}-${sequence}-${randomSuffix}`;
};

module.exports = {
  Report: mongoose.model('Report', reportSchema),
  CATEGORIES,
  SEVERITIES,
  STATUSES
};
