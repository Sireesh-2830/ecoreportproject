import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Grid,
  Map as MapIcon,
  ChevronLeft,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import StatusBadge from '../../components/common/StatusBadge';
import SeverityBadge from '../../components/common/SeverityBadge';
import EmptyState from '../../components/common/EmptyState';
import { ReportCardSkeleton } from '../../components/common/LoadingSkeleton';
import ReportViewMap from '../../components/map/ReportViewMap';
import { CATEGORIES, formatDate, getImageUrl } from '../../utils/formatters';

const ExploreReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Filters & search state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [severity, setSeverity] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'

  const fetchReports = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await reportService.getReports({
        search: search.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        status: status !== 'All' ? status : undefined,
        severity: severity !== 'All' ? severity : undefined,
        sortBy,
        page,
        limit: 9
      });
      if (data && data.success) {
        setReports(data.reports || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load reports', err);
      setFetchError(err.message || 'Failed to load reports. Please check your connection.');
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

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All');
    setStatus('All');
    setSeverity('All');
    setSortBy('newest');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-forest-800 bg-emerald-100/70 px-3 py-1 rounded-full">
            Civic Transparency
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mt-2">
            Explore Reported City Issues
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Browse, monitor, and verify issues submitted by citizens across your municipality.
          </p>
        </div>

        {/* View Mode Toggle Buttons */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl self-start md:self-auto">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'grid'
                ? 'bg-white text-forest-800 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            Grid View
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'map'
                ? 'bg-white text-forest-800 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Map View
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by issue title, locality, or Report ID (e.g., ECO-2026)..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-transparent transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-forest-800 hover:bg-forest-900 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors"
          >
            Search
          </button>
        </form>

        {/* Filter controls row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
          <div className="flex items-center gap-1.5 text-gray-500 font-semibold">
            <Filter className="w-3.5 h-3.5 text-forest-800" />
            Filters:
          </div>

          {/* Category Dropdown */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-forest-800"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-forest-800"
          >
            <option value="All">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Severity Dropdown */}
          <select
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-forest-800"
          >
            <option value="All">All Severities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          {/* Sort By Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-forest-800 ml-auto"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
          </select>

          {(category !== 'All' || status !== 'All' || severity !== 'All' || search) && (
            <button
              onClick={handleClearFilters}
              className="text-xs text-rose-600 hover:text-rose-700 font-semibold underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Map View Mode */}
      {viewMode === 'map' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
              <MapIcon className="w-4 h-4 text-forest-800" />
              Geographic Distribution of Reported Issues ({reports.length} on current page)
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Click any pin on the map to inspect photograph, status, and issue summary.
            </p>
            <ReportViewMap reports={reports} height="520px" />
          </div>
        </div>
      )}

      {/* Grid View Mode */}
      {viewMode === 'grid' && (
        <>
          {fetchError ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-800">{fetchError}</p>
              <button
                type="button"
                onClick={fetchReports}
                className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-xl transition-colors"
              >
                Retry Connection
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ReportCardSkeleton key={i} />
              ))}
            </div>
          ) : reports.length === 0 ? (
            <EmptyState
              title="No issue reports found"
              description="No reports match your selected search terms or filters. Try adjusting your parameters."
              actionText="Clear Filters"
              onAction={handleClearFilters}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reports.map((report) => (
                <div
                  key={report._id || report.reportId}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col group"
                >
                  <div className="relative h-48 bg-gray-100 overflow-hidden">
                    <img
                      src={getImageUrl(report.imageUrl)}
                      alt={report.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/90 backdrop-blur-sm text-forest-800 shadow-sm">
                        {report.category}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <SeverityBadge severity={report.severity} />
                      <StatusBadge status={report.status} />
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-2 font-mono">
                        <span>{report.reportId}</span>
                        <span>{formatDate(report.createdAt)}</span>
                      </div>

                      <h3 className="text-base font-bold text-gray-900 line-clamp-1 group-hover:text-forest-800 transition-colors">
                        {report.title}
                      </h3>

                      <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                        {report.description}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-xs text-gray-600 font-medium truncate max-w-[170px]">
                        <MapPin className="w-3.5 h-3.5 text-forest-800 flex-shrink-0" />
                        {report.locality || report.city}
                      </span>

                      <Link
                        to={`/reports/${report.reportId || report._id}`}
                        className="text-xs font-bold text-forest-800 hover:text-forest-900 flex items-center gap-1 hover:underline flex-shrink-0"
                      >
                        View Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pt-6 flex items-center justify-between border-t border-gray-200">
              <p className="text-xs text-gray-500">
                Showing page <strong className="text-gray-900">{page}</strong> of{' '}
                <strong className="text-gray-900">{totalPages}</strong> ({total} total reports)
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ExploreReportsPage;
