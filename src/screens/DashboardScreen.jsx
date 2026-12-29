import React from 'react';
import { getDashboard } from '../data/api.js';
import { useLoad } from '../ui/useLoad.js';

function Bars({ rows, money }) {
  const top = Math.max(...rows.map(([, value]) => value), 1);
  return <dl className="bars">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><i style={{ width: `${(value / top) * 100}%` }} /></dd><dd><bdi>{money ? `₪${value.toLocaleString('he-IL')}` : value}</bdi></dd></div>)}</dl>;
}

export default function DashboardScreen({ title }) {
  const { data, error, reload } = useLoad(getDashboard, 'dashboard');
  return (
    <div className="page">
      <div className="page__head"><div><h1>{title || 'דשבורד'}</h1><p>המספרים המרכזיים של העסק.</p></div></div>
      {error && <div className="note note--error" role="alert">{error} <button type="button" className="link" onClick={reload}>לנסות שוב</button></div>}
      {!data && !error && <p className="note" role="status">טוען…</p>}
      {data && (
        <>
          <div className="cards">{data.numbers.map(([label, value]) => <div key={label} className="card"><span>{label}</span><strong><bdi>{value}</bdi></strong></div>)}</div>
          <div className="two">
            <section><h2>הכנסות לפי חודש</h2><Bars rows={data.income} money /></section>
            <section><h2>לידים לפי מקור</h2><Bars rows={data.sources} /></section>
          </div>
        </>
      )}
    </div>
  );
}
