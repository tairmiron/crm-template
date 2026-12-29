import React, { useState } from 'react';
import { listRows, saveRow } from '../data/api.js';
import { Dialog } from '../ui/Dialog.jsx';
import { Field, formReady, formatValue } from '../ui/Fields.jsx';
import Pagination from '../ui/Pagination.jsx';
import { useLoad } from '../ui/useLoad.js';

const FIELDS = [{ field: 'name', label: 'מה צריך לעשות', required: true }, { field: 'person', label: 'לקוח' }, { field: 'dueAt', label: 'עד מתי', type: 'date' }];

export default function TodayScreen({ title, onChanged }) {
  const [query, setQuery] = useState({ status: 'open', page: 1, pageSize: 10, sortBy: 'dueAt' });
  const [adding, setAdding] = useState(null);
  const [failed, setFailed] = useState('');
  const { data, loading, error, reload } = useLoad(() => listRows('tasks', query), JSON.stringify(query));
  const today = new Date().toLocaleDateString('en-CA');
  const done = query.status === 'done';
  const save = async (values) => {
    setFailed('');
    try {
      await saveRow('tasks', values);
      setAdding(null);
      if (values.id && data.rows.length === 1 && query.page > 1) setQuery({ ...query, page: query.page - 1 });
      else reload();
      onChanged();
    } catch (err) {
      setFailed(err?.message || 'השמירה נכשלה');
    }
  };
  return (
    <div className="page">
      <div className="page__head">
        <div><h1>{title || 'היום'}</h1><p>המשימות הפתוחות, לפי תאריך.</p></div>
        <button type="button" className="btn" onClick={() => setAdding({})}>משימה חדשה</button>
      </div>
      <div className="tabs" role="group" aria-label="סינון">
        {[['open', 'פתוחות'], ['done', 'בוצעו']].map(([value, label]) => <button key={value} type="button" className="tab" aria-pressed={query.status === value} onClick={() => setQuery({ ...query, status: value, page: 1 })}>{label}</button>)}
      </div>
      {(error || failed) && <div className="note note--error" role="alert">{error || failed} <button type="button" className="link" onClick={reload}>לנסות שוב</button></div>}
      {!data && loading && <p className="note" role="status">טוען…</p>}
      {data && !data.rows.length && <p className="note">{done ? 'עוד לא סומנו משימות שבוצעו.' : 'אין משימות פתוחות.'}</p>}
      <ul className="rows">
        {data?.rows.map((task) => (
          <li key={task.id}>
            <div>
              <strong>{task.name}</strong><small>{task.person}</small>
              {task.dueAt && <small className={!done && task.dueAt < today ? 'late' : ''}>{!done && task.dueAt < today ? 'באיחור, ' : ''}<bdi>{formatValue(task.dueAt, 'date')}</bdi></small>}
            </div>
            <button type="button" className="btn btn--ghost" aria-label={`${done ? 'החזרה לפתוחות' : 'סימון כבוצע'}: ${task.name}`} onClick={() => save({ id: task.id, status: done ? 'open' : 'done' })}>{done ? 'להחזיר' : 'בוצע'}</button>
          </li>
        ))}
      </ul>
      {data && <Pagination {...query} total={data.total} loading={loading} onPage={(page) => setQuery({ ...query, page })} onPageSize={(pageSize) => setQuery({ ...query, page: 1, pageSize })} />}
      {adding && (
        <Dialog title="משימה חדשה" onClose={() => setAdding(null)} onSave={() => save({ status: 'open', dueAt: today, ...adding })} isEnable={formReady(FIELDS, adding)}>
          <div className="form">{FIELDS.map((def) => <Field key={def.field} def={def} value={adding[def.field]} onChange={(value) => setAdding({ ...adding, [def.field]: value })} />)}{failed && <p className="form__error" role="alert">{failed}</p>}</div>
        </Dialog>
      )}
    </div>
  );
}
