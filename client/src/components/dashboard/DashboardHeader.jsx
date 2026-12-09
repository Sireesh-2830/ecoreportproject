import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Bell, ExternalLink } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const DashboardHeader = ({ title, subtitle, onToggleSidebar }) => {
  const { user, isAdmin, unreadNotifications } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-4 sm:px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 -ml-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-xl font-bold text-gray-900 leading-tight">{title}</h1>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Visit public site link */}
        <Link
          to="/"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-forest-800 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
          title="Visit Public Website"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Public Portal</span>
        </Link>

        {/* Notifications */}
        <Link
          to={isAdmin ? '/admin/notifications' : '/client/notifications'}
          className="relative p-2 text-gray-500 hover:text-forest-800 hover:bg-emerald-50 rounded-xl transition-colors"
          title="View Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unreadNotifications > 9 ? '9+' : unreadNotifications}
            </span>
          )}
        </Link>

        {/* User Pill */}
        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="w-8 h-8 rounded-lg bg-forest-800 text-white font-bold flex items-center justify-center text-xs shadow-sm">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs font-bold text-gray-800 hidden md:block truncate max-w-[120px]">
            {user?.name}
          </span>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
