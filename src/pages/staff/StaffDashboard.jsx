import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, getErrorMessage } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

export default function StaffDashboard() {
  const { user } = useAuth();
  const isGate = !!user?.gateSecurity;
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [pending, setPending] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const calls = [api.get('/api/staff/profile')];
    if (isGate) {
      calls.push(api.get('/api/staff/visitors/pending'));
      calls.push(api.get('/api/staff/visitors'));
    } else {
      calls.push(api.get('/api/staff/service-requests'));
    }

    Promise.all(calls)
      .then((results) => {
        setProfile(results[0].data);
        if (isGate) {
          setPending(results[1].data);
          setVisitors(results[2].data);
        } else {
          setRequests(results[1].data);
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [isGate]);

  if (loading) return <AppLayout><LoadingBlock /></AppLayout>;

  return (
    <AppLayout>
      <div className="page-head">
        <h2>{isGate ? 'Gate security' : 'Staff dashboard'}</h2>
        <p>{profile?.designation} · {profile?.department}</p>
      </div>
      <ErrorBanner message={error} />
      <div className="stat-grid">
        {isGate ? (
          <>
            <div className="stat"><span>Pending visitors</span><strong>{pending.length}</strong></div>
            <div className="stat"><span>All visitor requests</span><strong>{visitors.length}</strong></div>
          </>
        ) : (
          <>
            <div className="stat"><span>Assigned jobs</span><strong>{requests.length}</strong></div>
            <div className="stat"><span>In progress</span><strong>{requests.filter((r) => r.status === 'IN_PROGRESS').length}</strong></div>
          </>
        )}
      </div>

      {isGate ? (
        <div className="staff-board">
          <section className="scroll-card visitors-card">
            <div className="scroll-card-head">
              <h3>Pending visitor requests</h3>
              <Link to="/staff/visitors" className="muted sm">Open gate desk</Link>
            </div>
            <div className="scroll-card-body">
              {pending.length === 0 ? <p className="muted">No pending visitors</p> : pending.map((v) => (
                <div key={v.id} className="list-row">
                  <div>
                    <strong>{v.visitorName}</strong>
                    <div className="muted sm">{v.residentName} · {v.flatNumber}</div>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
              ))}
            </div>
          </section>
          <section className="scroll-card work-card">
            <div className="scroll-card-head">
              <h3>Recent visitor activity</h3>
            </div>
            <div className="scroll-card-body">
              {visitors.length === 0 ? <p className="muted">No visitor history</p> : visitors.map((v) => (
                <div key={v.id} className="list-row">
                  <div>
                    <strong>{v.visitorName}</strong>
                    <div className="muted sm">{v.flatNumber} · {v.purpose || 'Visit'}</div>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className="scroll-card work-card">
          <div className="scroll-card-head">
            <h3>Assigned work</h3>
            <Link to="/staff/service-requests" className="muted sm">Open work orders</Link>
          </div>
          <div className="scroll-card-body">
            {requests.length === 0 ? <p className="muted">No assigned requests</p> : requests.map((r) => (
              <div key={r.id} className="list-row">
                <div>
                  <strong>{r.title}</strong>
                  <div className="muted sm">{r.flatNumber} · {r.category}</div>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </section>
      )}
    </AppLayout>
  );
}
