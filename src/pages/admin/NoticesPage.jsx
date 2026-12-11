import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ConfirmDialog, ErrorBanner, LoadingBlock, SuccessBanner, StatusBadge, getErrorMessage } from '../../components/ui';

const empty = { title: '', content: '', visibility: 'BOTH' };

export default function NoticesPage() {
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/api/admin/notices')
      .then((res) => setNotices(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editId) {
        await api.put(`/api/admin/notices/${editId}`, form);
        setSuccess('Notice updated');
      } else {
        await api.post('/api/admin/notices', form);
        setSuccess('Notice created');
      }
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const startEdit = (n) => {
    setEditId(n.id);
    setForm({ title: n.title, content: n.content, visibility: n.visibility });
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/api/admin/notices/${deleteId}`);
      setDeleteId(null);
      setSuccess('Notice deleted');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Notices</h2>
        <p>Control visibility for residents, staff, or both</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form className="panel form-grid" onSubmit={onSubmit}>
        <label className="full">Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
        <label className="full">Content<textarea rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required /></label>
        <label>
          Visibility
          <select value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}>
            <option value="RESIDENT">Resident</option>
            <option value="STAFF">Staff</option>
            <option value="BOTH">Both</option>
          </select>
        </label>
        <div className="row gap">
          <button className="btn primary" type="submit">{editId ? 'Update notice' : 'Publish notice'}</button>
          {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
        </div>
      </form>

      {loading ? <LoadingBlock /> : (
        <div className="notice-list">
          {notices.map((n) => (
            <article key={n.id} className="notice-item">
              <div className="row between">
                <h3>{n.title}</h3>
                <StatusBadge status={n.visibility} />
              </div>
              <p>{n.content}</p>
              <div className="row between muted sm">
                <span>By {n.createdByName}</span>
                <div className="row gap">
                  <button type="button" className="btn ghost sm" onClick={() => startEdit(n)}>Edit</button>
                  <button type="button" className="btn danger sm" onClick={() => setDeleteId(n.id)}>Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Delete notice?"
        message="This cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </AppLayout>
  );
}
