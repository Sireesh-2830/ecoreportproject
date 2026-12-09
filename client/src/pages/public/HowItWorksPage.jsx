import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  MapPin,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  FileSpreadsheet,
  Building,
  Bell
} from 'lucide-react';

const HowItWorksPage = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          How Eco Report Bridges Citizens and City Services
        </h1>
        <p className="text-base text-gray-600 leading-relaxed">
          From the instant you tap the shutter button to the moment municipal squads complete repairs on site,
          here is the transparent journey of every reported city defect.
        </p>
      </div>

      {/* 4 Deep Dive Stages */}
      <div className="space-y-12">
        {/* Step 1 */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 bg-emerald-50 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-forest-800 text-white flex items-center justify-center mb-4 shadow-md">
              <Camera className="w-8 h-8 text-emerald-300" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Stage 01</span>
            <h3 className="text-xl font-bold text-gray-900 mt-1">Capture Photographic Evidence</h3>
          </div>
          <div className="md:col-span-7 space-y-3">
            <h4 className="text-lg font-bold text-gray-900">1. Spot and Document Problem Areas</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              When encountering overflowing municipal dumpsters, untreated water leaks, damaged public fixtures,
              or open drains, take a clear snapshot. Our upload system supports JPG, JPEG, PNG, and WEBP files up to 5MB
              with automated format checks.
            </p>
            <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-500 font-medium">
              <strong>Tip:</strong> Take the photo from a 10-foot distance so both the defect and landmark surroundings are visible.
            </div>
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 bg-blue-50 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-4 shadow-md">
              <MapPin className="w-8 h-8 text-blue-100" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800">Stage 02</span>
            <h3 className="text-xl font-bold text-gray-900 mt-1">Pinpoint Exact Coordinates</h3>
          </div>
          <div className="md:col-span-7 space-y-3">
            <h4 className="text-lg font-bold text-gray-900">2. Geotag Without Privacy Compromise</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              You can tap "Use My GPS" for automatic coordinate locking or manually drag the pin on our
              OpenStreetMap canvas. Choose from 11 environmental categories and declare the perceived severity level (Low, Medium, High, or Critical).
            </p>
            <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-500 font-medium">
              <strong>Privacy:</strong> We never share personal contact details or exact IP logs with external parties.
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 bg-purple-50 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-purple-600 text-white flex items-center justify-center mb-4 shadow-md">
              <Building className="w-8 h-8 text-purple-100" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-800">Stage 03</span>
            <h3 className="text-xl font-bold text-gray-900 mt-1">Municipal Review & Dispatch</h3>
          </div>
          <div className="md:col-span-7 space-y-3">
            <h4 className="text-lg font-bold text-gray-900">3. Verification & Department Routing</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              City administrators review submitted queues on their command dashboard. Legitimate issues are approved
              and automatically translated into field work orders assigned to sanitation crews, water boards, or highway engineers.
            </p>
          </div>
        </div>

        {/* Step 4 */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 bg-emerald-50 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-4 shadow-md">
              <CheckCircle2 className="w-8 h-8 text-emerald-100" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Stage 04</span>
            <h3 className="text-xl font-bold text-gray-900 mt-1">Resolution & Citizen Alert</h3>
          </div>
          <div className="md:col-span-7 space-y-3">
            <h4 className="text-lg font-bold text-gray-900">4. Live Lifecycle Tracking</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              Whenever the municipal officer advances the status—from Under Review to In Progress and Resolved—the
              reporting citizen is instantly notified. All historical timestamps and supervisor notes are preserved on the public record.
            </p>
          </div>
        </div>
      </div>

      {/* Call to action */}
      <div className="text-center bg-gray-50 p-10 rounded-3xl border border-gray-200 space-y-4">
        <h3 className="text-2xl font-bold text-gray-900">Ready to make a difference in your neighborhood?</h3>
        <p className="text-sm text-gray-500 max-w-lg mx-auto">
          Sign up in less than 30 seconds and submit your first environmental issue today.
        </p>
        <Link
          to="/register"
          className="inline-flex items-center gap-2 px-6 py-3 bg-forest-800 hover:bg-forest-900 text-white font-bold rounded-xl shadow-md transition-colors"
        >
          Get Started Now
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default HowItWorksPage;
