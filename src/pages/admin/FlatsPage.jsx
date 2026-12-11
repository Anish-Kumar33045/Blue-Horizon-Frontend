import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ErrorBanner, LoadingBlock, StatusBadge, getErrorMessage } from '../../components/ui';

export default function FlatsPage() {
  const [flats, setFlats] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [blockId, setBlockId] = useState('');
  const [occupied, setOccupied] = useState('');
  const [floor, setFloor] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = {};
    if (blockId) params.blockId = blockId;
    if (occupied !== '') params.occupied = occupied === 'true';
    if (floor !== '') params.floor = Number(floor);
    Promise.all([
      api.get('/api/admin/flats', { params }),
      api.get('/api/admin/blocks'),
    ])
      .then(([flatsRes, blocksRes]) => {
        setFlats(flatsRes.data);
        setBlocks(blocksRes.data);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [blockId, occupied, floor]);

  const maxFloors = blocks.reduce((max, b) => Math.max(max, b.totalFloors || 0), 10);
  const floors = Array.from({ length: maxFloors }, (_, i) => i + 1);

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Flats</h2>
        <p>200 units across blocks A–D</p>
      </div>
      <div className="toolbar">
        <select value={blockId} onChange={(e) => setBlockId(e.target.value)}>
          <option value="">All blocks</option>
          {blocks.map((b) => <option key={b.id} value={b.id}>Block {b.name}</option>)}
        </select>
        <select value={floor} onChange={(e) => setFloor(e.target.value)}>
          <option value="">All floors</option>
          {floors.map((n) => <option key={n} value={n}>Floor {n}</option>)}
        </select>
        <select value={occupied} onChange={(e) => setOccupied(e.target.value)}>
          <option value="">All statuses</option>
          <option value="true">Occupied</option>
          <option value="false">Vacant</option>
        </select>
      </div>
      <ErrorBanner message={error} />
      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Flat</th>
                <th>Block</th>
                <th>Floor</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {flats.map((f) => (
                <tr key={f.id}>
                  <td>{f.flatNumber}</td>
                  <td>{f.blockName}</td>
                  <td>{f.floor}</td>
                  <td>{f.flatType === 'TWO_BHK' ? '2BHK' : '3BHK'}</td>
                  <td><StatusBadge status={f.occupied ? 'OCCUPIED' : 'VACANT'} /></td>
                </tr>
              ))}
              {flats.length === 0 && (
                <tr><td colSpan={5} className="muted">No flats match these filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
