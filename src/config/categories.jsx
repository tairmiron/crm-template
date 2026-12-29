/**
 * The categories of the menu and what each one shows on the left side.
 * This is the only file to edit in order to add, remove or connect a category.
 *
 * id         fixed, in English. It is saved in the edited menu, so do not change it later.
 * label      the first name. The owner can rename it from the menu itself.
 * group      the id of a group from GROUPS (only until the owner moves it in the menu).
 * icon       a name from nav/icons.jsx.
 * screen     the content: 'list' | 'today' | 'dashboard' | 'calendar' | 'settings' | 'empty',
 *            or a React component of your own.
 * list       for screen 'list': a definition from screens/lists.js.
 * permission a name the server returns in session.permissions. Without it the category is hidden.
 */
import { appointments, automations, clients, expenses, leads, messages, payments } from '../screens/lists.js';

export const GROUPS = [
  { id: 'people', title: 'לקוחות' },
  { id: 'money', title: 'כסף' },
  { id: 'service', title: 'תקשורת ותוכן' },
  { id: 'system', title: 'מערכת' },
];

export const CATEGORIES = [
  { id: 'today', label: 'היום', group: 'people', icon: 'clock', screen: 'today' },
  { id: 'leads', label: 'לידים', group: 'people', icon: 'person_add', screen: 'list', list: leads },
  { id: 'clients', label: 'לקוחות', group: 'people', icon: 'people', screen: 'list', list: clients },
  { id: 'calendar', label: 'יומן', group: 'people', icon: 'calendar', screen: 'calendar', list: appointments },
  { id: 'payments', label: 'תשלומים', group: 'money', icon: 'card', screen: 'list', list: payments, permission: 'money' },
  { id: 'expenses', label: 'הוצאות', group: 'money', icon: 'money', screen: 'list', list: expenses, permission: 'money' },
  { id: 'dashboard', label: 'דשבורד', group: 'money', icon: 'chart', screen: 'dashboard', permission: 'money' },
  { id: 'messages', label: 'הודעות', group: 'service', icon: 'bell', screen: 'list', list: messages },
  { id: 'automations', label: 'אוטומציות', group: 'service', icon: 'automation', screen: 'list', list: automations },
  { id: 'media', label: 'מדיה', group: 'service', icon: 'image', screen: 'empty' },
  { id: 'documents', label: 'מסמכים', group: 'service', icon: 'document', screen: 'empty' },
  { id: 'store', label: 'חנות', group: 'service', icon: 'store', screen: 'empty' },
  { id: 'settings', label: 'הגדרות', group: 'system', icon: 'settings', screen: 'settings', permission: 'settings' },
];

export const categoryOf = (id) => CATEGORIES.find((category) => category.id === String(id));
