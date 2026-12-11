import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ConfirmDialog, ErrorBanner, LoadingBlock, PasswordInput, SuccessBanner, StatusBadge, getErrorMessage } from '../../components/ui';

const DEPARTMENTS = ['Plumbing', 'Electricity', 'Housekeeping', 'Security', 'Maintenance', 'Others'];

const empty = {
  fullName: '', email: '', phone: '', password: '', department: 'Plumbing', designation: '',
};

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [deactivateId, setDeactivateId] = useState(null);
  const [activateId, setActivateId] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/api/admin/staff')
      .then((res) => setStaff(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/api/admin/staff', form);
      setForm(empty);
      setSuccess('Staff member created successfully.');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const confirmDeactivate = async () => {
    try {
      await api.delete(`/api/admin/staff/${deactivateId}`);
      setDeactivateId(null);
      setSuccess('Staff member deactivated. They will no longer be able to sign in.');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
      setDeactivateId(null);
    }
  };

  const confirmActivate = async () => {
    try {
      await api.patch(`/api/admin/staff/${activateId}/activate`);
      setActivateId(null);
      setSuccess('Staff member reactivated. They can now sign in again.');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
      setActivateId(null);
    }
  };

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Staff</h2>
        <p>
          Manage staff members and their departments. Use department <strong>Security</strong> or a
          designation containing "Gate" for gate officers — only they can send visitor requests.
        </p>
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
            minLength={8}
            required
            id="staff-password"
          />
        </label>
        <label>
          Department
          <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label>Designation<input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} required /></label>
        <button className="btn primary" type="submit">Add staff</button>
      </form>

      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Type</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id}>
                  <td>{s.fullName}</td>
                  <td>{s.email}</td>
                  <td>{s.department}</td>
                  <td>{s.designation}</td>
                  <td>{s.gateSecurity ? 'Gate security' : 'Operations'}</td>
                  <td><StatusBadge status={s.active ? 'ACTIVE' : 'INACTIVE'} /></td>
                  <td>
                    <div className="row gap">
                      {s.active ? (
                        <button
                          type="button"
                          className="btn danger sm"
                          onClick={() => setDeactivateId(s.id)}
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn primary sm"
                          onClick={() => setActivateId(s.id)}
                        >
                          Activate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {staff.length === 0 && (
                <tr><td colSpan={7} className="muted">No staff members found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deactivateId}
        title="Deactivate staff member?"
        message="This account will be suspended. The staff member will see a deactivation message if they attempt to sign in."
        onConfirm={confirmDeactivate}
        onCancel={() => setDeactivateId(null)}
      />

      <ConfirmDialog
        open={!!activateId}
        title="Reactivate staff member?"
        message="This will restore their access. They will be able to sign in again immediately."
        onConfirm={confirmActivate}
        onCancel={() => setActivateId(null)}
      />
    </AppLayout>
  );
}
