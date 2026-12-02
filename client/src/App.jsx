import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { getRoleHomeRoute } from './utils/format';

import LoginPage from './pages/LoginPage';
import RegisterOnboardingPage from './pages/RegisterOnboardingPage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminTendersPage from './pages/admin/AdminTendersPage';
import AdminCreditsPage from './pages/admin/AdminCreditsPage';

import VendorDashboardPage from './pages/vendor/VendorDashboardPage';
import VendorTendersPage from './pages/vendor/VendorTendersPage';
import VendorMarketplacePage from './pages/vendor/VendorMarketplacePage';
import VendorWalletPage from './pages/vendor/VendorWalletPage';

import ManufacturerDashboardPage from './pages/manufacturer/ManufacturerDashboardPage';
import ManufacturerOrdersPage from './pages/manufacturer/ManufacturerOrdersPage';
import ManufacturerCapacityPage from './pages/manufacturer/ManufacturerCapacityPage';

import RecyclerDashboardPage from './pages/recycler/RecyclerDashboardPage';
import RecyclerMintPage from './pages/recycler/RecyclerMintPage';
import RecyclerSalesPage from './pages/recycler/RecyclerSalesPage';

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center text-sm text-muted">
        Initializing N Green Industrial Ecology OS...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomeRoute(user.role)} replace />;
  }
  return children;
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? getRoleHomeRoute(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterOnboardingPage />} />
          <Route path="/onboarding" element={<RegisterOnboardingPage />} />

          {/* Flow 1: Admin Console */}
          <Route
            path="/admin/overview"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/tenders"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminTendersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/credits"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCreditsPage />
              </ProtectedRoute>
            }
          />

          {/* Flow 2: Vendor Portal */}
          <Route
            path="/vendor/dashboard"
            element={
              <ProtectedRoute allowedRoles={['VENDOR']}>
                <VendorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vendor/tenders"
            element={
              <ProtectedRoute allowedRoles={['VENDOR']}>
                <VendorTendersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vendor/marketplace"
            element={
              <ProtectedRoute allowedRoles={['VENDOR']}>
                <VendorMarketplacePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vendor/wallet"
            element={
              <ProtectedRoute allowedRoles={['VENDOR']}>
                <VendorWalletPage />
              </ProtectedRoute>
            }
          />

          {/* Flow 3: Manufacturer Portal */}
          <Route
            path="/manufacturer/dashboard"
            element={
              <ProtectedRoute allowedRoles={['MANUFACTURER']}>
                <ManufacturerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manufacturer/orders"
            element={
              <ProtectedRoute allowedRoles={['MANUFACTURER']}>
                <ManufacturerOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manufacturer/capacity"
            element={
              <ProtectedRoute allowedRoles={['MANUFACTURER']}>
                <ManufacturerCapacityPage />
              </ProtectedRoute>
            }
          />

          {/* Flow 4: Recycler Portal */}
          <Route
            path="/recycler/dashboard"
            element={
              <ProtectedRoute allowedRoles={['RECYCLER']}>
                <RecyclerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recycler/mint"
            element={
              <ProtectedRoute allowedRoles={['RECYCLER']}>
                <RecyclerMintPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recycler/sales"
            element={
              <ProtectedRoute allowedRoles={['RECYCLER']}>
                <RecyclerSalesPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
