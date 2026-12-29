import React from 'react';

/** One form field from a definition in screens/lists.js. */
export function Field({ def, value, onChange }) {
  const { label, type = 'text', options, required } = def;
  if (type === 'check') {
    return <label className="field field--check"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /><span>{label}</span></label>;
  }
  const props = { value: value ?? '', onChange: (e) => onChange(e.target.value), required };
  const ltr = ['tel', 'email', 'money', 'number'].includes(type);
  return (
    <label className={`field${type === 'textarea' ? ' field--wide' : ''}`}>
      <span>{label}{required ? ' *' : ''}</span>
      {type === 'textarea' && <textarea rows={3} maxLength={2000} {...props} />}
      {type === 'select' && <select {...props}><option value="">בחירה</option>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>}
      {!['textarea', 'select'].includes(type) && (
        <input
          type={{ money: 'number', number: 'number', tel: 'tel', email: 'email', date: 'date', time: 'time' }[type] || 'text'}
          min={type === 'money' ? 0 : undefined} step={type === 'money' ? '0.01' : undefined} maxLength={200} dir={ltr ? 'ltr' : undefined} {...props}
        />
      )}
    </label>
  );
}

/** The form is complete: required fields are filled and the numbers are numbers. */
export const formReady = (fields, values) => fields.every(({ field, type, required }) => {
  const value = String(values[field] ?? '').trim();
  if (!value) return !required;
  if (type === 'tel') return value.replace(/\D/g, '').length >= 9;
  if (type === 'email') return /^\S+@\S+\.\S+$/.test(value);
  if (type === 'money' || type === 'number') return Number(value) >= 0;
  return true;
});

/** Numbers leave the form as numbers. */
export const formValues = (fields, values) => ({
  ...values,
  ...Object.fromEntries(fields.filter((f) => ['money', 'number'].includes(f.type) && String(values[f.field] ?? '') !== '').map((f) => [f.field, Number(values[f.field])])),
});

export function formatValue(value, type) {
  if (value === undefined || value === null || value === '') return '—';
  if (type === 'money') return `₪${Number(value).toLocaleString('he-IL')}`;
  if (type === 'date') return String(value).slice(0, 10).split('-').reverse().join('/');
  if (type === 'check') return value ? 'כן' : 'לא';
  return String(value);
}
