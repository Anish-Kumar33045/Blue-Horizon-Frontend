import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ConfirmDialog, ErrorBanner, LoadingBlock, PasswordInput, SuccessBanner, getErrorMessage } from '../../components/ui';

const empty = {
  fullName: '', email: '', phone: '', password: '', flatId: '', ownershipType: 'OWNER',
};

export default function ResidentsPage() {
  const [residents, setResidents] = useState([]);
  const [vacantFlats, setVacantFlats] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [nameQuery, setNameQuery] = useState('');
  const [typeQuery, setTypeQuery] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (nameQuery.trim()) params.name = nameQuery.trim();
      if (typeQuery) params.type = typeQuery;
      const [r, f] = await Promise.all([
        api.get('/api/admin/residents', { params }),
        api.get('/api/admin/flats', { params: { occupied: false } }),
      ]);
      setResidents(r.data);
      setVacantFlats(f.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [nameQuery, typeQuery]);

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({
      fullName: r.fullName || '',
      email: r.email || '',
      phone: r.phone || '',
      password: '',
      flatId: String(r.flatId),
      ownershipType: r.ownershipType || 'OWNER',
      currentFlatNumber: r.flatNumber,
      currentFlatId: r.flatId,
    });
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
        const payload = {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          ownershipType: form.ownershipType,
          flatId: Number(form.flatId),
        };
        if (form.password) payload.password = form.password;
        await api.put(`/api/admin/residents/${editId}`, payload);
        setSuccess('Resident updated');
      } else {
        await api.post('/api/admin/residents', {
          ...form,
          flatId: Number(form.flatId),
        });
        setSuccess('Resident created');
      }
      cancelEdit();
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/api/admin/residents/${deleteId}`);
      setDeleteId(null);
      setSuccess('Resident removed. Flat, parking, visitor history and service requests were cleared.');
      if (editId === deleteId) cancelEdit();
      load();
    } catch (err) {
      setError(getErrorMessage(err));
      setDeleteId(null);
    }
  };

  const flatOptions = [...vacantFlats];
  if (editId && form.currentFlatId && !flatOptions.some((f) => f.id === form.currentFlatId)) {
    flatOptions.unshift({ id: form.currentFlatId, flatNumber: form.currentFlatNumber });
  }

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Residents</h2>
        <p>Assign, update, or remove residents from flats</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form className="panel form-grid" onSubmit={onSubmit}>
        <label>Full name<input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label>
          Password
          <PasswordInput
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            minLength={editId ? undefined : 8}
            required={!editId}
            placeholder={editId ? 'Leave blank to keep current' : ''}
            id="resident-password"
          />
        </label>
        <label>
          Flat
          <select value={form.flatId} onChange={(e) => setForm({ ...form, flatId: e.target.value })} required>
            <option value="">Select flat</option>
            {flatOptions.map((f) => <option key={f.id} value={f.id}>{f.flatNumber}</option>)}
          </select>
        </label>
        <label>
          Type
          <select value={form.ownershipType} onChange={(e) => setForm({ ...form, ownershipType: e.target.value })}>
            <option value="OWNER">Owner</option>
            <option value="TENANT">Tenant</option>
          </select>
        </label>
        <div className="row gap">
          <button className="btn primary" type="submit">{editId ? 'Save changes' : 'Add resident'}</button>
          {editId && <button type="button" className="btn ghost" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      <div className="toolbar">
        <input
          placeholder="Search by name"
          value={nameQuery}
          onChange={(e) => setNameQuery(e.target.value)}
        />
        <select value={typeQuery} onChange={(e) => setTypeQuery(e.target.value)}>
          <option value="">All types</option>
          <option value="OWNER">Owner</option>
          <option value="TENANT">Tenant</option>
        </select>
      </div>

      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Flat</th>
                <th>Parking</th>
                <th>Type</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {residents.map((r) => (
                <tr key={r.id}>
                  <td>{r.fullName}</td>
                  <td>{r.email}</td>
                  <td>{r.flatNumber}</td>
                  <td>{r.parkingSlot}</td>
                  <td>{r.ownershipType}</td>
                  <td>
                    <div className="row gap">
                      <button type="button" className="btn ghost sm" onClick={() => startEdit(r)}>Edit</button>
                      <button type="button" className="btn danger sm" onClick={() => setDeleteId(r.id)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
              {residents.length === 0 && (
                <tr><td colSpan={6} className="muted">No residents match these filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Remove resident?"
        message="This permanently deletes the account, frees the flat and parking slot, and removes that resident's visitor and service request records."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </AppLayout>
  );
}
