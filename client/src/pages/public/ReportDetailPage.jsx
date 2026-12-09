import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Clock,
  ArrowLeft,
  Shield,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Share2,
  ExternalLink,
  Tag
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import StatusBadge from '../../components/common/StatusBadge';
import SeverityBadge from '../../components/common/SeverityBadge';
import ReportViewMap from '../../components/map/ReportViewMap';
import { formatDate, formatDateTime, STATUS_CONFIG, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

const ReportDetailPage = () => {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const data = await reportService.getReportById(id);
        if (data && data.success) {
          setReport(data.report);
        } else {
          setError('Report not found');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load report');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: report?.title,
        text: `Check out this civic issue report on Eco Report: ${report?.title}`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Report link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-emerald-200 border-t-forest-800 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 font-medium">Loading report details...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Report Not Found</h2>
        <p className="text-gray-500">The requested report ID could not be found or has been removed.</p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest-800 text-white rounded-xl font-bold shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  // Visual Timeline Steps
  const timelineSteps = ['Submitted', 'Under Review', 'Approved', 'In Progress', 'Resolved'];
  const currentStatusIndex = timelineSteps.indexOf(report.status);
  const isRejected = report.status === 'Rejected';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-forest-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all reports
        </Link>

        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors shadow-xs"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share Issue
        </button>
      </div>

      {/* Main Report Card */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header Information */}
        <div className="p-6 sm:p-8 border-b border-gray-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-md">
              {report.reportId}
            </span>
            <div className="flex items-center gap-2">
              <SeverityBadge severity={report.severity} />
              <StatusBadge status={report.status} />
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {report.title}
          </h1>

          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-gray-500">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
              <Tag className="w-3.5 h-3.5 text-forest-800" />
              {report.category}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-forest-800" />
              {report.locality}, {report.city}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              Reported on {formatDate(report.createdAt)}
            </span>
            {report.observedAt && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                Observed: {formatDate(report.observedAt)}
              </span>
            )}
          </div>
        </div>

        {/* Photograph & Description Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 shadow-xs max-h-[420px]">
              <img
                src={getImageUrl(report.imageUrl)}
                alt={report.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Detailed Description
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-100">
                {report.description}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Location Details
              </h3>
              <div className="text-xs space-y-1.5 text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p>
                  <strong className="text-gray-900">City:</strong> {report.city}
                </p>
                <p>
                  <strong className="text-gray-900">Locality/Area:</strong> {report.locality}
                </p>
                {report.address && (
                  <p>
                    <strong className="text-gray-900">Full Address:</strong> {report.address}
                  </p>
                )}
                {report.latitude && report.longitude && (
                  <p className="font-mono text-[11px] text-gray-500 pt-1">
                    GPS Coordinates: {report.latitude}, {report.longitude}
                  </p>
                )}
              </div>
            </div>

            {report.rejectionReason && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
                <div className="flex items-center gap-2 font-bold text-sm mb-1">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  Rejection Notice
                </div>
                <p className="text-xs leading-relaxed">{report.rejectionReason}</p>
              </div>
            )}
          </div>
        </div>

        {/* Map Location Section */}
        {report.latitude && report.longitude && (
          <div className="p-6 sm:p-8 border-t border-gray-100 space-y-3">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-forest-800" />
              Geographic Pinpoint on OpenStreetMap
            </h3>
            <ReportViewMap singleReport={report} height="280px" />
          </div>
        )}

        {/* Visual Progress Timeline */}
        <div className="p-6 sm:p-8 border-t border-gray-100 bg-gray-50/50 space-y-6">
          <div>
            <h3 className="text-base font-bold text-gray-900">Resolution Progress Timeline</h3>
            <p className="text-xs text-gray-500">Live operational lifecycle of this report.</p>
          </div>

          {isRejected ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3">
              <XCircle className="w-6 h-6 text-rose-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-rose-900">Report Was Declined</p>
                <p className="text-xs text-rose-700">{report.rejectionReason}</p>
              </div>
            </div>
          ) : (
            <div className="relative">
              {/* Desktop Stepper */}
              <div className="grid grid-cols-5 gap-2 relative">
                {timelineSteps.map((step, idx) => {
                  const isCompleted = currentStatusIndex >= idx;
                  const isCurrent = currentStatusIndex === idx;

                  return (
                    <div key={step} className="flex flex-col items-center text-center space-y-2">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors z-10 ${
                          isCompleted
                            ? 'bg-forest-800 text-white shadow-sm ring-4 ring-emerald-100'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                      </div>
                      <span
                        className={`text-xs font-semibold ${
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

          {/* Status Change Log / History */}
          {report.statusHistory && report.statusHistory.length > 0 && (
            <div className="pt-6 border-t border-gray-200 space-y-3">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Official Municipal Action Log
              </h4>
              <div className="space-y-3">
                {report.statusHistory.map((historyItem, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-white rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={historyItem.status} />
                        <span className="font-bold text-gray-900">
                          {historyItem.changedByName || 'Municipal Official'}
                        </span>
                      </div>
                      {historyItem.notes && (
                        <p className="text-gray-600 leading-normal">{historyItem.notes}</p>
                      )}
                    </div>
                    <span className="text-gray-400 font-medium whitespace-nowrap self-start sm:self-auto">
                      {formatDateTime(historyItem.changedAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportDetailPage;
