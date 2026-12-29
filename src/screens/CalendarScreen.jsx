import React, { useState } from 'react';
import { listRows } from '../data/api.js';
import { formatValue } from '../ui/Fields.jsx';
import { useLoad } from '../ui/useLoad.js';
import RowDialog from './RowDialog.jsx';

const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const iso = (date) => date.toLocaleDateString('en-CA');
const weekDay = (weeks, day) => { const d = new Date(); d.setDate(d.getDate() - d.getDay() + weeks * 7 + day); return iso(d); };

/** Reads only the week on the screen. */
export default function CalendarScreen({ category, title }) {
  const { list } = category;
  const [weeks, setWeeks] = useState(0);
  const [editing, setEditing] = useState(null);
  const days = DAYS.map((name, i) => ({ name, date: weekDay(weeks, i) }));
  const { data, loading, error, reload } = useLoad(() => listRows(list.resource, { from: days[0].date, to: days[6].date, sortBy: 'time', pageSize: 200 }), days[0].date);
  return (
    <div className="page">
      <div className="page__head">
        <div><h1>{title || list.title}</h1><p><bdi>{formatValue(days[0].date, 'date')}</bdi> עד <bdi>{formatValue(days[6].date, 'date')}</bdi></p></div>
        <button type="button" className="btn" onClick={() => setEditing({ date: iso(new Date()) })}>{list.newLabel}</button>
      </div>
      <div className="toolbar"><div className="tabs">
        <button type="button" className="tab" onClick={() => setWeeks(weeks - 1)}>שבוע קודם</button>
        <button type="button" className="tab" aria-pressed={weeks === 0} onClick={() => setWeeks(0)}>השבוע</button>
        <button type="button" className="tab" onClick={() => setWeeks(weeks + 1)}>שבוע הבא</button>
      </div></div>
      {error && <div className="note note--error" role="alert">{error} <button type="button" className="link" onClick={reload}>לנסות שוב</button></div>}
      {!data && loading && <p className="note" role="status">טוען…</p>}
      {data && (
        <div className={`week${loading ? ' is-loading' : ''}`} aria-busy={loading}>
          {days.map((day) => {
            const slots = data.rows.filter((row) => row.date === day.date);
            return (
              <section key={day.date} data-today={day.date === iso(new Date())}>
                <h2>{day.name} <bdi>{day.date.slice(8)}/{day.date.slice(5, 7)}</bdi></h2>
                {slots.map((row) => <button key={row.id} type="button" className="slot" data-off={row.status === 'cancelled'} onClick={() => setEditing(row)}><b><bdi>{row.time}</bdi> {row.name}</b>{row.kind}</button>)}
                {!slots.length && <small>אין תורים</small>}
              </section>
            );
          })}
        </div>
      )}
      {editing && <RowDialog list={list} row={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </div>
  );
}
