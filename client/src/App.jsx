import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import ExploreReportsPage from './pages/public/ExploreReportsPage';
import ReportDetailPage from './pages/public/ReportDetailPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import AboutUsPage from './pages/public/AboutUsPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Client Pages
import ClientOverviewPage from './pages/client/ClientOverviewPage';
import SubmitReportPage from './pages/client/SubmitReportPage';
import MyReportsPage from './pages/client/MyReportsPage';
import TrackIssuesPage from './pages/client/TrackIssuesPage';
import ClientNotificationsPage from './pages/client/ClientNotificationsPage';
import ClientProfilePage from './pages/client/ClientProfilePage';
import ClientRewardsPage from './pages/client/ClientRewardsPage';

// Admin Pages
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminAllReportsPage from './pages/admin/AdminAllReportsPage';
import AdminPendingReportsPage from './pages/admin/AdminPendingReportsPage';
import AdminManageIssuesPage from './pages/admin/AdminManageIssuesPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminManageClientsPage from './pages/admin/AdminManageClientsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminNotificationsPage from './pages/admin/AdminNotificationsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

// Corner Pop-off Ad Banner
import CornerAdPopup from './components/common/CornerAdPopup';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#ffffff',
              color: '#1f2937',
              borderRadius: '0.75rem',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e5e7eb',
              fontSize: '13px',
              fontWeight: 500
            },
            success: {
              iconTheme: {
                primary: '#166534',
                secondary: '#ffffff'
              }
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff'
              }
            }
          }}
        />

        {/* Floating Bottom-Corner Rectangular Ad Popup */}
        <CornerAdPopup />

        <Routes>
          {/* Public Portal Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExploreReportsPage />} />
            <Route path="/reports/:id" element={<ReportDetailPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/about" element={<AboutUsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/login" element={<LoginPage initialPortal="admin" />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Client Dashboard Routes */}
          <Route path="/client" element={<DashboardLayout role="client" />}>
            <Route index element={<Navigate to="/client/overview" replace />} />
            <Route path="overview" element={<ClientOverviewPage />} />
            <Route path="submit" element={<SubmitReportPage />} />
            <Route path="my-reports" element={<MyReportsPage />} />
            <Route path="track" element={<TrackIssuesPage />} />
            <Route path="notifications" element={<ClientNotificationsPage />} />
            <Route path="rewards" element={<ClientRewardsPage />} />
            <Route path="profile" element={<ClientProfilePage />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route path="/admin" element={<DashboardLayout role="admin" />}>
            <Route index element={<Navigate to="/admin/overview" replace />} />
            <Route path="overview" element={<AdminOverviewPage />} />
            <Route path="reports" element={<AdminAllReportsPage />} />
            <Route path="pending" element={<AdminPendingReportsPage />} />
            <Route path="issues" element={<AdminManageIssuesPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="clients" element={<AdminManageClientsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
