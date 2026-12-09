import React from 'react';
import { Leaf, Award, Globe, Shield, Users, HeartHandshake } from 'lucide-react';

const AboutUsPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Hero Intro */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <span className="text-xs font-extrabold uppercase tracking-widest text-forest-800 bg-emerald-100/70 px-3.5 py-1.5 rounded-full border border-emerald-200">
          Our Mission & Vision
        </span>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          Pioneering Citizen-Driven Urban Governance
        </h1>
        <p className="text-gray-600 text-base leading-relaxed">
          Eco Report was founded on a simple conviction: the fastest way to build sustainable, clean, and resilient
          cities is to equip residents with modern, transparent digital reporting tools.
        </p>
      </div>

      {/* Core Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-forest-800 flex items-center justify-center font-bold">
            <Leaf className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Ecological Stewardship</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            Protecting our air, urban canopy, and local water bodies through fast detection of illegal dumping and industrial contamination.
          </p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Radical Transparency</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            No closed doors. Every report receives an immutable ID and a public tracking lifecycle with timestamps and administrative remarks.
          </p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Civic Co-Production</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            Governments cannot inspect every curb daily, but an empowered collective of thousands of residents can.
          </p>
        </div>
      </div>

      {/* Statistics Banner */}
      <div className="bg-forest-900 text-white rounded-3xl p-10 sm:p-12 text-center space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Serving Smarter Communities Daily</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4">
          <div>
            <p className="text-4xl font-extrabold text-emerald-300">98%</p>
            <p className="text-xs text-emerald-100/70 mt-1 uppercase font-semibold">Verification Accuracy</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-emerald-300">&lt; 24h</p>
            <p className="text-xs text-emerald-100/70 mt-1 uppercase font-semibold">Avg. Initial Review</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-emerald-300">11</p>
            <p className="text-xs text-emerald-100/70 mt-1 uppercase font-semibold">Civic Categories</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-emerald-300">100%</p>
            <p className="text-xs text-emerald-100/70 mt-1 uppercase font-semibold">Community Powered</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUsPage;
