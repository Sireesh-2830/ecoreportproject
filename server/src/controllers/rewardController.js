const User = require('../models/User');
const { Report } = require('../models/Report');
const { RewardTransaction } = require('../models/RewardTransaction');
const Notification = require('../models/Notification');
const { redeemCouponSchema, plantTreeSchema } = require('../validators/rewardValidators');

const POINTS_ON_SUBMIT = 50;
const POINTS_ON_RESOLVED = 100;
const TREE_PLANT_COST = 150;

const COUPON_CATALOG = [
  {
    id: 'coupon-local-50',
    title: 'Rs. 50 Local Shopping Voucher',
    partnerName: 'Namma Kirana & Eco Mart',
    locality: 'Indiranagar, Bengaluru',
    category: 'Local Shopping',
    voucherValue: 'Rs. 50 OFF',
    pointsCost: 100,
    minOrder: 'Minimum purchase Rs. 250',
    description: 'Valid on groceries, cloth bags, and zero-waste household essentials.'
  },
  {
    id: 'coupon-book-75',
    title: 'Rs. 75 Stationery & Bookshop Voucher',
    partnerName: 'Vidyarthi Bookshop & Stationery',
    locality: 'Koramangala 4th Block, Bengaluru',
    category: 'Bookshop & Stationery',
    voucherValue: 'Rs. 75 OFF',
    pointsCost: 120,
    minOrder: 'Minimum purchase Rs. 300',
    description: 'Redeemable on recycled notebooks, textbooks, and academic stationery.'
  },
  {
    id: 'coupon-cafe-100',
    title: 'Rs. 100 Cafe Coffee & Snacks Coupon',
    partnerName: 'Hatti Kaapi & Bakehouse',
    locality: 'Jayanagar 4th Block, Bengaluru',
    category: 'Cafe & Coffee',
    voucherValue: 'Rs. 100 OFF',
    pointsCost: 150,
    minOrder: 'Minimum order Rs. 250',
    description: 'Enjoy filter coffee and bakery snacks while supporting local neighbourhood cafes.'
  },
  {
    id: 'coupon-hotel-20pct',
    title: '20% Off Heritage Hotel Dining',
    partnerName: 'Sagar Heritage Veg Hotel',
    locality: 'Malleshwaram 8th Cross, Bengaluru',
    category: 'Hotel & Dining',
    voucherValue: '20% OFF',
    pointsCost: 180,
    minOrder: 'Valid on dine-in meals up to Rs. 150 discount',
    description: 'Applicable on breakfast tiffin and South Indian meals for dine-in guests.'
  },
  {
    id: 'coupon-cafe-meal',
    title: 'Rs. 100 Courtyard Cafe Meal Pass',
    partnerName: 'Banyan Courtyard Cafe',
    locality: 'HSR Layout Sector 2, Bengaluru',
    category: 'Cafe & Coffee',
    voucherValue: 'Rs. 100 OFF',
    pointsCost: 175,
    minOrder: 'Minimum order Rs. 300',
    description: 'Discount pass for eco-conscious diners bringing reusable tumblers or dining in.'
  },
  {
    id: 'coupon-food-100',
    title: 'Rs. 100 Food Delivery Discount',
    partnerName: 'Bengaluru Tiffin Express',
    locality: 'Citywide Bengaluru',
    category: 'Food Delivery',
    voucherValue: 'Rs. 100 OFF',
    pointsCost: 200,
    minOrder: 'Minimum order Rs. 349',
    description: 'Zero-plastic packaging delivery voucher across participating Bengaluru restaurants.'
  }
];

const BENGALURU_TREE_WARDS = [
  'Lalbagh East Ward Belt',
  'Cubbon Park Green Corridor',
  'Indiranagar 100 Feet Road Avenue',
  'Agara Lake Buffer Zone (HSR Layout)',
  'Sankey Tank Catchment Park (Malleshwaram)',
  'Jayanagar 4th Block Neighbourhood Park'
];

const NATIVE_SPECIES = ['Honge (Pongamia)', 'Neem', 'Rain Tree', 'Peepal'];

const generateRewardCode = (prefix) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${suffix}`;
};

const buildCertificates = ({ totalReports, resolvedReports, totalPointsEarned, user }) => [
  {
    id: 'cert-participation',
    title: 'Eco Citizen Participation Certificate',
    subtitle: 'Verified Civic Reporter',
    criteriaText: 'Submit at least 1 verified civic or environmental issue report.',
    unlocked: totalReports >= 1,
    currentValue: Math.min(totalReports, 1),
    targetValue: 1,
    progressLabel: `${Math.min(totalReports, 1)} / 1 report submitted`,
    serialNumber: `ECOCERT-PART-${String(user._id).slice(-6).toUpperCase()}`,
    achievementLine: `Has actively participated in Bengaluru civic stewardship by submitting ${totalReports} environmental report${totalReports === 1 ? '' : 's'}.`
  },
  {
    id: 'cert-resolved-10',
    title: '10 Issues Resolved Certificate',
    subtitle: 'Urban Resolution Champion',
    criteriaText: 'Have 10 submitted civic issues verified and resolved by municipal authorities.',
    unlocked: resolvedReports >= 10,
    currentValue: Math.min(resolvedReports, 10),
    targetValue: 10,
    progressLabel: `${resolvedReports} / 10 issues resolved`,
    serialNumber: `ECOCERT-RES10-${String(user._id).slice(-6).toUpperCase()}`,
    achievementLine: `Contributed to resolving ${resolvedReports} civic infrastructure and environmental issues across Bengaluru.`
  },
  {
    id: 'cert-outstanding',
    title: 'Outstanding Environmental Contributor Certificate',
    subtitle: 'Green City Steward Distinction',
    criteriaText: 'Reach 500 total EcoPoints earned or 5 resolved civic reports.',
    unlocked: totalPointsEarned >= 500 || resolvedReports >= 5,
    currentValue: Math.min(totalPointsEarned, 500),
    targetValue: 500,
    progressLabel:
      resolvedReports >= 5
        ? `${resolvedReports} resolved reports (Unlocked)`
        : `${totalPointsEarned} / 500 EcoPoints earned`,
    serialNumber: `ECOCERT-STAR-${String(user._id).slice(-6).toUpperCase()}`,
    achievementLine: `Recognized for outstanding environmental leadership with ${totalPointsEarned} EcoPoints earned and ${user.treesPlanted || 0} tree planting contribution(s).`
  }
];

// @desc Get citizen rewards overview, coupons, certificates, and points ledger
// @route GET /api/rewards/overview
const getRewardsOverview = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const [totalReports, resolvedReports, transactions] = await Promise.all([
      Report.countDocuments({ clientId: req.user._id }),
      Report.countDocuments({ clientId: req.user._id, status: 'Resolved' }),
      RewardTransaction.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50)
    ]);

    const certificates = buildCertificates({
      totalReports,
      resolvedReports,
      totalPointsEarned: user.totalPointsEarned || 0,
      user
    });

    res.status(200).json({
      success: true,
      summary: {
        rewardPoints: user.rewardPoints || 0,
        totalPointsEarned: user.totalPointsEarned || 0,
        treesPlanted: user.treesPlanted || 0,
        totalReports,
        resolvedReports,
        pointsRules: {
          onSubmit: POINTS_ON_SUBMIT,
          onResolved: POINTS_ON_RESOLVED,
          treeCost: TREE_PLANT_COST
        }
      },
      catalog: COUPON_CATALOG,
      treeProgram: {
        cost: TREE_PLANT_COST,
        speciesOptions: NATIVE_SPECIES,
        wardOptions: BENGALURU_TREE_WARDS
      },
      certificates,
      transactions
    });
  } catch (error) {
    next(error);
  }
};

// @desc Redeem EcoPoints for a digital coupon / voucher
// @route POST /api/rewards/redeem
const redeemCoupon = async (req, res, next) => {
  try {
    const parseResult = redeemCouponSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        message: parseResult.error.errors[0].message
      });
    }

    const { itemId } = parseResult.data;
    const item = COUPON_CATALOG.find((c) => c.id === itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Selected voucher does not exist in catalog.'
      });
    }

    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user._id, rewardPoints: { $gte: item.pointsCost } },
      { $inc: { rewardPoints: -item.pointsCost } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(400).json({
        success: false,
        message: `Insufficient EcoPoints. You need ${item.pointsCost} points to redeem "${item.title}".`
      });
    }

    const couponCode = generateRewardCode('ECO');
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const transaction = await RewardTransaction.create({
      userId: req.user._id,
      type: 'REDEEM_COUPON',
      points: -item.pointsCost,
      title: item.title,
      description: item.description,
      partnerName: item.partnerName,
      locality: item.locality,
      couponCode,
      voucherValue: item.voucherValue,
      category: item.category,
      status: 'Active',
      expiresAt
    });

    await Notification.create({
      userId: req.user._id,
      title: `Voucher Unlocked: ${item.voucherValue}`,
      message: `You redeemed ${item.pointsCost} EcoPoints for "${item.title}" at ${item.partnerName}. Demo code: ${couponCode}.`
    });

    res.status(201).json({
      success: true,
      message: `Voucher redeemed! Code: ${couponCode}`,
      transaction,
      userStats: {
        rewardPoints: updatedUser.rewardPoints,
        totalPointsEarned: updatedUser.totalPointsEarned,
        treesPlanted: updatedUser.treesPlanted
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc Contribute EcoPoints toward planting a tree in the citizen's name
// @route POST /api/rewards/plant-tree
const plantTreeContribution = async (req, res, next) => {
  try {
    const parseResult = plantTreeSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        message: parseResult.error.errors[0].message,
        errors: parseResult.error.errors
      });
    }

    const { species, ward } = parseResult.data;

    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user._id, rewardPoints: { $gte: TREE_PLANT_COST } },
      { $inc: { rewardPoints: -TREE_PLANT_COST, treesPlanted: 1 } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(400).json({
        success: false,
        message: `You need ${TREE_PLANT_COST} EcoPoints to sponsor a native sapling.`
      });
    }

    const pledgeCode = generateRewardCode('TREE-BLR');

    const transaction = await RewardTransaction.create({
      userId: req.user._id,
      type: 'PLANT_TREE',
      points: -TREE_PLANT_COST,
      title: `Planted 1 ${species} Sapling`,
      description: `Sponsored in the name of ${req.user.name} under the Bengaluru Urban Canopy Drive at ${ward}.`,
      partnerName: 'Bengaluru Green Canopy Drive',
      locality: ward,
      couponCode: pledgeCode,
      voucherValue: '1 Native Sapling',
      category: 'Tree Planting',
      status: 'Completed'
    });

    await Notification.create({
      userId: req.user._id,
      title: 'Tree Planting Contribution Recorded',
      message: `Thank you! You helped support 1 ${species} sapling in ${ward} (Pledge ID: ${pledgeCode}).`
    });

    res.status(201).json({
      success: true,
      message: `Thank you! You helped support 1 ${species} planting in ${ward}.`,
      transaction,
      userStats: {
        rewardPoints: updatedUser.rewardPoints,
        totalPointsEarned: updatedUser.totalPointsEarned,
        treesPlanted: updatedUser.treesPlanted
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mark a sample digital coupon as used in the citizen's wallet
// @route PATCH /api/rewards/transactions/:id/use
const markCouponUsed = async (req, res, next) => {
  try {
    const transaction = await RewardTransaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
      type: 'REDEEM_COUPON'
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Voucher record not found.'
      });
    }

    transaction.status = 'Used';
    await transaction.save();

    res.status(200).json({
      success: true,
      message: 'Voucher marked as used.',
      transaction
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  POINTS_ON_SUBMIT,
  POINTS_ON_RESOLVED,
  TREE_PLANT_COST,
  COUPON_CATALOG,
  getRewardsOverview,
  redeemCoupon,
  plantTreeContribution,
  markCouponUsed
};
