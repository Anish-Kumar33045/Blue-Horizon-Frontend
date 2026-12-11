import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, SuccessBanner, getErrorMessage } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

const NEXT = {
  ASSIGNED: 'IN_PROGRESS',
  IN_PROGRESS: 'COMPLETED',
};

export default function StaffServiceRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [flatNumber, setFlatNumber] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (filters = {}) => {
    setLoading(true);
    const params = {};
    const flatFilter = filters.flatNumber ?? flatNumber;
    const fromFilter = filters.fromDate ?? fromDate;
    const toFilter = filters.toDate ?? toDate;
    if (flatFilter.trim()) params.flatNumber = flatFilter.trim();
    if (fromFilter) params.fromDate = fromFilter;
    if (toFilter) params.toDate = toFilter;
    api.get('/api/staff/service-requests', { params })
      .then((res) => setRequests(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user && !user.gateSecurity) load();
  }, [user]);

  if (user?.gateSecurity) {
    return <Navigate to="/staff/visitors" replace />;
  }

  const advance = async (id, status) => {
    setError('');
    setSuccess('');
    try {
      await api.patch(`/api/staff/service-requests/${id}/status`, { status });
      setSuccess(`Updated to ${status}`);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Assigned work</h2>
        <p>Filter your work by flat and date, then update status along the approved workflow</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />
      <div className="toolbar">
        <input
          placeholder="Flat number"
          value={flatNumber}
          onChange={(e) => setFlatNumber(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') load(); }}
        />
        <label className="filter-date">From<input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></label>
        <label className="filter-date">To<input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} /></label>
        <button type="button" className="btn ghost sm" onClick={load}>Search</button>
        <button
          type="button"
          className="btn ghost sm"
          onClick={() => {
            setFlatNumber('');
            setFromDate('');
            setToDate('');
            load({ flatNumber: '', fromDate: '', toDate: '' });
          }}
        >
          Clear
        </button>
      </div>
      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Flat</th>
                <th>Category</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.title}<div className="muted sm">{r.description}</div></td>
                  <td>{r.flatNumber}</td>
                  <td>{r.category}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    {NEXT[r.status] ? (
                      <button type="button" className="btn primary sm" onClick={() => advance(r.id, NEXT[r.status])}>
                        Mark {NEXT[r.status]}
                      </button>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
