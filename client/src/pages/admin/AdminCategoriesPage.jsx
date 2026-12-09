import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowRight, FileText, CheckCircle2 } from 'lucide-react';
import { reportService } from '../../services/reportService';
import { CATEGORIES } from '../../utils/formatters';

const CATEGORY_DESCRIPTIONS = {
  'Garbage and Waste': 'Overflowing dumpsters, litter accumulation in parks, uncollected residential waste.',
  'Water Pollution': 'Industrial effluent discharge, contamination of creeks, lakes, and urban rivers.',
  'Air Pollution': 'Unregulated chimney smoke, dust from construction sites, chemical fumes.',
  'Damaged Roads': 'Hazardous potholes, cracked asphalt, missing speed breakers, asphalt subsidence.',
  'Open Drains': 'Uncovered stormwater drains, missing manhole covers posing pedestrian hazard.',
  'Water Leakage': 'Broken underground water mains, high-pressure pipeline breaches, street flooding.',
  'Illegal Dumping': 'Unauthorized dumping of debris, chemical barrels, or building rubble on public land.',
  'Broken Streetlights': 'Dark roads, flickering municipal streetlights, unlit pedestrian walkways.',
  'Damaged Public Property': 'Vandalized public parks, broken benches, damaged guardrails, play area hazards.',
  'Tree Cutting': 'Illegal tree felling, unauthorized branch lopping, uprooted storm trees.',
  'Other Environmental Issues': 'General civic defects not covered by other specific ecological categories.'
};

const AdminCategoriesPage = () => {
  const [categoryCounts, setCategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const statsRes = await reportService.getPublicStats();
        if (statsRes?.categoryStats) {
          const map = {};
          statsRes.categoryStats.forEach(item => {
            map[item._id] = item.count;
          });
          setCategoryCounts(map);
        }
      } catch (err) {
        console.error('Failed to load category statistics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCounts();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-gray-200">
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Issue Categories</h2>
        <p className="text-xs text-gray-500 mt-1">
          Review the 11 official environmental reporting categories and monitor incident volumes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((cat, idx) => {
          const count = categoryCounts[cat] || 0;
          const desc = CATEGORY_DESCRIPTIONS[cat] || 'Civic infrastructure reporting category.';

          return (
            <div
              key={cat}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-forest-800 font-bold flex items-center justify-center text-xs">
                    {idx + 1}
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800">
                    {count} {count === 1 ? 'Report' : 'Reports'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-gray-900">{cat}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-400 font-medium">Status: Active</span>
                <Link
                  to={`/admin/reports?category=${encodeURIComponent(cat)}`}
                  className="font-bold text-forest-800 hover:underline flex items-center gap-1"
                >
                  View Reports <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
