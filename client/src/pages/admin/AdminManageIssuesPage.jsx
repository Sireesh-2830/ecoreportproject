import React, { useEffect, useState } from 'react';
import {
  ListFilter,
  CheckCircle2,
  Clock,
  ArrowRight,
  MapPin,
  Play,
  RotateCcw,
  Check
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import SeverityBadge from '../../components/common/SeverityBadge';
import { formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

const AdminManageIssuesPage = () => {
  const [activeReports, setActiveReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPhase, setFilterPhase] = useState('All');

  const fetchActive = async () => {
    setLoading(true);
    try {
      const data = await adminService.getReports({ limit: 50 });
      if (data && data.success) {
        // Active issues: Approved or In Progress
        const active = (data.reports || []).filter(r =>
          ['Approved', 'In Progress'].includes(r.status)
        );
        setActiveReports(active);
      }
    } catch (err) {
      console.error('Failed to load active issues', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActive();
  }, []);

  const handleSetStatus = async (reportId, newStatus, defaultNote) => {
    try {
      toast.loading(`Updating status to ${newStatus}...`, { id: 'status-act' });
      await adminService.updateReportStatus(reportId, {
        status: newStatus,
        adminNotes: defaultNote
      });
      toast.success(`Status updated to ${newStatus}!`, { id: 'status-act' });
      fetchActive();
    } catch (err) {
      toast.error('Failed to update issue status', { id: 'status-act' });
    }
  };

  const filtered = filterPhase === 'All'
    ? activeReports
    : activeReports.filter(r => r.status === filterPhase);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Active Issue Operations</h2>
          <p className="text-xs text-gray-500 mt-1">
            Track fieldwork execution, dispatch squads, and mark completed restorations.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setFilterPhase('All')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filterPhase === 'All' ? 'bg-white text-forest-800 shadow-xs' : 'text-gray-600'
            }`}
          >
            All Active ({activeReports.length})
          </button>
          <button
            onClick={() => setFilterPhase('Approved')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filterPhase === 'Approved' ? 'bg-white text-forest-800 shadow-xs' : 'text-gray-600'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilterPhase('In Progress')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filterPhase === 'In Progress' ? 'bg-white text-forest-800 shadow-xs' : 'text-gray-600'
            }`}
          >
            In Progress
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
          <h3 className="text-lg font-bold text-gray-900">No active work orders right now</h3>
          <p className="text-xs text-gray-500 mt-1">Check the Pending Review tab to approve incoming submissions.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((report) => (
            <div
              key={report._id}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-gray-400">
                    {report.reportId}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <SeverityBadge severity={report.severity} />
                    <StatusBadge status={report.status} />
                  </div>
                </div>

                <div className="flex gap-3">
                  <img
                    src={getImageUrl(report.imageUrl)}
                    alt={report.title}
                    className="w-16 h-16 rounded-xl object-cover border border-gray-200 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 truncate">{report.title}</h4>
                    <p className="text-xs text-forest-800 font-semibold">{report.category}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-forest-800" />
                      {report.locality}, {report.city}
                    </p>
                  </div>
                </div>

                {report.adminNotes && (
                  <p className="text-xs text-gray-600 italic bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                    "{report.adminNotes}"
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-gray-400">
                  Filed: {formatDate(report.createdAt)}
                </span>

                <div className="flex items-center gap-2">
                  {report.status === 'Approved' && (
                    <button
                      onClick={() =>
                        handleSetStatus(
                          report._id,
                          'In Progress',
                          'Maintenance crew dispatched and actively working on site.'
                        )
                      }
                      className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                    >
                      <Play className="w-3.5 h-3.5" /> Start Work
                    </button>
                  )}

                  <button
                    onClick={() =>
                      handleSetStatus(
                        report._id,
                        'Resolved',
                        'Issue verified completely resolved by municipal supervisor.'
                      )
                    }
                    className="flex items-center gap-1 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5" /> Mark Resolved
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminManageIssuesPage;
