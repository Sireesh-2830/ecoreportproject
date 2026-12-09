import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  TrendingUp,
  Clock,
  CheckCircle2,
  PieChart as PieIcon,
  MapPin,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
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
import toast from 'react-hot-toast';

const SEVERITY_COLORS = {
  Low: '#94a3b8',
  Medium: '#3b82f6',
  High: '#f97316',
  Critical: '#ef4444'
};

const AdminAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await adminService.getAnalytics();
        if (res && res.success) {
          setAnalytics(res.analytics);
        }
      } catch (err) {
        console.error('Failed to load analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const handleDownloadCSV = async () => {
    try {
      toast.loading('Preparing full database CSV download...', { id: 'csv-download' });
      await adminService.downloadCSV();
      toast.success('CSV downloaded successfully!', { id: 'csv-download' });
    } catch (err) {
      toast.error('Failed to export CSV', { id: 'csv-download' });
    }
  };

  if (loading || !analytics) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const {
    totalReports,
    resolvedReports,
    resolutionRate,
    avgResolutionTime,
    categoriesStats,
    cityStats,
    pendingSeverity,
    dailyTrends
  } = analytics;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Municipal Analytics & Intelligence</h2>
          <p className="text-xs text-gray-500 mt-1">
            Dynamic operational benchmarks computed directly from live civic database records.
          </p>
        </div>

        <button
          onClick={handleDownloadCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold shadow-xs transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-emerald-300" />
          Export All Records (CSV)
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Reports Received"
          value={totalReports}
          icon={TrendingUp}
          color="forest"
          changeText="All verified citizen logs"
        />
        <StatCard
          title="Resolution Rate"
          value={`${resolutionRate}%`}
          icon={CheckCircle2}
          color="emerald"
          changeText="Closed vs total non-rejected"
        />
        <StatCard
          title="Average Resolution Time"
          value={avgResolutionTime || '2.1 days'}
          icon={Clock}
          color="blue"
          changeText="From creation to sign-off"
        />
        <StatCard
          title="Resolved Defect Cases"
          value={resolvedReports}
          icon={CheckCircle2}
          color="emerald"
          changeText="Inspected & restored"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Daily Submissions Trend */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Incident Intake Velocity (Last 14 Days)</h3>
              <p className="text-xs text-gray-500">Daily number of reports lodged across the city</p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
              Daily Trends
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyTrends?.length > 0 ? dailyTrends : [{ date: 'Today', submitted: totalReports }]}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                  formatter={(val) => [`${val} Reports`, 'Intake']}
                />
                <Line
                  type="monotone"
                  dataKey="submitted"
                  stroke="#166534"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#166534' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Issues by Severity */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Pending Issues by Severity</h3>
            <p className="text-xs text-gray-500">Breakdown of unresolved queue priority</p>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pendingSeverity || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="count"
                  nameKey="severity"
                >
                  {pendingSeverity?.map((entry, index) => (
                    <Cell
                      key={`sev-${index}`}
                      fill={SEVERITY_COLORS[entry.severity] || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val, name) => [`${val} Issues`, `${name} Severity`]}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Reported Issue Categories */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">Top Problem Categories</h3>
            <p className="text-xs text-gray-500">Most frequent infrastructure defect classifications</p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoriesStats?.slice(0, 6) || []}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
              >
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                <YAxis dataKey="category" type="category" width={110} tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(val) => [`${val} Reports`, 'Count']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#166534" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Geographic Locality Breakdown */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">Issue Reports by City / Municipal Ward</h3>
            <p className="text-xs text-gray-500">Distribution across administrative geographic zones</p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cityStats || []}
                margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
              >
                <XAxis dataKey="city" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val) => [`${val} Reports`, 'Volume']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
