const { z } = require('zod');
const { CATEGORIES, SEVERITIES, STATUSES } = require('../models/Report');

const createReportSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(150),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.enum(CATEGORIES, {
    errorMap: () => ({ message: 'Please select a valid issue category' })
  }),
  city: z.string().min(2, 'City is required'),
  locality: z.string().min(2, 'Area / Locality is required'),
  address: z.string().optional().default(''),
  latitude: z.union([z.number(), z.string().transform(v => (v ? parseFloat(v) : null))]).optional().nullable(),
  longitude: z.union([z.number(), z.string().transform(v => (v ? parseFloat(v) : null))]).optional().nullable(),
  observedAt: z.string().optional(),
  severity: z.enum(SEVERITIES, {
    errorMap: () => ({ message: 'Severity must be Low, Medium, High, or Critical' })
  }).default('Medium')
});

const updateStatusSchema = z.object({
  status: z.enum(STATUSES, {
    errorMap: () => ({ message: 'Invalid status provided' })
  }),
  adminNotes: z.string().optional().default(''),
  rejectionReason: z.string().optional().default(''),
  severity: z.enum(SEVERITIES).optional()
}).refine(data => {
  if (data.status === 'Rejected' && (!data.rejectionReason || data.rejectionReason.trim().length === 0)) {
    return false;
  }
  return true;
}, {
  message: 'Rejection reason is required when rejecting a report',
  path: ['rejectionReason']
});

module.exports = {
  createReportSchema,
  updateStatusSchema
};
