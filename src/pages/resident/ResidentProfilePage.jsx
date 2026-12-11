import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, getErrorMessage } from '../../components/ui';

export default function ResidentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/resident/profile')
      .then((res) => setProfile(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="page-head">
        <h2>My flat</h2>
        <p>Your unit and parking assignment</p>
      </div>
      <ErrorBanner message={error} />
      {loading ? <LoadingBlock /> : profile && (
        <div className="panel detail-grid">
          <div><span>Name</span><strong>{profile.fullName}</strong></div>
          <div><span>Email</span><strong>{profile.email}</strong></div>
          <div><span>Phone</span><strong>{profile.phone || '—'}</strong></div>
          <div><span>Flat</span><strong>{profile.flatNumber}</strong></div>
          <div><span>Block</span><strong>{profile.blockName}</strong></div>
          <div><span>Parking</span><strong>{profile.parkingSlot || '—'}</strong></div>
          <div><span>Ownership</span><strong>{profile.ownershipType}</strong></div>
          <div><span>Move-in</span><strong>{profile.moveInDate}</strong></div>
        </div>
      )}
    </AppLayout>
  );
}
