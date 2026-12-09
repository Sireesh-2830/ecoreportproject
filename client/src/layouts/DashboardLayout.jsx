import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import ClientSidebar from '../components/dashboard/ClientSidebar';
import AdminSidebar from '../components/dashboard/AdminSidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';

const DashboardLayout = ({ role = 'client' }) => {
  const { user, isAuthenticated, isLoading, isAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-200 border-t-forest-800 rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-600">Loading Eco Report Portal...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Role authorization
  if (role === 'admin' && !isAdmin) {
    return <Navigate to="/client/overview" replace />;
  }

  const getPageHeaderInfo = () => {
    const path = location.pathname;
    if (path.includes('/client/overview')) return { title: 'Citizen Overview', subtitle: 'Track your reported issues and community contributions' };
    if (path.includes('/client/submit')) return { title: 'Report a City Issue', subtitle: 'Upload photograph and provide location details' };
    if (path.includes('/client/my-reports')) return { title: 'My Submitted Reports', subtitle: 'View and manage all issues you have reported' };
    if (path.includes('/client/track')) return { title: 'Track Issue Progress', subtitle: 'Monitor resolution timelines and department actions' };
    if (path.includes('/client/notifications')) return { title: 'Notifications', subtitle: 'Updates and alerts regarding your reports' };
    if (path.includes('/client/rewards')) return { title: 'Eco Rewards & Impact', subtitle: 'Redeem points for coupons, plant trees, and download certificates' };
    if (path.includes('/client/profile')) return { title: 'My Profile', subtitle: 'Manage your contact details and security' };

    // Admin pages
    if (path.includes('/admin/overview')) return { title: 'Municipal Control Overview', subtitle: 'City-wide issue statistics, incoming alerts & activity' };
    if (path.includes('/admin/reports')) return { title: 'All Reported Issues', subtitle: 'Comprehensive database of all civic reports' };
    if (path.includes('/admin/pending')) return { title: 'Pending Review Reports', subtitle: 'Urgent issues awaiting municipal approval' };
    if (path.includes('/admin/issues')) return { title: 'Manage Active Issues', subtitle: 'Assign crews and advance status workflows' };
    if (path.includes('/admin/categories')) return { title: 'Issue Categories', subtitle: 'Breakdown and management of report categories' };
    if (path.includes('/admin/clients')) return { title: 'Manage Citizens', subtitle: 'Registered platform users and contribution stats' };
    if (path.includes('/admin/analytics')) return { title: 'Analytics & Reporting', subtitle: 'Resolution rates, geographical trends and data exports' };
    if (path.includes('/admin/notifications')) return { title: 'Administrative Alerts', subtitle: 'System and civic notification feeds' };
    if (path.includes('/admin/settings')) return { title: 'Platform Settings', subtitle: 'System configurations and municipal parameters' };

    return { title: 'Dashboard', subtitle: 'Eco Report Smart City System' };
  };

  const { title, subtitle } = getPageHeaderInfo();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar based on role */}
      {role === 'admin' ? (
        <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      ) : (
        <ClientSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <DashboardHeader
          title={title}
          subtitle={subtitle}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
