import api from './api';

export const adminService = {
  async getDashboard() {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  async getReports(params = {}) {
    const res = await api.get('/admin/reports', { params });
    return res.data;
  },

  async updateReportStatus(reportId, data) {
    const res = await api.patch(`/reports/${reportId}/status`, data);
    return res.data;
  },

  async getClients(params = {}) {
    const res = await api.get('/admin/clients', { params });
    return res.data;
  },

  async toggleClientStatus(clientId, isActive) {
    const res = await api.patch(`/admin/clients/${clientId}`, { isActive });
    return res.data;
  },

  async getAnalytics() {
    const res = await api.get('/admin/analytics');
    return res.data;
  },

  async downloadCSV() {
    const res = await api.get('/admin/export/csv', { responseType: 'blob' });
    const blob = new Blob([res.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecoreport_export_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
};
