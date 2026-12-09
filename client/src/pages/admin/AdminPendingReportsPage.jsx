import React, { useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Eye,
  Check
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import SeverityBadge from '../../components/common/SeverityBadge';
import Modal from '../../components/common/Modal';
import { formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

const AdminPendingReportsPage = () => {
  const [pendingReports, setPendingReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Action Modal
  const [selectedReport, setSelectedReport] = useState(null);
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchPending = async () => {
    setLoading(true);
    try {
      // Fetch reports with status Submitted or Under Review
      const data = await adminService.getReports({
        status: 'Submitted',
        limit: 50
      });
      const dataReview = await adminService.getReports({
        status: 'Under Review',
        limit: 50
      });

      const combined = [
        ...(data?.reports || []),
        ...(dataReview?.reports || [])
      ];
      setPendingReports(combined);
    } catch (err) {
      console.error('Failed to load pending reports', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleQuickApprove = async (report) => {
    try {
      toast.loading(`Approving report ${report.reportId}...`, { id: 'approve-action' });
      await adminService.updateReportStatus(report._id, {
        status: 'Approved',
        adminNotes: 'Verified and approved for work crew dispatch.'
      });
      toast.success(`Report ${report.reportId} approved!`, { id: 'approve-action' });
      fetchPending();
    } catch (err) {
      toast.error('Failed to approve report', { id: 'approve-action' });
    }
  };

  const handleStartReview = async (report) => {
    try {
      await adminService.updateReportStatus(report._id, {
        status: 'Under Review',
        adminNotes: 'Investigation and department verification in progress.'
      });
      toast.success(`Report ${report.reportId} marked as Under Review.`);
      fetchPending();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      toast.error('Please enter a rejection reason.');
      return;
    }

    setIsProcessing(true);
    try {
      await adminService.updateReportStatus(selectedReport._id, {
        status: 'Rejected',
        rejectionReason: rejectionReason.trim(),
        adminNotes: adminNotes.trim()
      });
      toast.success(`Report ${selectedReport.reportId} declined.`);
      setRejectionModalOpen(false);
      setRejectionReason('');
      setAdminNotes('');
      fetchPending();
    } catch (err) {
      toast.error('Failed to decline report');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Pending Review Queue</h2>
          <p className="text-xs text-gray-500 mt-1">
            Issues awaiting municipal verification before field crews are dispatched.
          </p>
        </div>
        <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-xs">
          {pendingReports.length} Awaiting Verification
        </span>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : pendingReports.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
          <h3 className="text-lg font-bold text-gray-900">Queue is Clear!</h3>
          <p className="text-xs text-gray-500 mt-1">There are no unverified pending reports right now.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingReports.map((report) => (
            <div
              key={report._id}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4 flex-1">
                <img
                  src={getImageUrl(report.imageUrl)}
                  alt={report.title}
                  className="w-20 h-20 rounded-xl object-cover border border-gray-200 flex-shrink-0"
                />

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-gray-400">
                      {report.reportId}
                    </span>
                    <SeverityBadge severity={report.severity} />
                    <StatusBadge status={report.status} />
                    <span className="text-[11px] font-bold text-forest-800 bg-emerald-50 px-2 py-0.5 rounded">
                      {report.category}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-gray-900 truncate">{report.title}</h3>

                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                    {report.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-forest-800" />
                      {report.locality}, {report.city}
                    </span>
                    <span>Citizen: {report.clientId?.name || 'Citizen'}</span>
                    <span>Reported: {formatDate(report.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 self-end md:self-center">
                {report.status === 'Submitted' && (
                  <button
                    onClick={() => handleStartReview(report)}
                    className="px-3.5 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl font-bold text-xs transition-colors"
                  >
                    Start Review
                  </button>
                )}

                <button
                  onClick={() => handleQuickApprove(report)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl font-bold text-xs transition-colors shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve Issue
                </button>

                <button
                  onClick={() => {
                    setSelectedReport(report);
                    setRejectionModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl font-bold text-xs transition-colors"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {selectedReport && (
        <Modal
          isOpen={rejectionModalOpen}
          onClose={() => setRejectionModalOpen(false)}
          title={`Decline Report: ${selectedReport.reportId}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs">
            <p className="text-gray-600">
              Please state why this issue cannot be accepted by the municipality. This explanation will be delivered directly to the citizen.
            </p>

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Rejection Reason <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Defect is on private commercial property, outside municipal jurisdiction, or duplicate report..."
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setRejectionModalOpen(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition-colors"
              >
                {isProcessing ? 'Declining...' : 'Confirm Decline'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AdminPendingReportsPage;
