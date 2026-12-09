import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  Activity,
  Bell,
  User,
  Award,
  LogOut,
  Leaf,
  X
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const ClientSidebar = ({ isOpen, onClose }) => {
  const { user, logout, unreadNotifications } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Overview', path: '/client/overview', icon: LayoutDashboard },
    { name: 'Report an Issue', path: '/client/submit', icon: PlusCircle, highlight: true },
    { name: 'My Reports', path: '/client/my-reports', icon: FileText },
    { name: 'Track Issues', path: '/client/track', icon: Activity },
    { name: 'Eco Rewards', path: '/client/rewards', icon: Award },
    { name: 'Notifications', path: '/client/notifications', icon: Bell, badge: unreadNotifications },
    { name: 'My Profile', path: '/client/profile', icon: User }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand header */}
          <div className="h-16 px-6 border-b border-gray-100 flex items-center justify-between">
            <NavLink to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-forest-800 text-white flex items-center justify-center shadow-sm">
                <Leaf className="w-5 h-5 text-emerald-300" />
              </div>
              <div>
                <span className="font-extrabold text-gray-900 text-lg">
                  Eco<span className="text-forest-800">Report</span>
                </span>
                <span className="block text-[9px] uppercase tracking-wider font-bold text-emerald-600 -mt-1">
                  Citizen Portal
                </span>
              </div>
            </NavLink>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User brief pill */}
          <div className="px-4 py-3 m-3 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-forest-800 text-white font-bold flex items-center justify-center text-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-forest-800 font-semibold truncate">
                {user?.rewardPoints ?? 0} EcoPoints
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={() => onClose && onClose()}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-forest-800 text-white shadow-sm shadow-forest-800/20'
                        : item.highlight
                        ? 'text-forest-800 bg-emerald-50 hover:bg-emerald-100 font-semibold'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-forest-800'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge > 0 && (
                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-rose-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer logout */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default ClientSidebar;
