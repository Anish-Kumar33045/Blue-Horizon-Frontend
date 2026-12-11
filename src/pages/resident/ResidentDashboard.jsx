import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, getErrorMessage } from '../../components/ui';

export default function ResidentDashboard() {
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/resident/profile'),
      api.get('/api/resident/service-requests'),
      api.get('/api/resident/visitors'),
    ])
      .then(([p, r, v]) => {
        setProfile(p.data);
        setRequests(r.data.slice(0, 5));
        setVisitors(v.data.filter((x) => x.status === 'PENDING'));
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppLayout><LoadingBlock /></AppLayout>;

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Welcome{profile ? `, ${profile.fullName}` : ''}</h2>
        <p>Your Blue Horizon resident portal</p>
      </div>
      <ErrorBanner message={error} />
      {profile && (
        <div className="stat-grid">
          <div className="stat"><span>Flat</span><strong>{profile.flatNumber}</strong></div>
          <div className="stat"><span>Block</span><strong>{profile.blockName}</strong></div>
          <div className="stat"><span>Parking</span><strong>{profile.parkingSlot || '—'}</strong></div>
          <div className="stat"><span>Pending visitors</span><strong>{visitors.length}</strong></div>
        </div>
      )}
      <div className="split">
        <section className="panel">
          <h3>Recent service requests</h3>
          {requests.length === 0 ? <p className="muted">No requests yet</p> : requests.map((r) => (
            <div key={r.id} className="list-row">
              <div>
                <strong>{r.title}</strong>
                <div className="muted sm">{r.category}</div>
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </section>
        <section className="panel">
          <h3>Visitor approvals needed</h3>
          {visitors.length === 0 ? <p className="muted">No pending visitors</p> : visitors.map((v) => (
            <div key={v.id} className="list-row">
              <div>
                <strong>{v.visitorName}</strong>
                <div className="muted sm">{v.purpose || 'Visit'}</div>
              </div>
              <StatusBadge status={v.status} />
            </div>
          ))}
        </section>
      </div>
    </AppLayout>
  );
}
