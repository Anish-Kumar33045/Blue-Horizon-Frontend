import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, getErrorMessage } from '../../components/ui';

export default function ParkingPage() {
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/parking')
      .then((res) => setSlots(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Parking</h2>
        <p>One slot per flat (e.g. A101 → PA101)</p>
      </div>
      <ErrorBanner message={error} />
      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Slot</th>
                <th>Flat</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {slots.map((s) => (
                <tr key={s.id}>
                  <td>{s.slotNumber}</td>
                  <td>{s.flatNumber}</td>
                  <td><StatusBadge status={s.occupied ? 'OCCUPIED' : 'VACANT'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
