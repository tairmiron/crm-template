import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getRow } from '../data/api.js';
import { formatValue } from '../ui/Fields.jsx';
import { useLoad } from '../ui/useLoad.js';
import { Status } from './ListScreen.jsx';
import RowDialog from './RowDialog.jsx';

/** The tabs of a card. Give a tab `render: (row) => <Component />` to connect it. */
const TABS = [
  { id: 'details', label: 'פרטים' },
  { id: 'meetings', label: 'פגישות' },
  { id: 'payments', label: 'תשלומים' },
  { id: 'files', label: 'מסמכים' },
  { id: 'history', label: 'היסטוריה' },
];

export default function PersonScreen({ category, title }) {
  const { list } = category;
  const { rowId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('details');
  const [editing, setEditing] = useState(false);
  const { data: row, loading, error, reload } = useLoad(() => getRow(list.resource, rowId), `${list.resource}/${rowId}`);
  const back = <button type="button" className="link" onClick={() => navigate(`/${category.id}`)}>חזרה אל {title || list.title}</button>;
  if (error) return <div className="page">{back}<p className="note note--error" role="alert">{error}</p></div>;
  if (!row) return <div className="page">{back}{loading && <p className="note" role="status">טוען…</p>}</div>;
  const current = TABS.find((item) => item.id === tab);
  return (
    <div className="page">
      {back}
      <div className="page__head">
        <div><h1>{row.name}</h1><p><bdi>{row.phone}</bdi> · <bdi>{row.email || 'אין מייל'}</bdi></p><p><Status list={list} value={row.status} /></p></div>
        <button type="button" className="btn" onClick={() => setEditing(true)}>עריכת פרטים</button>
      </div>
      <div className="tabs" role="group" aria-label="חלקי הכרטיס" style={{ marginBottom: 20 }}>
        {TABS.map((item) => <button key={item.id} type="button" className="tab" aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>{item.label}</button>)}
      </div>
      {tab === 'details' && (
        <dl className="facts">
          {list.fields.filter((def) => def.field !== 'status').map((def) => <div key={def.field}><dt>{def.label}</dt><dd><bdi>{formatValue(row[def.field], def.type)}</bdi></dd></div>)}
        </dl>
      )}
      {tab !== 'details' && (current.render ? current.render(row) : <div className="empty"><strong>{current.label}</strong><span>הלשונית מוכנה לחיבור.</span></div>)}
      {editing && <RowDialog list={list} row={row} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); reload(); }} />}
    </div>
  );
}
