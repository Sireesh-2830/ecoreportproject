import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
const HomePage = lazy(() => import('./pages/public/HomePage'));
const ExploreReportsPage = lazy(() => import('./pages/public/ExploreReportsPage'));
const ReportDetailPage = lazy(() => import('./pages/public/ReportDetailPage'));
const HowItWorksPage = lazy(() => import('./pages/public/HowItWorksPage'));
const AboutUsPage = lazy(() => import('./pages/public/AboutUsPage'));

// Auth Pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));

// Client Pages
const ClientOverviewPage = lazy(() => import('./pages/client/ClientOverviewPage'));
const SubmitReportPage = lazy(() => import('./pages/client/SubmitReportPage'));
const MyReportsPage = lazy(() => import('./pages/client/MyReportsPage'));
const TrackIssuesPage = lazy(() => import('./pages/client/TrackIssuesPage'));
const ClientNotificationsPage = lazy(() => import('./pages/client/ClientNotificationsPage'));
const ClientProfilePage = lazy(() => import('./pages/client/ClientProfilePage'));
const ClientRewardsPage = lazy(() => import('./pages/client/ClientRewardsPage'));

// Admin Pages
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage'));
const AdminAllReportsPage = lazy(() => import('./pages/admin/AdminAllReportsPage'));
const AdminPendingReportsPage = lazy(() => import('./pages/admin/AdminPendingReportsPage'));
const AdminManageIssuesPage = lazy(() => import('./pages/admin/AdminManageIssuesPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminManageClientsPage = lazy(() => import('./pages/admin/AdminManageClientsPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage'));
const AdminNotificationsPage = lazy(() => import('./pages/admin/AdminNotificationsPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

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

        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center text-forest-800 text-sm font-medium">
              Loading...
            </div>
          }
        >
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
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
