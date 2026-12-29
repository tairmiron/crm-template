import React from 'react';

/** A category that is waiting for its content. */
export default function EmptyScreen({ category, title }) {
  return (
    <div className="page">
      <div className="page__head"><div><h1>{title || category.label}</h1></div></div>
      <div className="empty"><strong>הקטגוריה מוכנה לחיבור</strong><span>כאן יופיע התוכן של "{title || category.label}".</span></div>
    </div>
  );
}
