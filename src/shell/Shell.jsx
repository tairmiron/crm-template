import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../config/categories.jsx';
import { getNav, getSession, getTodayCount, logout, saveNav } from '../data/api.js';
import SideNav from '../nav/SideNav.jsx';
import { readSideNavCache, resolveSideNav, writeSideNavCache } from '../nav/navLayout.js';
import CalendarScreen from '../screens/CalendarScreen.jsx';
import DashboardScreen from '../screens/DashboardScreen.jsx';
import EmptyScreen from '../screens/EmptyScreen.jsx';
import ListScreen from '../screens/ListScreen.jsx';
import PersonScreen from '../screens/PersonScreen.jsx';
import SettingsScreen from '../screens/SettingsScreen.jsx';
import TodayScreen from '../screens/TodayScreen.jsx';
import { useLoad } from '../ui/useLoad.js';
import './shell.css';

const SCREENS = { list: ListScreen, today: TodayScreen, dashboard: DashboardScreen, calendar: CalendarScreen, settings: SettingsScreen, empty: EmptyScreen };

/** The name the owner gave this category in the menu, if any. */
function savedLabel(tree, id) {
  const all = (nodes) => nodes.flatMap((node) => (node.type === 'group' ? all(node.children || []) : [node]));
  return all(tree.groups).find((node) => node.screenId === id)?.label;
}

export default function Shell() {
  const { data: session, error, reload } = useLoad(getSession, 'session');
  const [navTree, setNavTree] = useState(() => readSideNavCache() || resolveSideNav(null));
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [openTasks, setOpenTasks] = useState(0);
  const navigate = useNavigate();
  const current = useLocation().pathname.split('/')[1];

  const applyNav = (tree) => { const next = writeSideNavCache(tree); setNavTree(next); return next; };
  const refreshNav = async () => applyNav(await getNav());
  const countTasks = useCallback(() => { getTodayCount().then(setOpenTasks).catch(() => {}); }, []);
  useEffect(() => { refreshNav().catch(() => {}); countTasks(); }, [countTasks]);
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') setPhoneOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const tabs = useMemo(() => CATEGORIES
    .filter((category) => !category.permission || session?.permissions.includes(category.permission))
    .map((category) => ({ id: category.id, label: category.label, path: `/${category.id}`, count: category.id === 'today' ? openTasks : 0 })), [session, openTasks]);

  if (error) return <div className="note note--error" role="alert">{error} <button type="button" className="link" onClick={reload}>לנסות שוב</button></div>;
  if (!session) return <p className="note" role="status">טוען…</p>;

  return (
    <div className="shell">
      {phoneOpen && <button type="button" className="shell__scrim" aria-label="סגירת התפריט" onClick={() => setPhoneOpen(false)} />}
      <SideNav
        navTabs={tabs} navTree={navTree} screen={current} canEditNav={session.canEditMenu} phoneOpen={phoneOpen}
        onNavigate={(id, path) => navigate(path)} onPhoneClose={() => setPhoneOpen(false)}
        onRefreshNavTree={refreshNav} onSaveNavTree={async (tree) => applyNav(await saveNav(tree))} onLogout={logout}
      />
      <div className="shell__body">
        <header className="shell__top">
          <button type="button" className="shell__menu" aria-label="פתיחת התפריט" aria-expanded={phoneOpen} onClick={() => setPhoneOpen(true)}><span /><span /><span /></button>
          <time>{new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' })}</time>
          <strong>{session.name}</strong>
        </header>
        <main className="shell__content" key={current}>
          <Routes>
            {CATEGORIES.filter((category) => tabs.some((tab) => tab.id === category.id)).flatMap((category) => {
              const Screen = SCREENS[category.screen] || category.screen;
              return [
                <Route key={category.id} path={category.id} element={<Screen category={category} title={savedLabel(navTree, category.id)} onChanged={countTasks} />} />,
                category.list?.opens && <Route key={`${category.id}-row`} path={`${category.id}/:rowId`} element={<PersonScreen category={category} title={savedLabel(navTree, category.id)} />} />,
              ].filter(Boolean);
            })}
            <Route path="*" element={<Navigate to={`/${tabs[0].id}`} replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
