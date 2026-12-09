import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpDown,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Edit,
  Download
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import SeverityBadge from '../../components/common/SeverityBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ReportViewMap from '../../components/map/ReportViewMap';
import { CATEGORIES, STATUSES, formatDate, formatDateTime, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

const AdminAllReportsPage = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [search, setSearch] = useState(queryParams.get('search') || '');
  const [category, setCategory] = useState(queryParams.get('category') || 'All');
  const [status, setStatus] = useState(queryParams.get('status') || 'All');
  const [severity, setSeverity] = useState(queryParams.get('severity') || 'All');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  // Modal states
  const [selectedReport, setSelectedReport] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);

  // Status Update / Action Modal
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('Approved');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [updatedSeverity, setUpdatedSeverity] = useState('Medium');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await adminService.getReports({
        search: search.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        status: status !== 'All' ? status : undefined,
        severity: severity !== 'All' ? severity : undefined,
        sortBy,
        page,
        limit: 10
      });
      if (data && data.success) {
        setReports(data.reports || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load admin reports', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [category, status, severity, sortBy, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchReports();
  };

  const openActionModal = (report, defaultStatus = 'Approved') => {
    setSelectedReport(report);
    setTargetStatus(defaultStatus);
    setAdminNotes(report.adminNotes || '');
    setRejectionReason(report.rejectionReason || '');
    setUpdatedSeverity(report.severity || 'Medium');
    setActionModalOpen(true);
  };

  const handleSaveStatusChange = async (e) => {
    e.preventDefault();
    if (targetStatus === 'Rejected' && (!rejectionReason || rejectionReason.trim().length === 0)) {
      toast.error('Please specify a rejection reason for declining the report.');
      return;
    }

    setIsUpdating(true);
    try {
      await adminService.updateReportStatus(selectedReport._id, {
        status: targetStatus,
        adminNotes: adminNotes.trim(),
        rejectionReason: targetStatus === 'Rejected' ? rejectionReason.trim() : '',
        severity: updatedSeverity
      });

      toast.success(`Report ${selectedReport.reportId} status updated to ${targetStatus}!`);
      setActionModalOpen(false);
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update report status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      toast.loading('Generating CSV report export...', { id: 'csv-export' });
      await adminService.downloadCSV();
      toast.success('CSV downloaded successfully!', { id: 'csv-export' });
    } catch (err) {
      toast.error('Failed to export CSV', { id: 'csv-export' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Export button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Municipal Issue Registry</h2>
          <p className="text-xs text-gray-500 mt-1">
            Review, verify, adjust severity, assign crew workflows, and update resolution statuses.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 shadow-xs transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-forest-800" />
          Export All as CSV
        </button>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports by ID (ECO-2026), title, citizen name, locality, or keyword..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-forest-800 text-white text-xs font-bold rounded-xl hover:bg-forest-900 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="flex items-center gap-1 font-semibold text-gray-500">
            <Filter className="w-3.5 h-3.5 text-forest-800" /> Filters:
          </span>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 font-medium"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 font-medium"
          >
            <option value="All">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 font-medium"
          >
            <option value="All">All Severities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 font-medium ml-auto"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="severity">Highest Severity</option>
          </select>
        </div>
      </div>

      {/* Main Reports Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-gray-50/80 border-b border-gray-200 text-gray-500 uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Report ID</th>
                <th className="py-3.5 px-3">Photo</th>
                <th className="py-3.5 px-4">Issue Title & Category</th>
                <th className="py-3.5 px-4">Citizen</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-3">Severity</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-4">Submitted</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="py-4 px-4">
                      <div className="h-4 bg-gray-100 rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400 font-medium">
                    No reports found matching your criteria.
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report._id} className="hover:bg-gray-50/70 transition-colors">
                    {/* Report ID */}
                    <td className="py-3 px-4 font-mono font-bold text-gray-700 whitespace-nowrap">
                      {report.reportId}
                    </td>

                    {/* Photograph Thumbnail */}
                    <td className="py-3 px-3">
                      <img
                        src={getImageUrl(report.imageUrl)}
                        alt={report.title}
                        onClick={() => {
                          setSelectedReport(report);
                          setDetailModalOpen(true);
                        }}
                        className="w-11 h-11 rounded-lg object-cover cursor-pointer hover:opacity-80 transition-opacity border border-gray-200 shadow-2xs"
                      />
                    </td>

                    {/* Title & Category */}
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-bold text-gray-900 truncate" title={report.title}>
                        {report.title}
                      </p>
                      <span className="text-[11px] font-semibold text-forest-800">
                        {report.category}
                      </span>
                    </td>

                    {/* Citizen Name */}
                    <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                      <p className="font-bold text-gray-900">{report.clientId?.name || 'Citizen'}</p>
                      <p className="text-[10px] text-gray-400">{report.clientId?.email || ''}</p>
                    </td>

                    {/* City & Locality */}
                    <td className="py-3 px-4 text-gray-600">
                      <p className="font-medium text-gray-900 truncate max-w-[140px]">
                        {report.locality}
                      </p>
                      <p className="text-[10px] text-gray-400">{report.city}</p>
                    </td>

                    {/* Severity */}
                    <td className="py-3 px-3">
                      <SeverityBadge severity={report.severity} />
                    </td>

                    {/* Current Status */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusBadge status={report.status} />
                    </td>

                    {/* Date Submitted */}
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">
                      {formatDate(report.createdAt)}
                    </td>

                    {/* Action buttons */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedReport(report);
                            setDetailModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-forest-800 hover:bg-emerald-50 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {report.latitude && report.longitude && (
                          <button
                            onClick={() => {
                              setSelectedReport(report);
                              setMapModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                            title="Open Location on Map"
                          >
                            <MapPin className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          onClick={() => openActionModal(report, report.status)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-black text-white font-bold text-[11px] transition-colors"
                        >
                          Manage
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>
              Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} total reports)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Action / Status Management Modal */}
      {selectedReport && (
        <Modal
          isOpen={actionModalOpen}
          onClose={() => setActionModalOpen(false)}
          title={`Manage Issue: ${selectedReport.reportId}`}
          maxWidth="max-w-xl"
        >
          <form onSubmit={handleSaveStatusChange} className="space-y-4 text-xs">
            <div>
              <p className="text-sm font-bold text-gray-900">{selectedReport.title}</p>
              <p className="text-gray-500 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-forest-800 inline-shrink-0" />
                <span>{selectedReport.locality}, {selectedReport.city} • Reported by {selectedReport.clientId?.name}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Change Status To
                </label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-forest-800 bg-white"
                >
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected (Decline)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Update Severity
                </label>
                <select
                  value={updatedSeverity}
                  onChange={(e) => setUpdatedSeverity(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-forest-800 bg-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            {targetStatus === 'Rejected' && (
              <div>
                <label className="block font-bold text-rose-700 uppercase tracking-wider mb-1">
                  Rejection Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why this report cannot be accepted (e.g. outside city limits, duplicates another report, private residential property)..."
                  className="w-full p-2.5 rounded-xl border border-rose-300 bg-rose-50/40 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>
            )}

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Administrative Notes & Dispatch Comments
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add work order reference, sanitation crew dispatched, expected completion date, or contractor remarks..."
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActionModalOpen(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white font-bold rounded-xl shadow-xs disabled:opacity-60"
              >
                {isUpdating ? 'Saving Changes...' : 'Save & Notify Citizen'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Details Modal */}
      {selectedReport && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Report Details - ${selectedReport.reportId}`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-4 text-xs">
            <div className="rounded-xl overflow-hidden max-h-72 border border-gray-200 bg-black flex items-center justify-center">
              <img
                src={getImageUrl(selectedReport.imageUrl)}
                alt={selectedReport.title}
                className="max-h-72 object-contain"
              />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <SeverityBadge severity={selectedReport.severity} />
                <StatusBadge status={selectedReport.status} />
                <span className="font-semibold text-forest-800 bg-emerald-50 px-2 py-0.5 rounded">
                  {selectedReport.category}
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-900">{selectedReport.title}</h3>
              <p className="text-gray-600 mt-2 whitespace-pre-line bg-gray-50 p-3 rounded-xl border border-gray-100">
                {selectedReport.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
              <div>
                <p className="font-bold text-gray-900">Citizen Details:</p>
                <p className="text-gray-600">{selectedReport.clientId?.name || 'Citizen'}</p>
                <p className="text-gray-400">{selectedReport.clientId?.email || ''}</p>
                {selectedReport.clientId?.phone && (
                  <p className="text-gray-400">{selectedReport.clientId.phone}</p>
                )}
              </div>
              <div>
                <p className="font-bold text-gray-900">Location:</p>
                <p className="text-gray-600">{selectedReport.locality}, {selectedReport.city}</p>
                {selectedReport.address && <p className="text-gray-400">{selectedReport.address}</p>}
                {selectedReport.latitude && (
                  <p className="font-mono text-gray-400">
                    GPS: {selectedReport.latitude}, {selectedReport.longitude}
                  </p>
                )}
              </div>
            </div>

            {selectedReport.adminNotes && (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-forest-900">
                <p className="font-bold">Administrative Remarks:</p>
                <p className="mt-1">{selectedReport.adminNotes}</p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Map Pinpoint Modal */}
      {selectedReport && selectedReport.latitude && (
        <Modal
          isOpen={mapModalOpen}
          onClose={() => setMapModalOpen(false)}
          title={`Pinpoint Location: ${selectedReport.title}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-3">
            <ReportViewMap singleReport={selectedReport} height="360px" />
            <p className="text-xs text-gray-500 font-mono text-center">
              Coordinates: {selectedReport.latitude}, {selectedReport.longitude} ({selectedReport.locality})
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminAllReportsPage;
