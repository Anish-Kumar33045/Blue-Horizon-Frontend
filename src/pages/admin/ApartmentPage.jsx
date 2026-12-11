import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, SuccessBanner, LoadingBlock, getErrorMessage } from '../../components/ui';

export default function ApartmentPage() {
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/apartment')
      .then((res) => setForm(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const { data } = await api.put('/api/admin/apartment', form);
      setForm(data);
      setSuccess('Apartment details updated');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <AppLayout><LoadingBlock /></AppLayout>;

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Apartment</h2>
        <p>Manage Blue Horizon information</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />
      {form && (
        <form className="panel form-grid" onSubmit={onSubmit}>
          <label>Name<input name="name" value={form.name || ''} onChange={onChange} required /></label>
          <label>Address<input name="address" value={form.address || ''} onChange={onChange} /></label>
          <label>Contact phone<input name="contactPhone" value={form.contactPhone || ''} onChange={onChange} /></label>
          <label>Contact email<input name="contactEmail" value={form.contactEmail || ''} onChange={onChange} /></label>
          <label className="full">Description<textarea name="description" value={form.description || ''} onChange={onChange} rows={4} /></label>
          <button className="btn primary" type="submit">Save changes</button>
        </form>
      )}
    </AppLayout>
  );
}
