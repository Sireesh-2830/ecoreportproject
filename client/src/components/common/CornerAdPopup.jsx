import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ArrowRight,
  Leaf,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Volume2,
  TreePine,
  CheckCircle2
} from 'lucide-react';

const ADS_DATA = [
  {
    id: 'bbmp-waste-segregation',
    badge: 'BBMP Solid Waste Management',
    badgeColor: 'bg-emerald-100 text-forest-800 border-emerald-200',
    title: 'Segregate Wet & Dry Waste Daily',
    subtitle: 'BBMP mandates source segregation across all wards. Hand over separated waste to your morning collection vehicle or call 1533.',
    imageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=600&q=80',
    ctaText: 'View Guidelines',
    ctaLink: '/about',
    accentColor: '#166534',
    tag: 'Civic Advisory'
  },
  {
    id: 'ward-committee-meeting',
    badge: 'Ward Governance',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    title: 'Ward Committee Public Hearing',
    subtitle: 'Participate in the monthly citizen hearing every first Saturday at your local BBMP Ward Office to review road and drainage budgets.',
    imageUrl: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=600&q=80',
    ctaText: 'Explore Issues',
    ctaLink: '/explore',
    accentColor: '#2563eb',
    tag: 'Public Meeting'
  },
  {
    id: 'urban-tree-canopy',
    badge: 'BBMP Forest Cell',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    title: 'Bengaluru Urban Tree Census',
    subtitle: 'Report precarious roadside branches before heavy monsoon winds, or request native sapling plantation for your neighborhood avenue.',
    imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80',
    ctaText: 'Report Issue',
    ctaLink: '/client/submit',
    accentColor: '#d97706',
    tag: 'Canopy Drive'
  }
];

const CornerAdPopup = ({ delayMs = 1800 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if dismissed in this session
    const dismissedSession = sessionStorage.getItem('eco_ad_dismissed');
    if (dismissedSession) {
      setIsDismissed(true);
      return;
    }

    // Pop off after short delay for maximum smooth entry
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [delayMs]);

  // Rotate ads every 20 seconds if left open
  useEffect(() => {
    if (!isVisible || isDismissed) return;
    const interval = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % ADS_DATA.length);
    }, 20000);
    return () => clearInterval(interval);
  }, [isVisible, isDismissed]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => {
      setIsDismissed(true);
      sessionStorage.setItem('eco_ad_dismissed', 'true');
    }, 400);
  };

  const currentAd = ADS_DATA[currentAdIndex];

  if (isDismissed) return null;

  return (
    <div
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-[calc(100vw-2.5rem)] sm:w-[380px] transition-all duration-500 ease-out transform ${
        isVisible
          ? 'translate-y-0 opacity-100 scale-100'
          : 'translate-y-12 opacity-0 scale-95 pointer-events-none'
      }`}
    >
      {/* Minimized Pill State */}
      {isMinimized ? (
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-emerald-200/90 shadow-2xl p-2.5 px-4 flex items-center justify-between gap-3 text-xs font-bold text-gray-800 hover:border-emerald-400 transition-all cursor-pointer">
          <div
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-2 flex-1"
          >
            <div className="w-6 h-6 rounded-lg bg-forest-800 text-white flex items-center justify-center">
              <Leaf className="w-3.5 h-3.5 text-emerald-300" />
            </div>
            <span className="truncate">{currentAd.badge}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMinimized(false)}
              className="p-1 text-gray-400 hover:text-gray-700 rounded-md"
              title="Expand ad"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              onClick={handleDismiss}
              className="p-1 text-gray-400 hover:text-rose-600 rounded-md"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Full Rectangular Pop-off Card with Rounded Edges */
        <div className="bg-white rounded-3xl border border-gray-200/80 shadow-[0_20px_50px_rgba(0,0,0,0.18)] overflow-hidden transition-all duration-300 hover:shadow-[0_25px_60px_rgba(0,0,0,0.22)]">
          {/* Top image banner */}
          <div className="relative h-32 overflow-hidden bg-gray-100">
            <img
              src={currentAd.imageUrl}
              alt={currentAd.title}
              className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-black/30 to-black/20" />

            {/* Top controls */}
            <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-black/50 text-white backdrop-blur-md border border-white/20">
                Civic Notice • {currentAd.tag}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsMinimized(true)}
                  className="w-7 h-7 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-sm flex items-center justify-center transition-colors"
                  title="Minimize banner"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="w-7 h-7 rounded-full bg-black/40 hover:bg-rose-600 text-white backdrop-blur-sm flex items-center justify-center transition-colors"
                  title="Dismiss ad"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Headline overlay on image */}
            <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white">
              <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold mb-1 ${currentAd.badgeColor}`}>
                {currentAd.badge}
              </span>
              <h4 className="text-sm font-extrabold leading-tight text-white drop-shadow-sm">
                {currentAd.title}
              </h4>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-4 space-y-3 bg-white">
            <p className="text-xs text-gray-600 leading-relaxed">
              {currentAd.subtitle}
            </p>

            {/* Pagination dots & CTA button row */}
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
              {/* Ad indicator dots */}
              <div className="flex items-center gap-1.5">
                {ADS_DATA.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentAdIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      currentAdIndex === i ? 'w-4 bg-forest-800' : 'w-1.5 bg-gray-200'
                    }`}
                    title={`Ad ${i + 1}`}
                  />
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="px-2.5 py-1.5 text-[11px] font-semibold text-gray-400 hover:text-gray-700 transition-colors"
                >
                  Dismiss
                </button>
                <Link
                  to={currentAd.ctaLink}
                  onClick={() => setIsMinimized(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-xl shadow-md shadow-forest-800/20 transition-all transform hover:-translate-y-0.5"
                >
                  <span>{currentAd.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-300" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CornerAdPopup;
