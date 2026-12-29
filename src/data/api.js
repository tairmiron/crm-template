/**
 * The only file that talks to a server. Today it answers from demo data in memory.
 * To connect a real server: keep the names and the answers of these functions, and replace what is inside them.
 * The full contract is in docs/API.md.
 */
import { demo } from './demo.js';

const wait = (value) => new Promise((resolve) => { setTimeout(() => resolve(structuredClone(value)), 180); });
const db = structuredClone(demo);
const tableOf = (resource) => {
  if (!Object.hasOwn(db, resource)) throw new Error('אין מידע כזה');
  return db[resource];
};

/** Who is logged in and what they may see. The server decides; the screen only follows. */
export const getSession = () => wait({ name: 'משתמש לדוגמה', permissions: ['money', 'settings'], canEditMenu: true });

export async function logout() {
  window.location.reload();
}

const NAV_KEY = 'crm.demoSavedNav';
/** The menu as the owner arranged it, or null. */
export async function getNav() {
  try { db.nav = JSON.parse(localStorage.getItem(NAV_KEY) || 'null') || db.nav; } catch { /* the browser blocks storage: keep it in memory */ }
  return wait(db.nav || null);
}
export async function saveNav(tree) {
  const saved = { ...tree, updatedAt: Date.now() };
  db.nav = saved;
  try { localStorage.setItem(NAV_KEY, JSON.stringify(saved)); } catch { /* same */ }
  return wait(saved);
}

/** One page of a list. The server filters, sorts and counts, and returns only this page. */
export async function listRows(resource, { page = 1, pageSize = 10, search = '', status = '', sortBy = '', sortDir = 'asc', from = '', to = '' } = {}) {
  const words = search.trim().toLowerCase();
  const found = tableOf(resource).filter((row) => (!words || [row.name, row.phone, row.email].some((value) => String(value || '').toLowerCase().includes(words)))
    && (!from || row.date >= from) && (!to || row.date <= to));
  const counts = {};
  found.forEach((row) => { counts[row.status] = (counts[row.status] || 0) + 1; });
  const rows = found.filter((row) => !status || row.status === status);
  if (sortBy) {
    const way = sortDir === 'desc' ? -1 : 1;
    rows.sort((a, b) => (typeof a[sortBy] === 'number' && typeof b[sortBy] === 'number'
      ? a[sortBy] - b[sortBy] : String(a[sortBy] ?? '').localeCompare(String(b[sortBy] ?? ''), 'he')) * way);
  }
  return wait({ rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length, counts, countAll: found.length });
}

export async function getRow(resource, id) {
  const row = tableOf(resource).find((item) => item.id === id);
  if (!row) throw new Error('הפריט לא נמצא');
  return wait(row);
}

export async function saveRow(resource, values) {
  const table = tableOf(resource);
  const index = table.findIndex((row) => row.id === values.id);
  if (index >= 0) table[index] = { ...table[index], ...values };
  else table.unshift({ createdAt: new Date().toLocaleDateString('en-CA'), ...values, id: crypto.randomUUID() });
  return wait(index >= 0 ? table[index] : table[0]);
}

export async function deleteRow(resource, id) {
  const table = tableOf(resource);
  const index = table.findIndex((row) => row.id === id);
  if (index >= 0) table.splice(index, 1);
  return wait({ ok: true });
}

/** Ready numbers, calculated on the server. */
export const getDashboard = () => wait(db.dashboard);
export const getTodayCount = () => wait(db.tasks.filter((task) => task.status === 'open').length);
export const getSettings = () => wait(db.settings);
export async function saveSettings(values) {
  Object.assign(db.settings, values);
  return wait(db.settings);
}
