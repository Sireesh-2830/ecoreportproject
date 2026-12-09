const express = require('express');
const router = express.Router();
const {
  getRewardsOverview,
  redeemCoupon,
  plantTreeContribution,
  markCouponUsed
} = require('../controllers/rewardController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/overview', getRewardsOverview);
router.post('/redeem', redeemCoupon);
router.post('/plant-tree', plantTreeContribution);
router.patch('/transactions/:id/use', markCouponUsed);

module.exports = router;
