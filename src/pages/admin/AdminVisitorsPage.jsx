import { useEffect, useState } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/AppLayout';
import { ConfirmDialog, ErrorBanner, LoadingBlock, StatusBadge, SuccessBanner, formatDateTime, getErrorMessage } from '../../components/ui';

export default function AdminVisitorsPage() {
  const [visitors, setVisitors] = useState([]);
  const [flatNumber, setFlatNumber] = useState('');
  const [date, setDate] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [yearMonth, setYearMonth] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  const buildParams = (filters = {}) => {
    const params = {};
    const flatFilter = filters.flatNumber ?? flatNumber;
    const dayFilter = filters.date ?? date;
    const monthFilter = filters.yearMonth ?? yearMonth;
    const fromFilter = filters.fromDate ?? fromDate;
    const toFilter = filters.toDate ?? toDate;

    if (flatFilter.trim()) params.flatNumber = flatFilter.trim();
    if (dayFilter) {
      params.date = dayFilter;
    } else if (monthFilter) {
      params.yearMonth = monthFilter;
    } else {
      if (fromFilter) params.fromDate = fromFilter;
      if (toFilter) params.toDate = toFilter;
    }
    return params;
  };

  const load = (filters = {}) => {
    setLoading(true);
    setError('');
    const params = buildParams(filters);
    api.get('/api/admin/visitors', { params })
      .then((res) => setVisitors(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [date, fromDate, toDate, yearMonth]);

  const clearHistory = async () => {
    try {
      const params = buildParams();
      await api.delete('/api/admin/visitors', { params });
      setConfirmClear(false);
      setSuccess(Object.keys(params).length > 0 ? 'Filtered visitor history cleared' : 'Visitor history cleared');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
      setConfirmClear(false);
    }
  };

  return (
    <AppLayout>
      <div className="page-head">
        <h2>Visitor activity</h2>
        <p>Filter by flat, day, or month. Clear history when it is no longer needed.</p>
      </div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />
      <div className="toolbar">
        <input
          placeholder="Flat number"
          value={flatNumber}
          onChange={(e) => setFlatNumber(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') load(); }}
        />
        <label className="filter-date">Specific day<input type="date" value={date} onChange={(e) => { setDate(e.target.value); setYearMonth(''); setFromDate(''); setToDate(''); }} /></label>
        <label className="filter-date">Month<input type="month" value={yearMonth} onChange={(e) => { setYearMonth(e.target.value); setDate(''); }} /></label>
        <label className="filter-date">From<input type="date" value={fromDate} onChange={(e) => { setFromDate(e.target.value); setDate(''); }} /></label>
        <label className="filter-date">To<input type="date" value={toDate} onChange={(e) => { setToDate(e.target.value); setDate(''); }} /></label>
        <button type="button" className="btn ghost sm" onClick={load}>Search</button>
        <button
          type="button"
          className="btn ghost sm"
          onClick={() => {
            setFlatNumber('');
            setDate('');
            setFromDate('');
            setToDate('');
            setYearMonth('');
            load({
              flatNumber: '',
              date: '',
              fromDate: '',
              toDate: '',
              yearMonth: '',
            });
          }}
        >
          Clear filters
        </button>
        <button type="button" className="btn danger sm" onClick={() => setConfirmClear(true)}>Clear history</button>
      </div>
      {loading ? <LoadingBlock /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Visitor</th>
                <th>Resident</th>
                <th>Flat</th>
                <th>Purpose</th>
                <th>Status</th>
                <th>When</th>
                <th>Created by</th>
              </tr>
            </thead>
            <tbody>
              {visitors.map((v) => (
                <tr key={v.id}>
                  <td>{v.visitorName}<div className="muted sm">{v.visitorPhone}</div></td>
                  <td>{v.residentName}</td>
                  <td>{v.flatNumber}</td>
                  <td>{v.purpose || '—'}</td>
                  <td><StatusBadge status={v.status} /></td>
                  <td className="muted sm">{formatDateTime(v.createdAt)}</td>
                  <td>{v.createdByStaffName}</td>
                </tr>
              ))}
              {visitors.length === 0 && (
                <tr><td colSpan={7} className="muted">No visitor records match these filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={confirmClear}
        title="Clear visitor history?"
        message="This permanently deletes visitor requests matching the active filters. If no filters are active, all visitor requests are deleted."
        onConfirm={clearHistory}
        onCancel={() => setConfirmClear(false)}
      />
    </AppLayout>
  );
}
