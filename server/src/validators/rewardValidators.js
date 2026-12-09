const { z } = require('zod');

const redeemCouponSchema = z.object({
  itemId: z.string().trim().min(1, 'Please select a voucher to redeem.')
});

const plantTreeSchema = z.object({
  species: z.enum(['Honge (Pongamia)', 'Neem', 'Rain Tree', 'Peepal'], {
    errorMap: () => ({ message: 'Please choose a valid native tree species.' })
  }),
  ward: z.string().trim().min(2, 'Please select a Bengaluru ward or park zone.').max(100)
});

module.exports = {
  redeemCouponSchema,
  plantTreeSchema
};
