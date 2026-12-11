import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, SuccessBanner, getErrorMessage } from '../../components/ui';

export default function ResidentVisitorsPage() {
  const [visitors, setVisitors] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/api/resident/visitors')
      .then((res) => setVisitors(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const decide = async (id, decision) => {
    setError('');
    setSuccess('');
    try {
      await api.post(`/api/resident/visitors/${id}/decide`, { decision });
      setSuccess(`Visitor ${decision.toLowerCase()}`);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Visitor requests</h2>
        <p>Accept or deny guests waiting at the gate</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />
      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Visitor</th>
                <th>Purpose</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visitors.map((v) => (
                <tr key={v.id}>
                  <td>{v.visitorName}<div className="muted sm">{v.visitorPhone}</div></td>
                  <td>{v.purpose || '—'}</td>
                  <td><StatusBadge status={v.status} /></td>
                  <td>
                    {v.status === 'PENDING' ? (
                      <div className="row gap">
                        <button type="button" className="btn primary sm" onClick={() => decide(v.id, 'ACCEPTED')}>Accept</button>
                        <button type="button" className="btn danger sm" onClick={() => decide(v.id, 'DENIED')}>Deny</button>
                      </div>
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
