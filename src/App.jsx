import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import PublicLayout from './components/layout/PublicLayout.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import AdaptiveLayout from './components/layout/AdaptiveLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

import HomePage from './pages/public/HomePage.jsx';
import AboutPage from './pages/public/AboutPage.jsx';
import ExploreDonationsPage from './pages/public/ExploreDonationsPage.jsx';
import DonationDetailPage from './pages/public/DonationDetailPage.jsx';
import ContactPage from './pages/public/ContactPage.jsx';

import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';

import DonorOverviewPage from './pages/donor/DonorOverviewPage.jsx';
import DonorDonationsPage from './pages/donor/DonorDonationsPage.jsx';
import DonorDonationFormPage from './pages/donor/DonorDonationFormPage.jsx';
import DonorRequestsPage from './pages/donor/DonorRequestsPage.jsx';

import ReceiverOverviewPage from './pages/receiver/ReceiverOverviewPage.jsx';
import ReceiverBrowsePage from './pages/receiver/ReceiverBrowsePage.jsx';
import ReceiverRequestsPage from './pages/receiver/ReceiverRequestsPage.jsx';

import AdminOverviewPage from './pages/admin/AdminOverviewPage.jsx';
import AdminUsersPage from './pages/admin/AdminUsersPage.jsx';
import AdminDonationsPage from './pages/admin/AdminDonationsPage.jsx';
import AdminRequestsPage from './pages/admin/AdminRequestsPage.jsx';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage.jsx';

import AiRecommendationsPage from './pages/ai/AiRecommendationsPage.jsx';
import AiChatPage from './pages/ai/AiChatPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '10px',
              border: '1px solid #E2E8E4',
              background: '#FFFFFF',
              color: '#1F2937',
              fontSize: '13px',
            },
          }}
        />
        <Routes>
          {/* Public website routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/explore" element={<ExploreDonationsPage />} />
            <Route path="/donations/:id" element={<DonationDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          {/* AI routes inherit DashboardLayout when authenticated */}
          <Route element={<AdaptiveLayout />}>
            <Route path="/ai/recommendations" element={<AiRecommendationsPage />} />
            <Route path="/ai/chat" element={<AiChatPage />} />
          </Route>

          {/* Donor dashboard routes */}
          <Route
            path="/donor"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DonorOverviewPage />} />
            <Route path="create" element={<DonorDonationFormPage />} />
            <Route path="donations" element={<DonorDonationsPage />} />
            <Route path="donations/:id/edit" element={<DonorDonationFormPage />} />
            <Route path="requests" element={<DonorRequestsPage />} />
          </Route>

          {/* Receiver dashboard routes */}
          <Route
            path="/receiver"
            element={
              <ProtectedRoute allowedRoles={['receiver']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ReceiverOverviewPage />} />
            <Route path="browse" element={<ReceiverBrowsePage />} />
            <Route path="requests" element={<ReceiverRequestsPage />} />
          </Route>

          {/* Admin dashboard routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="donations" element={<AdminDonationsPage />} />
            <Route path="requests" element={<AdminRequestsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
          </Route>

          {/* Shared authenticated profile */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
