import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, SuccessBanner, getErrorMessage } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

const empty = { visitorName: '', visitorPhone: '', purpose: '', residentId: '' };

export default function StaffVisitorsPage() {
  const { user } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [residents, setResidents] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [v, r] = await Promise.all([
        api.get('/api/staff/visitors'),
        api.get('/api/staff/residents'),
      ]);
      setVisitors(v.data);
      setResidents(r.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.gateSecurity) load();
  }, [user?.gateSecurity]);

  if (user && !user.gateSecurity) {
    return <Navigate to="/staff" replace />;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/api/staff/visitors', {
        ...form,
        residentId: Number(form.residentId),
      });
      setForm(empty);
      setSuccess('Visitor request sent to resident');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const pending = visitors.filter((v) => v.status === 'PENDING');
  const decided = visitors.filter((v) => v.status !== 'PENDING');

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Gate visitors</h2>
        <p>Register outside visitors. Only gate security can send requests to flats.</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form className="panel form-grid" onSubmit={onSubmit}>
        <label>Visitor name<input value={form.visitorName} onChange={(e) => setForm({ ...form, visitorName: e.target.value })} required /></label>
        <label>Phone<input value={form.visitorPhone} onChange={(e) => setForm({ ...form, visitorPhone: e.target.value })} /></label>
        <label>Purpose<input value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} /></label>
        <label>
          Resident / flat
          <select value={form.residentId} onChange={(e) => setForm({ ...form, residentId: e.target.value })} required>
            <option value="">Select resident</option>
            {residents.map((r) => (
              <option key={r.id} value={r.id}>{r.fullName} ({r.flatNumber})</option>
            ))}
          </select>
        </label>
        <button className="btn primary" type="submit">Send visitor request</button>
      </form>

      {loading ? <LoadingBlock /> : (
        <div className="staff-board gate-security-board">
          <section className="scroll-card visitors-card">
            <div className="scroll-card-head">
              <h3>Waiting for resident</h3>
              <span className="muted sm">{pending.length}</span>
            </div>
            <div className="scroll-card-body">
              {pending.length === 0 ? <p className="muted">No pending requests</p> : (
                <table>
                  <thead>
                    <tr>
                      <th>Visitor</th>
                      <th>Flat</th>
                      <th>Purpose</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((v) => (
                      <tr key={v.id}>
                        <td>{v.visitorName}</td>
                        <td>{v.residentName} · {v.flatNumber}</td>
                        <td>{v.purpose || '—'}</td>
                        <td><StatusBadge status={v.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
          <section className="scroll-card work-card">
            <div className="scroll-card-head">
              <h3>Decided visits</h3>
              <span className="muted sm">{decided.length}</span>
            </div>
            <div className="scroll-card-body">
              {decided.length === 0 ? <p className="muted">No decided visits yet</p> : (
                <table>
                  <thead>
                    <tr>
                      <th>Visitor</th>
                      <th>Flat</th>
                      <th>Purpose</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {decided.map((v) => (
                      <tr key={v.id}>
                        <td>{v.visitorName}</td>
                        <td>{v.residentName} · {v.flatNumber}</td>
                        <td>{v.purpose || '—'}</td>
                        <td><StatusBadge status={v.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>
      )}
    </AppLayout>
  );
}
