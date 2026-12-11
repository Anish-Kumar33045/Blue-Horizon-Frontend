import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import OAuthCallbackPage from './pages/OAuthCallbackPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ApartmentPage from './pages/admin/ApartmentPage';
import FlatsPage from './pages/admin/FlatsPage';
import ParkingPage from './pages/admin/ParkingPage';
import ResidentsPage from './pages/admin/ResidentsPage';
import StaffPage from './pages/admin/StaffPage';
import AdminServiceRequestsPage from './pages/admin/AdminServiceRequestsPage';
import NoticesPage from './pages/admin/NoticesPage';
import AdminVisitorsPage from './pages/admin/AdminVisitorsPage';
import ResidentDashboard from './pages/resident/ResidentDashboard';
import ResidentProfilePage from './pages/resident/ResidentProfilePage';
import ResidentServiceRequestsPage from './pages/resident/ResidentServiceRequestsPage';
import ResidentNoticesPage from './pages/resident/ResidentNoticesPage';
import ResidentVisitorsPage from './pages/resident/ResidentVisitorsPage';
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffProfilePage from './pages/staff/StaffProfilePage';
import StaffServiceRequestsPage from './pages/staff/StaffServiceRequestsPage';
import StaffVisitorsPage from './pages/staff/StaffVisitorsPage';
import StaffNoticesPage from './pages/staff/StaffNoticesPage';

function HomeRedirect() {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <div className="page-center"><div className="spinner" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user?.role === 'STAFF') return <Navigate to="/staff" replace />;
  return <Navigate to="/resident" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/oauth/callback" element={<OAuthCallbackPage />} />

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/apartment" element={<ApartmentPage />} />
            <Route path="/admin/flats" element={<FlatsPage />} />
            <Route path="/admin/parking" element={<ParkingPage />} />
            <Route path="/admin/residents" element={<ResidentsPage />} />
            <Route path="/admin/staff" element={<StaffPage />} />
            <Route path="/admin/service-requests" element={<AdminServiceRequestsPage />} />
            <Route path="/admin/notices" element={<NoticesPage />} />
            <Route path="/admin/visitors" element={<AdminVisitorsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['RESIDENT']} />}>
            <Route path="/resident" element={<ResidentDashboard />} />
            <Route path="/resident/profile" element={<ResidentProfilePage />} />
            <Route path="/resident/service-requests" element={<ResidentServiceRequestsPage />} />
            <Route path="/resident/notices" element={<ResidentNoticesPage />} />
            <Route path="/resident/visitors" element={<ResidentVisitorsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['STAFF']} />}>
            <Route path="/staff" element={<StaffDashboard />} />
            <Route path="/staff/profile" element={<StaffProfilePage />} />
            <Route path="/staff/service-requests" element={<StaffServiceRequestsPage />} />
            <Route path="/staff/visitors" element={<StaffVisitorsPage />} />
            <Route path="/staff/notices" element={<StaffNoticesPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
