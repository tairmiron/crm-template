import React, { useState } from 'react';
import { saveRow } from '../data/api.js';
import { Dialog } from '../ui/Dialog.jsx';
import { Field, formReady, formValues } from '../ui/Fields.jsx';

/** A new row or an edit. What was typed stays when the save fails. */
export default function RowDialog({ list, row, onClose, onSaved }) {
  const [values, setValues] = useState(() => ({ status: list.tabs[0]?.value, ...row }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await saveRow(list.resource, formValues(list.fields, values));
      onSaved();
    } catch (err) {
      setError(err?.message || 'השמירה נכשלה. אפשר לנסות שוב.');
      setSaving(false);
    }
  };
  return (
    <Dialog
      title={row?.id ? `עריכה: ${row.name}` : list.newLabel} onClose={() => !saving && onClose()} onSave={save}
      isEnable={!saving && formReady(list.fields, values)} confirmText={saving ? 'שומר…' : 'שמירה'}
    >
      <div className="form">
        {list.fields.map((def) => <Field key={def.field} def={def} value={values[def.field]} onChange={(value) => setValues((old) => ({ ...old, [def.field]: value }))} />)}
        {error && <p className="form__error" role="alert">{error}</p>}
      </div>
    </Dialog>
  );
}
