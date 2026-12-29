import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteRow, listRows } from '../data/api.js';
import { ConfirmDialog } from '../ui/Dialog.jsx';
import { formatValue } from '../ui/Fields.jsx';
import Pagination from '../ui/Pagination.jsx';
import { useLoad } from '../ui/useLoad.js';
import RowDialog from './RowDialog.jsx';
import { statusLabel } from './lists.js';

const TONES = { late: 'warn', open: 'warn', new: 'warn', waiting: 'warn', lost: 'quiet', ended: 'quiet', off: 'quiet', draft: 'quiet', cancelled: 'quiet' };
export const Status = ({ list, value }) => <span className="pill" data-tone={TONES[value]}>{statusLabel(list, value)}</span>;

/** One screen for every list: search, tabs, sorting, pages, add, edit and delete. */
export default function ListScreen({ category, title }) {
  const { list } = category;
  const navigate = useNavigate();
  const [typed, setTyped] = useState('');
  const [query, setQuery] = useState({ page: 1, pageSize: 10, search: '', status: '', sortBy: '', sortDir: 'asc' });
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [failed, setFailed] = useState('');
  const { data, loading, error, reload } = useLoad(() => listRows(list.resource, query), JSON.stringify(query));
  const change = (next) => setQuery((old) => ({ ...old, page: 1, ...next }));

  // Searches after the typing stops, not on every letter.
  useEffect(() => {
    if (typed === query.search) return undefined;
    const timer = setTimeout(() => change({ search: typed }), 400);
    return () => clearTimeout(timer);
  }, [typed, query.search]);

  const remove = async () => {
    const row = removing;
    setRemoving(null);
    setFailed('');
    try {
      await deleteRow(list.resource, row.id);
      if (data.rows.length === 1 && query.page > 1) change({ page: query.page - 1 });
      else reload();
    } catch (err) {
      setFailed(err?.message || 'המחיקה נכשלה');
    }
  };
  const sort = (field) => change({ sortBy: field, sortDir: query.sortBy === field && query.sortDir === 'asc' ? 'desc' : 'asc' });
  const rows = data?.rows || [];

  return (
    <div className="page">
      <div className="page__head">
        <div><h1>{title || list.title}</h1><p>{list.subtitle}</p></div>
        <button type="button" className="btn" onClick={() => setEditing({})}>{list.newLabel}</button>
      </div>
      <div className="toolbar">
        <div className="tabs" role="group" aria-label="סינון">
          {[{ value: '', label: 'הכל' }, ...list.tabs].map((tab) => (
            <button key={tab.value} type="button" className="tab" aria-pressed={query.status === tab.value} onClick={() => change({ status: tab.value })}>
              {tab.label}{data ? ` (${(tab.value ? data.counts[tab.value] : data.countAll) || 0})` : ''}
            </button>
          ))}
        </div>
        <input type="search" placeholder="חיפוש" aria-label="חיפוש" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </div>

      {failed && <p className="note note--error" role="alert">{failed}</p>}
      {error && <div className="note note--error" role="alert">{error} <button type="button" className="link" onClick={reload}>לנסות שוב</button></div>}
      {!data && loading && <p className="note" role="status">טוען…</p>}
      {data && !rows.length && !error && <p className="note">{query.search || query.status ? 'לא נמצאו תוצאות. אפשר לשנות את החיפוש או את הסינון.' : `עוד אין כאן כלום. מתחילים עם "${list.newLabel}".`}</p>}
      {rows.length > 0 && (
        <div className={`table__wrap${loading ? ' is-loading' : ''}`} aria-busy={loading}>
          <table className="table">
            <thead>
              <tr>
                {list.columns.map((col) => (
                  <th key={col.field} aria-sort={query.sortBy === col.field ? (query.sortDir === 'asc' ? 'ascending' : 'descending') : undefined}>
                    <button type="button" onClick={() => sort(col.field)}>{col.label}{query.sortBy === col.field ? (query.sortDir === 'asc' ? ' ▲' : ' ▼') : ''}</button>
                  </th>
                ))}
                <th>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {list.columns.map((col, i) => (
                    <td key={col.field} data-label={col.label}>
                      {i === 0 && list.opens && <button type="button" className="link" onClick={() => navigate(`/${category.id}/${row.id}`)}>{row[col.field]}</button>}
                      {i === 0 && !list.opens && <strong>{row[col.field]}</strong>}
                      {i > 0 && col.type === 'status' && <Status list={list} value={row[col.field]} />}
                      {i > 0 && col.type !== 'status' && <bdi>{formatValue(row[col.field], col.type)}</bdi>}
                    </td>
                  ))}
                  <td className="table__actions">
                    <button type="button" className="link" aria-label={`עריכת ${row.name}`} onClick={() => setEditing(row)}>עריכה</button>
                    <button type="button" className="link link--danger" aria-label={`מחיקת ${row.name}`} onClick={() => setRemoving(row)}>מחיקה</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={query.page} pageSize={query.pageSize} total={data.total} loading={loading} onPage={(page) => change({ page })} onPageSize={(pageSize) => change({ pageSize })} />}

      {editing && <RowDialog list={list} row={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      <ConfirmDialog open={!!removing} title={`מחיקת ${list.one}`} content={`למחוק את "${removing?.name}"?`} confirmText="מחיקה" danger onConfirm={remove} onCancel={() => setRemoving(null)} />
    </div>
  );
}
