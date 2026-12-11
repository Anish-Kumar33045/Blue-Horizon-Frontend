import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, getErrorMessage } from '../../components/ui';

export default function StaffProfilePage() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/staff/profile')
      .then((res) => setProfile(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Profile</h2>
        <p>Your staff account</p>
      </div>
      <ErrorBanner message={error} />
      {loading ? <LoadingBlock /> : profile && (
        <div className="panel detail-grid">
          <div><span>Name</span><strong>{profile.fullName}</strong></div>
          <div><span>Email</span><strong>{profile.email}</strong></div>
          <div><span>Phone</span><strong>{profile.phone || '—'}</strong></div>
          <div><span>Department</span><strong>{profile.department}</strong></div>
          <div><span>Designation</span><strong>{profile.designation}</strong></div>
          <div><span>Join date</span><strong>{profile.joinDate}</strong></div>
        </div>
      )}
    </AppLayout>
  );
}
