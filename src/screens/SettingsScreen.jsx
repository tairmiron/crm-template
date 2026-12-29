import React, { useEffect, useState } from 'react';
import { getSettings, saveSettings } from '../data/api.js';
import { Field, formReady } from '../ui/Fields.jsx';
import { useLoad } from '../ui/useLoad.js';

const FIELDS = [
  { field: 'businessName', label: 'שם העסק', required: true }, { field: 'phone', label: 'טלפון', type: 'tel' },
  { field: 'email', label: 'מייל', type: 'email' }, { field: 'messagesOn', label: 'שליחת הודעות ללקוחות פעילה', type: 'check' },
];

export default function SettingsScreen({ title }) {
  const { data, error, reload } = useLoad(getSettings, 'settings');
  const [values, setValues] = useState(null);
  const [state, setState] = useState('');
  useEffect(() => { if (data) setValues(data); }, [data]);
  const save = async (event) => {
    event.preventDefault();
    setState('saving');
    try {
      const { team, ...own } = values;
      await saveSettings(own);
      setState('saved');
    } catch { setState('failed'); }
  };
  return (
    <div className="page">
      <div className="page__head"><div><h1>{title || 'הגדרות'}</h1><p>פרטי העסק והצוות.</p></div></div>
      {error && <div className="note note--error" role="alert">{error} <button type="button" className="link" onClick={reload}>לנסות שוב</button></div>}
      {!values && !error && <p className="note" role="status">טוען…</p>}
      {values && (
        <>
          <form className="form" style={{ maxWidth: 640 }} onSubmit={save} noValidate>
            {FIELDS.map((def) => <Field key={def.field} def={def} value={values[def.field]} onChange={(value) => { setState(''); setValues({ ...values, [def.field]: value }); }} />)}
            <div className="field--wide">
              <button type="submit" className="btn" disabled={state === 'saving' || !formReady(FIELDS, values)}>{state === 'saving' ? 'שומר…' : 'שמירה'}</button>
              <span role="status" style={{ marginInlineStart: 12 }}>{state === 'saved' && 'נשמר'}{state === 'failed' && 'השמירה נכשלה. אפשר לנסות שוב.'}</span>
            </div>
          </form>
          <h2>צוות</h2>
          <ul className="rows" style={{ maxWidth: 640 }}>{values.team.map((person) => <li key={person.name}><strong>{person.name}</strong><span>{person.role}</span></li>)}</ul>
        </>
      )}
    </div>
  );
}
