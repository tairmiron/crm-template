import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled])';

/** Keeps the focus inside, closes with Escape, and gives the focus back when it closes. */
export function Dialog({ title, onClose, onSave, isEnable = true, confirmText = 'שמירה', cancelText = 'ביטול', danger = false, children }) {
  const titleId = useId();
  const box = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const before = document.activeElement;
    const inside = () => [...box.current.querySelectorAll(FOCUSABLE)];
    (inside().find((el) => !el.classList.contains('dialog__x')) || box.current).focus();
    const onKey = (event) => {
      if (event.key === 'Escape') { event.stopPropagation(); close.current(); return; }
      if (event.key !== 'Tab') return;
      const items = inside();
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge) { event.preventDefault(); (event.shiftKey ? items[items.length - 1] : items[0]).focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); before?.focus?.(); };
  }, []);

  return createPortal(
    <div className="dialog__back" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form
        ref={box} className="dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} noValidate
        onSubmit={(event) => { event.preventDefault(); if (isEnable) onSave(); }}
      >
        <header className="dialog__head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="dialog__x" aria-label="סגירה" onClick={onClose}>×</button>
        </header>
        <div className="dialog__body">{children}</div>
        <footer className="dialog__foot">
          <button type="button" className="btn btn--ghost" onClick={onClose}>{cancelText}</button>
          <button type="submit" className={`btn${danger ? ' btn--danger' : ''}`} disabled={!isEnable}>{confirmText}</button>
        </footer>
      </form>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({ open, title, content, onConfirm, onCancel, confirmText = 'אישור', cancelText = 'ביטול', danger }) {
  if (!open) return null;
  return <Dialog title={title} onClose={onCancel} onSave={onConfirm} confirmText={confirmText} cancelText={cancelText} danger={danger}><p>{content}</p></Dialog>;
}
