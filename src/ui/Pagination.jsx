import React from 'react';

/** The total comes from the server. There is no "all rows": a long list is always read page by page. */
export default function Pagination({ page, pageSize, total, onPage, onPageSize, loading }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total ? (page - 1) * pageSize + 1 : 0;
  return (
    <div className="paging">
      <span>{total ? <>מציג <bdi>{from}</bdi> עד <bdi>{Math.min(page * pageSize, total)}</bdi> מתוך <bdi>{total}</bdi></> : 'אין תוצאות'}</span>
      <div className="paging__move">
        <button type="button" className="btn btn--ghost" disabled={loading || page <= 1} onClick={() => onPage(page - 1)}>הקודם</button>
        <span>עמוד <bdi>{page}</bdi> מתוך <bdi>{pages}</bdi></span>
        <button type="button" className="btn btn--ghost" disabled={loading || page >= pages} onClick={() => onPage(page + 1)}>הבא</button>
      </div>
      <label>שורות בעמוד <select value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))}>{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select></label>
    </div>
  );
}
