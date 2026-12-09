import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Bell,
  ArrowRight,
  MapPin,
  TrendingUp,
  Award,
  Ticket,
  TreePine
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { reportService } from '../../services/reportService';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../hooks/useAuth';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, getImageUrl } from '../../utils/formatters';

const COLORS = ['#2563eb', '#f59e0b', '#7c3aed', '#4f46e5', '#059669', '#e11d48'];

const ClientOverviewPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState({
    stats: {
      totalReports: 0,
      pendingReports: 0,
      inProgressReports: 0,
      resolvedReports: 0,
      rejectedReports: 0
    },
    reports: []
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const [repRes, notifRes] = await Promise.all([
          reportService.getMyReports({ limit: 5 }),
          notificationService.getNotifications()
        ]);

        if (repRes && repRes.success) {
          setData({
            stats: repRes.stats || {
              totalReports: repRes.total || 0,
              pendingReports: 0,
              inProgressReports: 0,
              resolvedReports: 0
            },
            reports: repRes.reports || []
          });
        }

        if (notifRes && notifRes.success) {
          setNotifications(notifRes.notifications || []);
        }
      } catch (err) {
        console.error('Failed to load client overview', err);
      } finally {
        setLoading(false);
      }
    };

    loadOverview();
  }, []);

  const { stats, reports } = data;

  const chartData = [
    { name: 'Pending Review', value: stats.pendingReports || 0, color: '#f59e0b' },
    { name: 'In Progress', value: stats.inProgressReports || 0, color: '#4f46e5' },
    { name: 'Resolved', value: stats.resolvedReports || 0, color: '#059669' },
    { name: 'Rejected', value: stats.rejectedReports || 0, color: '#e11d48' }
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="bg-forest-800 rounded-2xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {user?.name || 'Citizen'}
          </h2>
          <p className="text-emerald-100 text-sm max-w-xl leading-relaxed">
            Track your submitted civic issues, receive municipal status updates, and view BBMP ward progress in{' '}
            <strong className="text-white">{user?.city || 'Bengaluru'}</strong>.
          </p>
        </div>

        <Link
          to="/client/submit"
          className="relative z-10 px-5 py-3 bg-white hover:bg-emerald-50 text-forest-800 font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 whitespace-nowrap self-start md:self-auto"
        >
          <PlusCircle className="w-5 h-5 text-forest-800" />
          Report an Issue
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Submitted"
          value={stats.totalReports}
          icon={FileText}
          color="forest"
          changeText="Lifetime citizen contributions"
        />
        <StatCard
          title="Pending Review"
          value={stats.pendingReports}
          icon={Clock}
          color="amber"
          changeText="Awaiting municipal verification"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgressReports}
          icon={TrendingUp}
          color="blue"
          changeText="Assigned to city work crews"
        />
        <StatCard
          title="Resolved"
          value={stats.resolvedReports}
          icon={CheckCircle2}
          color="emerald"
          changeText="Work completed & verified"
        />
      </div>

      {/* EcoPoints & Citizen Rewards Callout */}
      <div className="bg-white rounded-2xl border border-forest-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-forest-50 border border-forest-200 text-forest-800 flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-base font-bold text-gray-900">
                {user?.rewardPoints ?? 0} EcoPoints Available
              </h3>
              <span className="text-xs font-semibold text-forest-800">
                | You helped support {user?.treesPlanted ?? 0} tree planting
                {(user?.treesPlanted ?? 0) === 1 ? '' : 's'}
              </span>
            </div>
            <p className="text-xs text-gray-600">
              Earn +50 points per report and +100 when resolved. Redeem for local cafe & hotel coupons, plant native trees, or download Eco Citizen certificates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <Link
            to="/client/rewards"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold transition-colors whitespace-nowrap"
          >
            <Ticket className="w-4 h-4" />
            <span>Coupons, Trees & Certificates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Grid: Status Chart & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Status Distribution Chart */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Reports Status Overview</h3>
            <p className="text-xs text-gray-500">Distribution of your reports by resolution phase</p>
          </div>

          <div className="h-64 my-4 flex items-center justify-center">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value} Reports`, name]}
                    contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-gray-400 p-4">
                No reports submitted yet. Your status overview will appear here.
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Active Municipality: <strong>{user?.city || 'Bengaluru'}</strong></span>
            <Link to="/client/my-reports" className="text-forest-800 font-bold hover:underline">
              View All
            </Link>
          </div>
        </div>

        {/* Administrator Notifications */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">Municipal Alerts & Updates</h3>
              <p className="text-xs text-gray-500">Live notices from municipal administrators</p>
            </div>
            <Link
              to="/client/notifications"
              className="text-xs font-bold text-forest-800 hover:underline flex items-center gap-1"
            >
              See All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-72">
            {notifications.length > 0 ? (
              notifications.slice(0, 4).map((n) => (
                <div
                  key={n._id}
                  className={`p-3.5 rounded-xl border text-xs transition-colors ${
                    n.isRead
                      ? 'bg-gray-50 border-gray-100 text-gray-600'
                      : 'bg-emerald-50/60 border-emerald-200 text-forest-900 font-medium'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-forest-800 flex-shrink-0" />
                      {n.title}
                    </span>
                    <span className="text-[11px] text-gray-400 font-normal">
                      {formatDate(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-gray-600 leading-relaxed pl-5">{n.message}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-xs text-gray-400">
                You have no notifications yet.
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <Link
              to="/client/notifications"
              className="text-xs font-bold text-forest-800 hover:underline"
            >
              Open Full Notifications Inbox →
            </Link>
          </div>
        </div>
      </div>

      {/* Recently Submitted Reports Table / Cards */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Recently Submitted Reports</h3>
            <p className="text-xs text-gray-500">Your latest issues reported to the city</p>
          </div>
          <Link
            to="/client/my-reports"
            className="text-xs font-bold text-forest-800 hover:underline flex items-center gap-1"
          >
            Manage All Reports <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {reports.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl space-y-3">
            <p className="text-sm text-gray-500 font-medium">You haven't reported any issues yet.</p>
            <Link
              to="/client/submit"
              className="inline-flex items-center gap-2 px-4 py-2 bg-forest-800 text-white text-xs font-bold rounded-lg shadow-xs hover:bg-forest-900 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Report Your First Issue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {reports.map((report) => (
              <div
                key={report._id || report.reportId}
                className="rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="relative h-36 bg-gray-100">
                  <img
                    src={getImageUrl(report.imageUrl)}
                    alt={report.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 right-2.5">
                    <StatusBadge status={report.status} />
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-gray-400">
                      {report.reportId}
                    </span>
                    <h4 className="text-sm font-bold text-gray-900 line-clamp-1 mt-0.5">
                      {report.title}
                    </h4>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                      {report.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-gray-500 truncate max-w-[150px]">
                      <MapPin className="w-3.5 h-3.5 text-forest-800 flex-shrink-0" />
                      {report.locality}
                    </span>
                    <Link
                      to={`/reports/${report.reportId || report._id}`}
                      className="font-bold text-forest-800 hover:underline"
                    >
                      Track →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientOverviewPage;
