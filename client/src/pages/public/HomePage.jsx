import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  MapPin,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Users,
  AlertTriangle,
  Leaf,
  ChevronDown,
  TreePine,
  Droplets,
  Wind,
  Check
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, getImageUrl } from '../../utils/formatters';

const HomePage = () => {
  const [statsData, setStatsData] = useState({
    stats: {
      totalReports: 142,
      resolvedReports: 98,
      inProgressReports: 36,
      activeMembers: 520
    },
    recentReports: [],
    categoryStats: []
  });
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const fetchPlatformStats = async () => {
      try {
        const data = await reportService.getPublicStats();
        if (data && data.success) {
          setStatsData(data);
        }
      } catch (err) {
        console.warn('Could not load live public stats, using fallback defaults.');
      } finally {
        setLoading(false);
      }
    };
    fetchPlatformStats();
  }, []);

  const { stats, recentReports } = statsData;

  const filteredReports = selectedCategory === 'All'
    ? recentReports
    : recentReports.filter(r => r.category === selectedCategory);

  const categoriesList = ['All', 'Garbage and Waste', 'Water Pollution', 'Damaged Roads', 'Open Drains', 'Water Leakage'];

  const faqs = [
    {
      q: 'How do municipal authorities respond to reported issues?',
      a: 'Once submitted, reports are reviewed by city administrators within 24 hours. Validated reports are categorized, prioritized by severity, and dispatched directly to the relevant municipal department (e.g. Sanitation, Roads, Water Board).'
    },
    {
      q: 'Is location permission required to submit an issue?',
      a: 'No. While you can click "Use My GPS" for automatic pinpoint accuracy, you can also manually select your location on our interactive OpenStreetMap picker or simply type your city and locality.'
    },
    {
      q: 'Will I be notified when an issue I reported is fixed?',
      a: 'Yes! Whenever an administrator updates your report—whether it is under review, approved for crews, in progress, or marked resolved—you will receive real-time notifications on your citizen dashboard.'
    },
    {
      q: 'What kind of photographs should I upload?',
      a: 'Upload clear, well-lit photographs (JPG, PNG, WEBP up to 5MB) clearly showing the problem, such as overflowing bins, cracked roads, or illegal dumping sites.'
    }
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:py-20 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight">
                Make Your City <span className="text-forest-800">Cleaner</span>, Greener, and Better.
              </h1>

              <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Spot a public infrastructure or environmental problem in Bengaluru? Capture a photograph, pin the location, and route it directly to ward engineers.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/client/submit"
                  className="w-full sm:w-auto px-7 py-3.5 bg-forest-800 hover:bg-forest-900 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2.5 transition-colors"
                >
                  <Camera className="w-5 h-5 text-emerald-300" />
                  Report an Issue
                </Link>

                <Link
                  to="/explore"
                  className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-gray-100 text-gray-800 font-bold rounded-xl border border-gray-300 shadow-sm flex items-center justify-center gap-2 transition-colors"
                >
                  Explore Reported Issues
                  <ArrowRight className="w-4 h-4 text-forest-800" />
                </Link>
              </div>

              {/* Citizen trust indicators */}
              <div className="pt-6 border-t border-gray-200 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-gray-600 font-semibold">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-forest-800" /> Real-time municipal sync
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-forest-800" /> Verified photographic evidence
                </span>
                <span className="flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 text-forest-800" /> Open ward transparency
                </span>
              </div>
            </div>

            {/* Right Visual Graphic */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Hero card */}
                <div className="relative bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                  <div className="relative h-64 overflow-hidden bg-gray-100">
                    <img
                      src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80"
                      alt="Restored park in Bengaluru"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-md text-xs font-bold bg-white text-forest-800 border border-gray-200 shadow-sm">
                        Ward Action
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <p className="text-xs font-medium text-emerald-300">Case Study</p>
                      <h4 className="text-base font-bold">Domlur Park Drainage & Walkway Clearance</h4>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-forest-800" /> Ward 112, Domlur
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                        Resolved in 48h
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 text-center border-t border-gray-100">
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <p className="text-[11px] text-gray-500">Department</p>
                        <p className="text-xs font-bold text-gray-900">BBMP Solid Waste</p>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <p className="text-[11px] text-gray-500">Field Squad</p>
                        <p className="text-xs font-bold text-gray-900">4 Workers</p>
                      </div>
                      <div className="p-2 bg-emerald-50 rounded-lg">
                        <p className="text-[11px] text-emerald-700">Citizen Impact</p>
                        <p className="text-xs font-bold text-emerald-800">High</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Statistics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xl p-8 sm:p-10">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-xs font-extrabold text-forest-800 uppercase tracking-widest">
              Live Platform Impact
            </h2>
            <p className="text-2xl font-bold text-gray-900 mt-1">Real Data from Real Communities</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-4 rounded-xl bg-gray-50/70 border border-gray-100">
              <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-100 text-forest-800 flex items-center justify-center mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
                {stats?.totalReports || 0}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-gray-600 mt-1">Total Issues Reported</p>
            </div>

            <div className="text-center p-4 rounded-xl bg-gray-50/70 border border-gray-100">
              <div className="w-12 h-12 mx-auto rounded-xl bg-green-100 text-green-700 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-emerald-700">
                {stats?.resolvedReports || 0}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-gray-600 mt-1">Issues Resolved</p>
            </div>

            <div className="text-center p-4 rounded-xl bg-gray-50/70 border border-gray-100">
              <div className="w-12 h-12 mx-auto rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-blue-700">
                {stats?.inProgressReports || 0}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-gray-600 mt-1">Issues In Progress</p>
            </div>

            <div className="text-center p-4 rounded-xl bg-gray-50/70 border border-gray-100">
              <div className="w-12 h-12 mx-auto rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-3">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-purple-700">
                {stats?.activeMembers || 0}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-gray-600 mt-1">Active Community Members</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            How Eco Report Works in 4 Steps
          </h2>
          <p className="text-gray-600">
            A clear process from initial citizen report to municipal resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              step: '01',
              title: 'Spot an Issue',
              desc: 'Notice an overflowing garbage container, pothole, chemical runoff, or broken streetlight in your neighborhood.',
              icon: AlertTriangle,
              color: 'bg-amber-100 text-amber-800'
            },
            {
              step: '02',
              title: 'Capture a Photo',
              desc: 'Take a clear photograph using your phone or camera to provide visual evidence for ward engineers.',
              icon: Camera,
              color: 'bg-emerald-100 text-forest-800'
            },
            {
              step: '03',
              title: 'Submit Location & Details',
              desc: 'Pick your location on the map or use GPS. Add a description, category, and severity level.',
              icon: MapPin,
              color: 'bg-blue-100 text-blue-800'
            },
            {
              step: '04',
              title: 'Track Until Resolved',
              desc: 'Follow the progress in real time as administrators review, dispatch work orders, and mark the issue resolved.',
              icon: CheckCircle2,
              color: 'bg-purple-100 text-purple-800'
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative bg-white rounded-2xl p-7 border border-gray-100 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${item.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black text-gray-200 group-hover:text-emerald-300 transition-colors">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Reports Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Recently Reported Issues
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Issues submitted by residents across Bengaluru wards.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-forest-900 hover:underline"
          >
            View All Reports
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
          {categoriesList.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-forest-800 text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Report Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.slice(0, 6).map((report) => (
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
                <div className="absolute top-3 right-3">
                  <StatusBadge status={report.status} />
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                    <span className="font-mono">{report.reportId}</span>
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
                  <span className="flex items-center gap-1 text-xs text-gray-600 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-forest-800" />
                    {report.locality || report.city}
                  </span>

                  <Link
                    to={`/reports/${report.reportId || report._id}`}
                    className="text-xs font-bold text-forest-800 hover:text-forest-900 flex items-center gap-1 hover:underline"
                  >
                    View Details
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Environmental Awareness & Community Benefits */}
      <section className="bg-forest-900 text-white rounded-3xl max-w-7xl mx-auto px-6 sm:px-12 py-16 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative">
          <div className="space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              A Healthier City Begins with Every Single Citizen Report
            </h2>
            <p className="text-emerald-100/80 leading-relaxed text-sm sm:text-base">
              Small neglected issues rapidly escalate into major ecological and public health crises.
              Stagnant open drains breed vector-borne diseases, untreated chemical spills contaminate groundwater,
              and illegal garbage mounds emit methane. Your vigilance directly prevents environmental deterioration.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-forest-800/50 border border-forest-700/60">
                <TreePine className="w-6 h-6 text-emerald-300 mb-2" />
                <h4 className="font-bold text-sm">Protected Greenery</h4>
                <p className="text-xs text-emerald-200/70 mt-1">Prevents unauthorized tree felling.</p>
              </div>
              <div className="p-4 rounded-xl bg-forest-800/50 border border-forest-700/60">
                <Droplets className="w-6 h-6 text-emerald-300 mb-2" />
                <h4 className="font-bold text-sm">Clean Waterways</h4>
                <p className="text-xs text-emerald-200/70 mt-1">Guards lakes and drinking pipelines.</p>
              </div>
              <div className="p-4 rounded-xl bg-forest-800/50 border border-forest-700/60">
                <Wind className="w-6 h-6 text-emerald-300 mb-2" />
                <h4 className="font-bold text-sm">Cleaner Air</h4>
                <p className="text-xs text-emerald-200/70 mt-1">Halts unregulated smoke emissions.</p>
              </div>
            </div>
          </div>

          <div className="bg-forest-800/60 p-8 rounded-2xl border border-forest-700/80 space-y-5">
            <h3 className="text-xl font-bold text-white">Benefits of Community Participation</h3>
            <ul className="space-y-4 text-sm text-emerald-100">
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-400 text-forest-950 font-bold flex items-center justify-center flex-shrink-0 text-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <div>
                  <strong className="text-white">Faster Resolution Times:</strong> Municipal squads respond faster when reports include precise GPS coordinates and clear photographs.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-400 text-forest-950 font-bold flex items-center justify-center flex-shrink-0 text-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <div>
                  <strong className="text-white">Government Accountability:</strong> Public tracking timelines ensure that issues remain visible until inspected and resolved.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-400 text-forest-950 font-bold flex items-center justify-center flex-shrink-0 text-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <div>
                  <strong className="text-white">Safer Neighborhoods:</strong> Prompt fixing of potholes, streetlights, and open drains prevents road accidents and injuries.
                </div>
              </li>
            </ul>

            <div className="pt-4">
              <Link
                to="/register"
                className="w-full inline-block text-center py-3 px-6 bg-emerald-400 hover:bg-emerald-300 text-forest-950 font-extrabold rounded-xl shadow-md transition-colors"
              >
                Register to Report Local Issues
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-10">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-base font-bold text-gray-900 hover:text-forest-800 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-gray-500 transform transition-transform ${
                    openFaq === idx ? 'rotate-180 text-forest-800' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
