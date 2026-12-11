import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, SuccessBanner, getErrorMessage } from '../../components/ui';

const empty = { title: '', description: '', category: 'MAINTENANCE' };

export default function ResidentServiceRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/api/resident/service-requests')
      .then((res) => setRequests(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({ title: r.title, description: r.description, category: r.category });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm(empty);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editId) {
        await api.put(`/api/resident/service-requests/${editId}`, form);
        setSuccess('Service request updated');
      } else {
        await api.post('/api/resident/service-requests', form);
        setSuccess('Service request submitted');
      }
      cancelEdit();
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Service requests</h2>
        <p>Report issues in your flat or common areas. Open requests can be edited until staff is assigned.</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form className="panel form-grid" onSubmit={onSubmit}>
        <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
        <label>
          Category
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {['PLUMBING', 'ELECTRICAL', 'HOUSEKEEPING', 'SECURITY', 'MAINTENANCE', 'OTHER'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="full">Description<textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
        <div className="row gap">
          <button className="btn primary" type="submit">{editId ? 'Save changes' : 'Submit request'}</button>
          {editId && <button type="button" className="btn ghost" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Assigned staff</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.title}<div className="muted sm">{r.description}</div></td>
                  <td>{r.category}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>{r.assignedStaffName || '—'}</td>
                  <td>
                    {r.status === 'OPEN' && (
                      <button type="button" className="btn ghost sm" onClick={() => startEdit(r)}>Edit</button>
                    )}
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
