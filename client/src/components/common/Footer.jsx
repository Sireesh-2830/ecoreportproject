import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin, Heart, Shield, Globe, Award } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-forest-800 text-white flex items-center justify-center shadow-md">
                <Leaf className="w-5 h-5 text-emerald-300" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Eco<span className="text-emerald-400">Report</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              Empowering citizens to report public infrastructure defects and environmental hazards.
              Connecting proactive residents directly with local city departments for a cleaner, greener tomorrow.
            </p>
            <div className="flex items-center gap-4 pt-2 text-gray-400">
              <a
                href="#social"
                className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-forest-800 hover:text-white flex items-center justify-center transition-colors"
                aria-label="Twitter / X"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="#social"
                className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-forest-800 hover:text-white flex items-center justify-center transition-colors"
                aria-label="Environmental Quality"
              >
                <Shield className="w-4 h-4" />
              </a>
              <a
                href="#social"
                className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-forest-800 hover:text-white flex items-center justify-center transition-colors"
                aria-label="Awards"
              >
                <Award className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-emerald-400 transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-emerald-400 transition-colors">
                  Explore Reports
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-emerald-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-emerald-400 transition-colors">
                  Register as Citizen
                </Link>
              </li>
            </ul>
          </div>

          {/* Key Categories */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Report Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/explore?category=Garbage and Waste" className="hover:text-emerald-400 transition-colors">
                  Garbage & Waste
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Water Pollution" className="hover:text-emerald-400 transition-colors">
                  Water Pollution
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Damaged Roads" className="hover:text-emerald-400 transition-colors">
                  Damaged Roads
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Open Drains" className="hover:text-emerald-400 transition-colors">
                  Open Drains
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Broken Streetlights" className="hover:text-emerald-400 transition-colors">
                  Streetlights
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Civic Helpline
            </h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Municipal Civic Center, City Hall Plaza</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Toll-Free 311 / 1800-ECO-CITY</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>support@ecoreport.org</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} Eco Report. Smart City Citizen Issue Reporting System.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for cleaner and greener communities
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
