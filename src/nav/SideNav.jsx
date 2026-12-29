import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Icon, iconFor } from './icons.jsx';
import { Dialog, ConfirmDialog } from '../ui/Dialog.jsx';
import {
  addNavRootGroup,
  addNavSubgroup,
  applyNavTreeLabels,
  droppableIdForGroup,
  filterNavTreeForTabs,
  moveNavChild,
  navGroupContainsScreen,
  navTreeIsValid,
  navTreesEqual,
  readCollapsedNavGroups,
  readNavWidth,
  removeEmptyNavGroup,
  renameNavGroup,
  renameNavItem,
  resolveSideNav,
  toggleCollapsedNavGroup,
  writeCollapsedNavGroups,
  writeNavWidth,
  clampNavWidth,
  NAV_WIDTH_MAX,
  NAV_WIDTH_MIN,
} from './navLayout.js';
import './SideNav.css';

const PIN_KEY = 'crm.sideNavPinned';

function itemDragId(screenId) {
  return `item:${screenId}`;
}

function groupDragId(groupId) {
  return `group:${groupId}`;
}

export default function SideNav({
  navTabs,
  navTree,
  screen,
  onNavigate,
  onSaveNavTree,
  onRefreshNavTree,
  canEditNav = false,
  phoneOpen = false,
  onPhoneClose,
  onLogout,
}) {
  const navRef = useRef(null);
  const [pinned, setPinned] = useState(() => {
    try {
      return localStorage.getItem(PIN_KEY) !== '0';
    } catch {
      return true;
    }
  });
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [indicator, setIndicator] = useState({ top: 0, height: 0, ready: false });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => resolveSideNav(navTree));
  const [saving, setSaving] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addParentId, setAddParentId] = useState(null);
  const [addTitle, setAddTitle] = useState('');
  const [saveError, setSaveError] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState(() => readCollapsedNavGroups());
  const [navWidth, setNavWidth] = useState(() => readNavWidth());
  const [resizing, setResizing] = useState(false);

  const handleLogout = () => {
    setShowLogoutDialog(false);
    if (onLogout) onLogout();
  };

  const items = useMemo(() => (Array.isArray(navTabs) ? navTabs : []), [navTabs]);
  const liveTree = useMemo(() => {
    const resolved = resolveSideNav(editing ? draft : navTree);
    // No counter while editing, or it would be saved as part of the name.
    const labeled = applyNavTreeLabels(resolved, editing ? items.map((item) => ({ ...item, count: 0 })) : items);
    return editing ? labeled : filterNavTreeForTabs(labeled, items);
  }, [draft, editing, items, navTree]);

  const dirty = editing && !navTreesEqual(draft, resolveSideNav(navTree));
  const canSave = dirty && navTreeIsValid(draft) && !saving;
  const navExpanded = pinned || phoneOpen;
  const groupIsCollapsed = (groupId) => !editing && navExpanded && Boolean(collapsedGroups[groupId]);

  const toggleGroup = (groupId) => {
    setCollapsedGroups((prev) => writeCollapsedNavGroups(toggleCollapsedNavGroup(prev, groupId)));
  };

  const renderGroupToggle = (group, extraClass = '') => {
    const collapsed = groupIsCollapsed(group.id);
    const holdsActive = collapsed && navGroupContainsScreen(group, screen);
    return (
      <button
        type="button"
        className={`side-nav__group-title${extraClass}${collapsed ? ' is-collapsed' : ''}${holdsActive ? ' is-current' : ''}`}
        aria-expanded={!collapsed}
        aria-controls={`side-nav-group-${group.id}`}
        aria-current={holdsActive ? 'true' : undefined}
        onClick={() => toggleGroup(group.id)}
      >
        <span className="side-nav__group-title-text">{group.title}</span>
        <span className="side-nav__group-chevron" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>
    );
  };

  useEffect(() => {
    if (!editing) setDraft(resolveSideNav(navTree));
  }, [editing, navTree]);

  useEffect(() => {
    try {
      localStorage.setItem(PIN_KEY, pinned ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, [pinned]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;

    const update = () => {
      const active = nav.querySelector('.side-nav__item.is-active');
      const hiddenInCollapse = Boolean(active?.closest('.side-nav__group-body.is-collapsed'));
      if (!active || hiddenInCollapse) {
        setIndicator((prev) => ({ ...prev, ready: false }));
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const itemRect = active.getBoundingClientRect();
      if (itemRect.height < 8) {
        setIndicator((prev) => ({ ...prev, ready: false }));
        return;
      }
      setIndicator({
        top: itemRect.top - navRect.top + nav.scrollTop,
        height: itemRect.height,
        ready: true,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    nav.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const afterCollapse = window.setTimeout(update, 240);
    return () => {
      observer.disconnect();
      nav.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.clearTimeout(afterCollapse);
    };
  }, [screen, items, pinned, liveTree, editing, collapsedGroups]);

  const startEdit = async () => {
    if (!pinned) setPinned(true);
    setSaveError('');
    if (onRefreshNavTree) {
      try {
        const fresh = await onRefreshNavTree();
        setDraft(resolveSideNav(fresh || navTree));
      } catch {
        setDraft(resolveSideNav(navTree));
      }
    } else {
      setDraft(resolveSideNav(navTree));
    }
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setDraft(resolveSideNav(navTree));
    setSaveError('');
  };

  const saveEdit = async () => {
    if (!canSave || !onSaveNavTree) return;
    setSaving(true);
    setSaveError('');
    try {
      await onSaveNavTree(draft);
      setEditing(false);
    } catch (err) {
      setSaveError(err?.message || 'השמירה נכשלה');
    } finally {
      setSaving(false);
    }
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    setDraft((prev) =>
      moveNavChild(
        prev,
        result.source.droppableId,
        result.source.index,
        result.destination.droppableId,
        result.destination.index
      )
    );
  };

  const openAdd = (parentId) => {
    setAddParentId(parentId);
    setAddTitle('');
    setAddOpen(true);
  };

  const confirmAdd = () => {
    if (!addTitle.trim()) return;
    setDraft((prev) => (addParentId ? addNavSubgroup(prev, addParentId, addTitle) : addNavRootGroup(prev, addTitle)));
    setAddOpen(false);
    setAddTitle('');
  };

  const renderDragIcon = (label, dragHandleProps, icon) => (
    <span
      className="side-nav__item-icon side-nav__drag-icon"
      aria-label={dragHandleProps ? `שינוי מיקום של ${label}` : undefined}
      {...(dragHandleProps || {})}
    >
      {icon}
    </span>
  );

  const renderItemButton = (node, tab, dragHandleProps) => {
    const active = String(screen) === String(node.screenId);
    const label = node.label || tab?.label || node.screenId;
    if (editing) {
      return (
        <div className={`side-nav__item side-nav__item--edit${active ? ' is-active' : ''}`}>
          {renderDragIcon(label, dragHandleProps, iconFor(node.screenId))}
          <input
            className="side-nav__edit-input"
            value={draftLabel(node.screenId, label)}
            aria-label={`שם לקטגוריה ${label}`}
            onChange={(event) => setDraft((prev) => renameNavItem(prev, node.screenId, event.target.value))}
          />
        </div>
      );
    }
    return (
      <button
        type="button"
        className={`side-nav__item${active ? ' is-active' : ''}`}
        aria-current={active ? 'page' : undefined}
        title={node.title || label}
        aria-label={node.title || label}
        onClick={() => {
          onNavigate(tab?.id ?? node.screenId, tab?.path || node.path);
          if (onPhoneClose) onPhoneClose();
        }}
      >
        <span className="side-nav__item-icon">{iconFor(node.screenId)}</span>
        <span className="side-nav__item-label">{label}</span>
      </button>
    );
  };

  const draftLabel = (screenId, fallback) => {
    let found = fallback;
    const walk = (nodes) => {
      (nodes || []).forEach((node) => {
        if (node.type === 'item' && String(node.screenId) === String(screenId) && node.label) {
          found = node.label;
        }
        if (node.type === 'group') walk(node.children);
      });
    };
    draft.groups.forEach((group) => walk(group.children));
    return found;
  };

  const groupDragIcon = (
    <Icon>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </Icon>
  );

  const renderChildren = (nodes, droppableId, nested = false, placeholder = null) => {
    const tabsById = new Map(items.map((tab) => [String(tab.id), tab]));
    const list = (
      <ul className={`side-nav__list${nested ? ' is-nested' : ''}`}>
        {(nodes || []).map((node, index) => {
          if (node.type === 'group') {
            const renderSubgroup = (dragHandleProps) => (
              <div className="side-nav__subgroup">
                {editing ? (
                  <div className="side-nav__group-edit">
                    {renderDragIcon(node.title, dragHandleProps, groupDragIcon)}
                    <input
                      className="side-nav__edit-input"
                      value={node.title}
                      aria-label={`שם תת קטגוריה ${node.title}`}
                      onChange={(event) => setDraft((prev) => renameNavGroup(prev, node.id, event.target.value))}
                    />
                    <button
                      type="button"
                      className="side-nav__mini"
                      onClick={() => openAdd(node.id)}
                    >
                      תת קטגוריה
                    </button>
                    {!(node.children || []).length ? (
                      <button
                        type="button"
                        className="side-nav__mini"
                        onClick={() => setDraft((prev) => removeEmptyNavGroup(prev, node.id))}
                      >
                        מחק
                      </button>
                    ) : null}
                  </div>
                ) : (
                  renderGroupToggle(node, ' is-sub')
                )}
                <div
                  id={`side-nav-group-${node.id}`}
                  className={`side-nav__group-body${groupIsCollapsed(node.id) ? ' is-collapsed' : ''}`}
                >
                  {renderChildren(node.children, droppableIdForGroup(node, false), true)}
                </div>
              </div>
            );
            if (editing) {
              return (
                <Draggable key={groupDragId(node.id)} draggableId={groupDragId(node.id)} index={index}>
                  {(dragProvided, snapshot) => (
                    <li
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      className={`side-nav__edit-row${snapshot.isDragging ? ' is-dragging' : ''}`}
                    >
                      {renderSubgroup(dragProvided.dragHandleProps)}
                    </li>
                  )}
                </Draggable>
              );
            }
            return (
              <li key={node.id} className="side-nav__subgroup">
                {renderSubgroup(null)}
              </li>
            );
          }
          const tab = tabsById.get(String(node.screenId));
          if (!editing && !tab) return null;
          if (editing) {
            return (
                <Draggable key={itemDragId(node.screenId)} draggableId={itemDragId(node.screenId)} index={index}>
                {(dragProvided, snapshot) => (
                  <li
                    ref={dragProvided.innerRef}
                    {...dragProvided.draggableProps}
                    className={`side-nav__edit-row${snapshot.isDragging ? ' is-dragging' : ''}`}
                  >
                    {renderItemButton(node, tab, dragProvided.dragHandleProps)}
                  </li>
                )}
              </Draggable>
            );
          }
          return <li key={node.screenId}>{renderItemButton(node, tab)}</li>;
        })}
        {placeholder}
      </ul>
    );

    if (!editing || placeholder) return list;

    return (
      <Droppable droppableId={droppableId} type="NAV_ITEM">
        {(dropProvided, dropSnapshot) => (
          <div
            ref={dropProvided.innerRef}
            {...dropProvided.droppableProps}
            className={`side-nav__drop${dropSnapshot.isDraggingOver ? ' is-over' : ''}`}
          >
            {renderChildren(nodes, droppableId, nested, dropProvided.placeholder)}
          </div>
        )}
      </Droppable>
    );
  };

  const navBody = (
    <>
      {(liveTree.groups || []).map((group) => (
        <section key={group.id} className="side-nav__group">
          {editing ? (
            <div className="side-nav__group-edit">
              <input
                className="side-nav__edit-input"
                value={group.title}
                aria-label={`שם קבוצה ${group.title}`}
                onChange={(event) => setDraft((prev) => renameNavGroup(prev, group.id, event.target.value))}
              />
              <button type="button" className="side-nav__mini" onClick={() => openAdd(group.id)}>
                תת קטגוריה
              </button>
              {!(group.children || []).length ? (
                <button
                  type="button"
                  className="side-nav__mini"
                  onClick={() => setDraft((prev) => removeEmptyNavGroup(prev, group.id))}
                >
                  מחק
                </button>
              ) : null}
            </div>
          ) : (
            renderGroupToggle(group)
          )}
          <div
            id={`side-nav-group-${group.id}`}
            className={`side-nav__group-body${groupIsCollapsed(group.id) ? ' is-collapsed' : ''}`}
          >
            {renderChildren(group.children, droppableIdForGroup(group, true))}
          </div>
        </section>
      ))}
    </>
  );

  return (
    <aside
      className={`side-nav${pinned ? ' is-pinned' : ' is-collapsed'}${phoneOpen ? ' is-phone-open' : ''}${editing ? ' is-editing' : ''}${resizing ? ' is-resizing' : ''}`}
      aria-label="תפריט ניווט ראשי"
      style={{ '--asn-width': `${navWidth}px` }}
    >
      <div className="side-nav__top">
        <h2 className="side-nav__title" aria-hidden={!pinned}>
          תפריט ניווט
        </h2>
        {!editing && canEditNav ? (
            <button
              type="button"
              className="side-nav__edit"
              title="עריכת תפריט"
              aria-label="עריכת תפריט"
              onClick={startEdit}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>
        ) : null}
      </div>

      <button
        type="button"
        className="side-nav__pin"
        aria-pressed={pinned}
        aria-label={pinned ? 'סגור תפריט צד' : 'פתח תפריט צד'}
        title={pinned ? 'סגור' : 'פתח'}
        onClick={() => setPinned((v) => !v)}
      >
        <svg
          className="side-nav__pin-icon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {pinned ? (
            <polyline points="9 18 15 12 9 6" />
          ) : (
            <polyline points="15 18 9 12 15 6" />
          )}
        </svg>
      </button>

      {pinned ? (
        <div
          className="side-nav__resize"
          role="separator"
          aria-orientation="vertical"
          aria-label="שינוי רוחב התפריט"
          aria-valuemin={NAV_WIDTH_MIN}
          aria-valuemax={NAV_WIDTH_MAX}
          aria-valuenow={navWidth}
          tabIndex={0}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            const handle = event.currentTarget;
            const startX = event.clientX;
            const startW = navWidth;
            setResizing(true);
            handle.setPointerCapture(event.pointerId);
            const onMove = (moveEvent) => {
              setNavWidth(clampNavWidth(startW + (startX - moveEvent.clientX)));
            };
            const onUp = (upEvent) => {
              const next = writeNavWidth(startW + (startX - upEvent.clientX));
              setNavWidth(next);
              setResizing(false);
              if (handle.hasPointerCapture?.(upEvent.pointerId)) {
                handle.releasePointerCapture(upEvent.pointerId);
              }
              handle.removeEventListener('pointermove', onMove);
              handle.removeEventListener('pointerup', onUp);
              handle.removeEventListener('pointercancel', onUp);
            };
            handle.addEventListener('pointermove', onMove);
            handle.addEventListener('pointerup', onUp);
            handle.addEventListener('pointercancel', onUp);
          }}
          onKeyDown={(event) => {
            let next = navWidth;
            if (event.key === 'ArrowLeft') next = navWidth + 12;
            else if (event.key === 'ArrowRight') next = navWidth - 12;
            else if (event.key === 'Home') next = NAV_WIDTH_MIN;
            else if (event.key === 'End') next = NAV_WIDTH_MAX;
            else return;
            event.preventDefault();
            setNavWidth(writeNavWidth(next));
          }}
        />
      ) : null}

      <nav ref={navRef} className="side-nav__nav">
        {!editing ? (
          <span
            className={`side-nav__indicator${indicator.ready ? ' is-ready' : ''}`}
            style={{ top: indicator.top, height: indicator.height }}
            aria-hidden="true"
          />
        ) : null}
        {editing ? <DragDropContext onDragEnd={onDragEnd}>{navBody}</DragDropContext> : navBody}
      </nav>

      <div className="side-nav__footer">
        {editing ? (
          <div className="side-nav__edit-actions">
            <button type="button" className="side-nav__save" disabled={!canSave} onClick={saveEdit}>
              {saving ? 'שומר…' : 'שמירה'}
            </button>
            <button type="button" className="side-nav__ghost" onClick={() => openAdd(null)} disabled={saving}>
              קבוצה חדשה
            </button>
            <button type="button" className="side-nav__ghost" onClick={cancelEdit} disabled={saving}>
              ביטול
            </button>
            {saveError ? <p className="side-nav__error">{saveError}</p> : null}
          </div>
        ) : (
          <button
            type="button"
            className="side-nav__logout"
            aria-label="התנתקות"
            title="התנתקות"
            onClick={() => setShowLogoutDialog(true)}
          >
            <span className="side-nav__logout-icon" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </span>
            <span className="side-nav__logout-label">התנתקות</span>
          </button>
        )}
      </div>

      <ConfirmDialog
        open={showLogoutDialog}
        title="אישור התנתקות"
        content="האם אתה בטוח שברצונך להתנתק מהמערכת?"
        onCancel={() => setShowLogoutDialog(false)}
        onConfirm={handleLogout}
        cancelText="לא"
        confirmText="כן"
      />
      {addOpen ? (
        <Dialog
          title={addParentId ? 'תת קטגוריה חדשה' : 'קבוצה חדשה'}
          onClose={() => setAddOpen(false)}
          onSave={confirmAdd}
          isEnable={Boolean(addTitle.trim())}
          confirmText="הוספה"
        >
          <label className="side-nav__dialog-label" htmlFor="side-nav-new-group">
            שם
          </label>
          <input
            id="side-nav-new-group"
            className="side-nav__edit-input"
            value={addTitle}
            onChange={(event) => setAddTitle(event.target.value)}
          />
        </Dialog>
      ) : null}
    </aside>
  );
}
