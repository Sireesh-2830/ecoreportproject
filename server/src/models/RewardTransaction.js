const mongoose = require('mongoose');

const REWARD_TRANSACTION_TYPES = [
  'EARN_REPORT',
  'EARN_RESOLVED',
  'REDEEM_COUPON',
  'PLANT_TREE'
];

const REWARD_CATEGORIES = [
  'Points Earned',
  'Cafe & Coffee',
  'Hotel & Dining',
  'Food Delivery',
  'Bookshop & Stationery',
  'Local Shopping',
  'Tree Planting'
];

const rewardTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: REWARD_TRANSACTION_TYPES,
      required: true
    },
    points: {
      type: Number,
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    partnerName: {
      type: String,
      default: '',
      trim: true
    },
    locality: {
      type: String,
      default: '',
      trim: true
    },
    couponCode: {
      type: String,
      default: '',
      trim: true
    },
    voucherValue: {
      type: String,
      default: '',
      trim: true
    },
    category: {
      type: String,
      enum: REWARD_CATEGORIES,
      default: 'Points Earned'
    },
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      default: null
    },
    status: {
      type: String,
      enum: ['Active', 'Used', 'Completed'],
      default: 'Completed'
    },
    expiresAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = {
  RewardTransaction: mongoose.model('RewardTransaction', rewardTransactionSchema),
  REWARD_TRANSACTION_TYPES,
  REWARD_CATEGORIES
};
