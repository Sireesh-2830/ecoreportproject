import api from './api';

export const reportService = {
  async getPublicStats() {
    const res = await api.get('/reports/public/stats');
    return res.data;
  },

  async getReports(params = {}) {
    const res = await api.get('/reports', { params });
    return res.data;
  },

  async getReportById(id) {
    const res = await api.get(`/reports/${id}`);
    return res.data;
  },

  async getMyReports(params = {}) {
    const res = await api.get('/reports/my-reports', { params });
    return res.data;
  },

  async createReport(formData) {
    const res = await api.post('/reports', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data;
  },

  async updateReport(id, data) {
    const res = await api.patch(`/reports/${id}`, data);
    return res.data;
  },

  async deleteReport(id) {
    const res = await api.delete(`/reports/${id}`);
    return res.data;
  }
};
