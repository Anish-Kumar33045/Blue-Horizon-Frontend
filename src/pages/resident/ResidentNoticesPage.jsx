import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, getErrorMessage } from '../../components/ui';

export default function ResidentNoticesPage() {
  const [notices, setNotices] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/resident/notices')
      .then((res) => setNotices(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Notices</h2>
        <p>Announcements for residents</p>
      </div>
      <ErrorBanner message={error} />
      {loading ? <LoadingBlock /> : (
        <div className="notice-list">
          {notices.map((n) => (
            <article key={n.id} className="notice-item">
              <h3>{n.title}</h3>
              <p>{n.content}</p>
              <p className="muted sm">By {n.createdByName}</p>
            </article>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
