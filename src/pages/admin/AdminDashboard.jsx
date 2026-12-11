import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, getErrorMessage } from '../../components/ui';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/dashboard')
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppLayout><LoadingBlock /></AppLayout>;

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Admin dashboard</h2>
        <p>Overview of Blue Horizon operations</p>
      </div>
      <ErrorBanner message={error} />
      <div className="stat-grid">
        <div className="stat"><span>Total flats</span><strong>{stats?.totalFlats ?? 0}</strong></div>
        <div className="stat"><span>Occupied</span><strong>{stats?.occupiedFlats ?? 0}</strong></div>
        <div className="stat"><span>Residents</span><strong>{stats?.totalResidents ?? 0}</strong></div>
        <div className="stat"><span>Staff</span><strong>{stats?.totalStaff ?? 0}</strong></div>
        <div className="stat"><span>Open requests</span><strong>{stats?.openServiceRequests ?? 0}</strong></div>
        <div className="stat"><span>Pending visitors</span><strong>{stats?.pendingVisitors ?? 0}</strong></div>
      </div>
    </AppLayout>
  );
}
