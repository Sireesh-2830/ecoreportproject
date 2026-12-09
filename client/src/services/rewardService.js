import api from './api';

export const rewardService = {
  async getOverview() {
    const res = await api.get('/rewards/overview');
    return res.data;
  },

  async redeemCoupon(itemId) {
    const res = await api.post('/rewards/redeem', { itemId });
    return res.data;
  },

  async plantTree(payload) {
    const res = await api.post('/rewards/plant-tree', payload);
    return res.data;
  },

  async markCouponUsed(transactionId) {
    const res = await api.patch(`/rewards/transactions/${transactionId}/use`);
    return res.data;
  }
};
