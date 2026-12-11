import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, SuccessBanner, formatDateTime, getErrorMessage } from '../../components/ui';

// Maps service category (from backend enum) to staff department name (case-insensitive contains)
const CATEGORY_TO_DEPT = {
  PLUMBING: 'plumbing',
  ELECTRICAL: 'electric',
  HOUSEKEEPING: 'housekeeping',
  SECURITY: 'security',
  MAINTENANCE: 'maintenance',
  OTHER: 'others',
};

// Human-friendly department label shown to the admin
const CATEGORY_LABEL = {
  PLUMBING: 'Plumbing',
  ELECTRICAL: 'Electricity',
  HOUSEKEEPING: 'Housekeeping',
  SECURITY: 'Security',
  MAINTENANCE: 'Maintenance',
  OTHER: 'Others',
};

function staffForCategory(allStaff, category) {
  const keyword = CATEGORY_TO_DEPT[category] || '';
  return allStaff.filter(
    (s) => s.active && !s.gateSecurity && s.department.toLowerCase().includes(keyword),
  );
}

export default function AdminServiceRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [staff, setStaff] = useState([]);
  const [assignMap, setAssignMap] = useState({});
  const [staffId, setStaffId] = useState('');
  const [flatNumber, setFlatNumber] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  // All active non-gate workers (used in the filter bar only)
  const workers = staff.filter((x) => x.active && !x.gateSecurity);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (staffId) params.staffId = staffId;
      if (flatNumber.trim()) params.flatNumber = flatNumber.trim();
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;
      const [r, s] = await Promise.all([
        api.get('/api/admin/service-requests', { params }),
        api.get('/api/admin/staff'),
      ]);
      setRequests(r.data);
      setStaff(s.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [staffId, fromDate, toDate]);

  const assign = async (id) => {
    setError('');
    setSuccess('');
    try {
      await api.post(`/api/admin/service-requests/${id}/assign`, {
        staffId: Number(assignMap[id]),
      });
      setSuccess('Request assigned successfully.');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Service requests</h2>
        <p>Filter work by staff, flat, and date, then assign open tickets to the matching department.</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />
      <div className="toolbar">
        <select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
          <option value="">All workers</option>
          {workers.map((s) => <option key={s.id} value={s.id}>{s.fullName}</option>)}
        </select>
        <input
          placeholder="Flat number"
          value={flatNumber}
          onChange={(e) => setFlatNumber(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') load(); }}
        />
        <label className="filter-date">From<input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></label>
        <label className="filter-date">To<input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} /></label>
        <button type="button" className="btn ghost sm" onClick={load}>Search</button>
      </div>
      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Flat</th>
                <th>Created</th>
                <th>Status</th>
                <th>Assigned to</th>
                <th>Assign</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => {
                const eligible = staffForCategory(staff, r.category);
                const deptLabel = CATEGORY_LABEL[r.category] || r.category;
                return (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.title}</strong>
                      <div className="muted sm">{r.description}</div>
                    </td>
                    <td>
                      <span className="dept-tag">{deptLabel}</span>
                    </td>
                    <td>{r.flatNumber}</td>
                    <td className="muted sm">{formatDateTime(r.createdAt)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{r.assignedStaffName || '—'}</td>
                    <td>
                      {(r.status === 'OPEN' || r.status === 'ASSIGNED') && (
                        <div className="inline-assign">
                          {eligible.length === 0 ? (
                            <span className="muted sm" style={{ fontStyle: 'italic' }}>
                              No active {deptLabel} staff
                            </span>
                          ) : (
                            <>
                              <select
                                value={assignMap[r.id] || ''}
                                onChange={(e) => setAssignMap({ ...assignMap, [r.id]: e.target.value })}
                              >
                                <option value="">{deptLabel} staff…</option>
                                {eligible.map((s) => (
                                  <option key={s.id} value={s.id}>{s.fullName}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                className="btn primary sm"
                                onClick={() => assign(r.id)}
                                disabled={!assignMap[r.id]}
                              >
                                Assign
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {requests.length === 0 && (
                <tr><td colSpan={7} className="muted">No service requests match these filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
