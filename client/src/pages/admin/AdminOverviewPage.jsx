import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertOctagon,
  XCircle,
  Users,
  TrendingUp,
  MapPin,
  ArrowRight,
  Shield,
  Activity,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';
import { adminService } from '../../services/adminService';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import SeverityBadge from '../../components/common/SeverityBadge';
import { formatDate, formatDateTime } from '../../utils/formatters';

const STATUS_PIE_COLORS = {
  Submitted: '#3b82f6',
  'Under Review': '#f59e0b',
  Approved: '#8b5cf6',
  'In Progress': '#6366f1',
  Resolved: '#10b981',
  Rejected: '#ef4444'
};

const AdminOverviewPage = () => {
  const [data, setData] = useState({
    stats: {
      totalReports: 0,
      pendingReview: 0,
      approvedReports: 0,
      inProgress: 0,
      resolvedReports: 0,
      rejectedReports: 0,
      totalClients: 0
    },
    charts: {
      categoryDistribution: [],
      statusDistribution: [],
      reportsOverTime: []
    },
    highPriorityIssues: [],
    recentSubmissions: [],
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await adminService.getDashboard();
        if (res && res.success) {
          setData(res);
        }
      } catch (err) {
        console.error('Failed to load admin dashboard overview', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const { stats, charts, highPriorityIssues, recentSubmissions, recentActivity } = data;

  return (
    <div className="space-y-8">
      {/* Overview Top Statistics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <StatCard title="Total Reports" value={stats.totalReports} color="forest" />
        <StatCard title="Pending Review" value={stats.pendingReview} color="amber" />
        <StatCard title="Approved" value={stats.approvedReports} color="purple" />
        <StatCard title="In Progress" value={stats.inProgress} color="blue" />
        <StatCard title="Resolved" value={stats.resolvedReports} color="emerald" />
        <StatCard title="Rejected" value={stats.rejectedReports} color="rose" />
        <StatCard title="Total Clients" value={stats.totalClients} color="purple" />
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Reports Submissions Over Time */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Reports Incoming Volume (Last 30 Days)</h3>
              <p className="text-xs text-gray-500">Submissions received across all municipal wards</p>
            </div>
            <span className="text-xs font-bold text-forest-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
              Live Database
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={
                  charts.reportsOverTime?.length > 0
                    ? charts.reportsOverTime
                    : [{ date: 'Today', count: stats.totalReports || 1 }]
                }
              >
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#166534" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#166534" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                  formatter={(val) => [`${val} Reports`, 'Volume']}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#166534"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorCount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Issues by Lifecycle Status</h3>
            <p className="text-xs text-gray-500">Current status breakdown</p>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.statusDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="count"
                >
                  {charts.statusDistribution?.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={STATUS_PIE_COLORS[entry.name] || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} Reports`, name]}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Reported Categories Bar Chart */}
        <div className="lg:col-span-12 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Most Reported Issue Categories</h3>
              <p className="text-xs text-gray-500">Identifies chronic infrastructure problem areas</p>
            </div>
            <Link to="/admin/reports" className="text-xs font-bold text-forest-800 hover:underline">
              Filter Reports by Category →
            </Link>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.categoryDistribution || []}
                margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
              >
                <XAxis
                  dataKey="name"
                  angle={-15}
                  textAnchor="end"
                  interval={0}
                  tick={{ fontSize: 10 }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val) => [`${val} Reports`, 'Count']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="value" fill="#15803d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* High-Priority Issues & Recent Administrative Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* High Priority Unresolved Issues */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">High-Priority Open Issues</h3>
                <p className="text-xs text-gray-500">Requires urgent municipal crew response</p>
              </div>
            </div>
            <Link
              to="/admin/reports?severity=Critical"
              className="text-xs font-bold text-rose-600 hover:underline"
            >
              View Critical
            </Link>
          </div>

          <div className="space-y-3">
            {highPriorityIssues?.length > 0 ? (
              highPriorityIssues.map((issue) => (
                <div
                  key={issue._id}
                  className="p-3.5 rounded-xl border border-rose-100 bg-rose-50/20 hover:bg-rose-50/50 transition-colors flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <SeverityBadge severity={issue.severity} />
                      <span className="font-mono text-gray-400 font-bold">{issue.reportId}</span>
                      <StatusBadge status={issue.status} />
                    </div>
                    <h4 className="font-bold text-gray-900 truncate">{issue.title}</h4>
                    <p className="text-gray-500 truncate mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-forest-800 flex-shrink-0" />
                      <span className="truncate">{issue.locality}, {issue.city} • Reported by {issue.clientId?.name || 'Citizen'}</span>
                    </p>
                  </div>

                  <Link
                    to={`/admin/reports?search=${issue.reportId}`}
                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg font-bold text-gray-700 hover:text-forest-800 transition-colors flex-shrink-0"
                  >
                    Action →
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-xs text-center py-6 text-gray-400">
                No high-priority unresolved issues. All urgent matters resolved!
              </p>
            )}
          </div>
        </div>

        {/* Recent Administrative Activity Log */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-forest-800 flex items-center justify-center font-bold">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Recent Admin Activity</h3>
              <p className="text-xs text-gray-500">Real-time status changes and supervisor notes</p>
            </div>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-80">
            {recentActivity?.length > 0 ? (
              recentActivity.map((act, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl border border-gray-100 bg-gray-50/70 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900 flex items-center gap-1.5">
                      <StatusBadge status={act.status} />
                      <span className="truncate max-w-[120px]">{act.reportId}</span>
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {formatDate(act.timestamp)}
                    </span>
                  </div>
                  <p className="text-gray-700 font-semibold truncate">{act.reportTitle}</p>
                  {act.notes && <p className="text-gray-500 text-[11px] italic">"{act.notes}"</p>}
                </div>
              ))
            ) : (
              <p className="text-xs text-center py-8 text-gray-400">No recent activity recorded.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
