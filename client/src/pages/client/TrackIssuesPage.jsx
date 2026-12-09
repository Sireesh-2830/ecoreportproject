import React, { useEffect, useState } from 'react';
import {
  Activity,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  MapPin,
  ArrowRight,
  Shield,
  MessageSquare
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import StatusBadge from '../../components/common/StatusBadge';
import SeverityBadge from '../../components/common/SeverityBadge';
import { formatDate, formatDateTime, getImageUrl } from '../../utils/formatters';

const TrackIssuesPage = () => {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchUserReports = async () => {
      try {
        const data = await reportService.getMyReports({ limit: 50 });
        if (data && data.success) {
          setReports(data.reports || []);
          if (data.reports?.length > 0) {
            setSelectedReport(data.reports[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load reports for tracking', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserReports();
  }, []);

  const timelineSteps = ['Submitted', 'Under Review', 'Approved', 'In Progress', 'Resolved'];

  const filteredReports = reports.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.reportId.toLowerCase().includes(search.toLowerCase())
  );

  const currentStatusIndex = selectedReport
    ? timelineSteps.indexOf(selectedReport.status)
    : -1;

  const isRejected = selectedReport?.status === 'Rejected';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Track Issue Lifecycles</h2>
        <p className="text-xs text-gray-500 mt-1">
          Follow real-time municipal reviews, crew dispatches, and resolution timelines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Issue Selector List */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200 p-4 shadow-xs space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or ID..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[600px] pr-1">
            {filteredReports.map((report) => (
              <button
                key={report._id || report.reportId}
                onClick={() => setSelectedReport(report)}
                className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                  selectedReport?._id === report._id
                    ? 'border-forest-800 bg-emerald-50/50 shadow-xs'
                    : 'border-gray-100 hover:border-gray-200 bg-white'
                }`}
              >
                <img
                  src={getImageUrl(report.imageUrl)}
                  alt={report.title}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono">
                    <span>{report.reportId}</span>
                    <StatusBadge status={report.status} />
                  </div>
                  <h4 className="text-xs font-bold text-gray-900 truncate mt-1">
                    {report.title}
                  </h4>
                  <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-forest-800" /> {report.locality}
                  </p>
                </div>
              </button>
            ))}

            {filteredReports.length === 0 && (
              <p className="text-xs text-center text-gray-400 py-8">No issues found.</p>
            )}
          </div>
        </div>

        {/* Right: Detailed Tracker Display */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs space-y-6">
          {selectedReport ? (
            <>
              {/* Report Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-gray-100">
                <div>
                  <span className="font-mono text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md">
                    {selectedReport.reportId}
                  </span>
                  <h3 className="text-xl font-extrabold text-gray-900 mt-2">
                    {selectedReport.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-forest-800" />
                      {selectedReport.locality}, {selectedReport.city}
                    </span>
                    <span>• Reported on {formatDate(selectedReport.createdAt)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <SeverityBadge severity={selectedReport.severity} />
                  <StatusBadge status={selectedReport.status} />
                </div>
              </div>

              {/* Visual Progress Stepper */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Operational Progress Stepper
                </h4>

                {isRejected ? (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-sm font-bold text-rose-900">Report Declined by Administrator</h5>
                      <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                        Reason: {selectedReport.rejectionReason}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-200">
                    <div className="grid grid-cols-5 gap-2 relative">
                      {timelineSteps.map((step, idx) => {
                        const isCompleted = currentStatusIndex >= idx;
                        const isCurrent = currentStatusIndex === idx;

                        return (
                          <div key={step} className="flex flex-col items-center text-center space-y-2">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                                isCompleted
                                  ? 'bg-forest-800 text-white shadow-sm ring-4 ring-emerald-100'
                                  : 'bg-gray-200 text-gray-500'
                              }`}
                            >
                              {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                            </div>
                            <span
                              className={`text-[11px] font-semibold leading-tight ${
                                isCurrent
                                  ? 'text-forest-800 font-bold'
                                  : isCompleted
                                  ? 'text-gray-800'
                                  : 'text-gray-400'
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Administrative Notes Box */}
              {selectedReport.adminNotes && (
                <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-forest-800">
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    Latest Supervisor Notes
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed pl-5">
                    {selectedReport.adminNotes}
                  </p>
                </div>
              )}

              {/* Status Change Log with Timestamps */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Timeline History & Official Comments
                </h4>

                <div className="space-y-3">
                  {selectedReport.statusHistory?.map((h, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-gray-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <StatusBadge status={h.status} />
                          <span className="font-bold text-gray-900">
                            {h.changedByName || 'City Authority'}
                          </span>
                        </div>
                        {h.notes && (
                          <p className="text-gray-600 leading-normal">{h.notes}</p>
                        )}
                        {h.rejectionReason && (
                          <p className="text-rose-600 leading-normal font-medium">
                            Declined: {h.rejectionReason}
                          </p>
                        )}
                      </div>
                      <span className="text-gray-400 font-mono text-[11px] self-start sm:self-auto">
                        {formatDateTime(h.changedAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-16 text-gray-400 text-xs">
              Select a report from the left panel to inspect its lifecycle.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackIssuesPage;
