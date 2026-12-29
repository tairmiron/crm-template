import { CATEGORIES, GROUPS } from '../config/categories.jsx';

export const CACHE_KEY = 'crm.sideNav';
export const COLLAPSED_GROUPS_KEY = 'crm.sideNavCollapsedGroups';
export const NAV_WIDTH_KEY = 'crm.sideNavWidth';
export const NAV_WIDTH_MIN = 188;
export const NAV_WIDTH_MAX = 420;
export const NAV_WIDTH_DEFAULT = 232;

export const KNOWN_SCREEN_IDS = CATEGORIES.map((category) => category.id);

const KNOWN_SET = new Set(KNOWN_SCREEN_IDS);
const MAX_TITLE = 40;
const MAX_DEPTH = 3;
const MAX_GROUPS = 24;

/** The menu before anyone edited it: the groups and the order of config/categories.jsx. */
export const DEFAULT_SIDE_NAV = {
  version: 1,
  groups: GROUPS.map((group) => ({
    id: group.id,
    type: 'group',
    title: group.title,
    children: CATEGORIES.filter((category) => category.group === group.id).map((category) => ({ type: 'item', screenId: category.id })),
  })),
};

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_SIDE_NAV));
}

function cleanTitle(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE);
}

function cleanId(value, fallback) {
  const raw = String(value || '')
    .trim()
    .slice(0, 40)
    .replace(/[^\w\u0590-\u05FF-]/g, '');
  return raw || fallback;
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort((a, b) => Number(a) - Number(b))
      .map((key) => value[key]);
  }
  return [];
}

function sanitizeChildren(nodes, depth, seenScreens, groupCount) {
  const list = asArray(nodes);
  if (depth > MAX_DEPTH) return [];
  const out = [];
  list.forEach((node, index) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'item' || node.screenId) {
      const screenId = String(node.screenId || '');
      if (!KNOWN_SET.has(screenId) || seenScreens.has(screenId)) return;
      seenScreens.add(screenId);
      const item = { type: 'item', screenId };
      const label = cleanTitle(node.label);
      if (label) item.label = label;
      out.push(item);
      return;
    }
    if (node.type === 'group' || node.children) {
      if (groupCount.count >= MAX_GROUPS) return;
      const title = cleanTitle(node.title);
      if (!title) return;
      groupCount.count += 1;
      out.push({
        type: 'group',
        id: cleanId(node.id, `group-${depth}-${index}`),
        title,
        children: sanitizeChildren(node.children, depth + 1, seenScreens, groupCount),
      });
    }
  });
  return out;
}

export function sanitizeSideNav(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const rawGroups = asArray(raw.groups);
  if (!rawGroups.length) return null;
  const seenScreens = new Set();
  const groupCount = { count: 0 };
  const groups = [];
  rawGroups.forEach((group, index) => {
    if (!group || typeof group !== 'object') return;
    if (groupCount.count >= MAX_GROUPS) return;
    const title = cleanTitle(group.title);
    if (!title) {
      groups.push(null);
      return;
    }
    groupCount.count += 1;
    groups.push({
      id: cleanId(group.id, `root-${index}`),
      type: 'group',
      title,
      children: sanitizeChildren(group.children, 1, seenScreens, groupCount),
    });
  });
  if (groups.some((g) => g === null)) return null;
  if (!groups.length) return null;
  return {
    version: 1,
    groups,
    ...(Number(raw.updatedAt) ? { updatedAt: Number(raw.updatedAt) } : {}),
  };
}

function collectScreenIds(nodes, into) {
  (nodes || []).forEach((node) => {
    if (node?.type === 'item' && node.screenId) into.add(String(node.screenId));
    if (node?.children) collectScreenIds(node.children, into);
  });
}

export function navGroupContainsScreen(group, screenId) {
  if (!group || screenId == null) return false;
  const ids = new Set();
  collectScreenIds(group.children, ids);
  return ids.has(String(screenId));
}

export function resolveSideNav(raw) {
  const sanitized = sanitizeSideNav(raw) || cloneDefault();
  const present = new Set();
  sanitized.groups.forEach((group) => collectScreenIds(group.children, present));
  const missing = KNOWN_SCREEN_IDS.filter((id) => !present.has(id));
  if (!missing.length) return sanitized;
  // A category that was added in the code after the menu was saved goes to its own group, or to the last one.
  missing.forEach((screenId) => {
    const home = CATEGORIES.find((category) => category.id === screenId)?.group;
    const group = sanitized.groups.find((g) => g.id === home) || sanitized.groups[sanitized.groups.length - 1];
    group.children.push({ type: 'item', screenId });
  });
  return sanitized;
}

export function readSideNavCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.groups == null) return null;
    return resolveSideNav(parsed);
  } catch {
    return null;
  }
}

export function writeSideNavCache(tree) {
  const resolved = resolveSideNav(tree);
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(resolved));
  } catch {
    /* ignore quota */
  }
  return resolved;
}

export function shouldFetchSideNav() {
  return !readSideNavCache();
}

export function readCollapsedNavGroups() {
  try {
    const raw = localStorage.getItem(COLLAPSED_GROUPS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const next = {};
    Object.keys(parsed).forEach((id) => {
      if (parsed[id] === true && id) next[id] = true;
    });
    return next;
  } catch {
    return {};
  }
}

export function writeCollapsedNavGroups(map) {
  const next = {};
  Object.keys(map || {}).forEach((id) => {
    if (map[id] === true && id) next[id] = true;
  });
  try {
    localStorage.setItem(COLLAPSED_GROUPS_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
  return next;
}

export function clampNavWidth(value) {
  const next = Number(value);
  if (!Number.isFinite(next)) return NAV_WIDTH_DEFAULT;
  return Math.min(NAV_WIDTH_MAX, Math.max(NAV_WIDTH_MIN, Math.round(next)));
}

export function readNavWidth() {
  try {
    const raw = localStorage.getItem(NAV_WIDTH_KEY);
    if (raw == null || raw === '') return NAV_WIDTH_DEFAULT;
    return clampNavWidth(raw);
  } catch {
    return NAV_WIDTH_DEFAULT;
  }
}

export function writeNavWidth(value) {
  const next = clampNavWidth(value);
  try {
    localStorage.setItem(NAV_WIDTH_KEY, String(next));
  } catch {
    /* ignore quota */
  }
  return next;
}

export function toggleCollapsedNavGroup(map, groupId) {
  const next = { ...(map || {}) };
  if (!groupId) return next;
  if (next[groupId]) delete next[groupId];
  else next[groupId] = true;
  return next;
}

export function applyNavTreeLabels(tree, tabs) {
  const byId = new Map((tabs || []).map((tab) => [String(tab.id), tab]));
  const mapNodes = (nodes) =>
    (nodes || []).map((node) => {
      if (node.type === 'group') {
        return { ...node, children: mapNodes(node.children) };
      }
      const tab = byId.get(String(node.screenId));
      const live = tab?.label || node.screenId;
      let label = node.label || live;
      if (tab?.count) label = `${label} (${tab.count})`;
      return {
        ...node,
        label,
        path: tab?.path,
        title: tab?.title || label,
      };
    });
  return {
    ...tree,
    groups: (tree.groups || []).map((group) => ({
      ...group,
      children: mapNodes(group.children),
    })),
  };
}

export function filterNavTreeForTabs(tree, tabs) {
  const allowed = new Set((tabs || []).map((tab) => String(tab.id)));
  const filterNodes = (nodes) => {
    const out = [];
    (nodes || []).forEach((node) => {
      if (node.type === 'item') {
        if (allowed.has(String(node.screenId))) out.push(node);
        return;
      }
      const children = filterNodes(node.children);
      if (children.length) out.push({ ...node, children });
    });
    return out;
  };
  return {
    ...tree,
    groups: (tree.groups || [])
      .map((group) => ({ ...group, children: filterNodes(group.children) }))
      .filter((group) => group.children.length > 0),
  };
}

export function navTreeIsValid(tree) {
  if (!tree || !Array.isArray(tree.groups) || !tree.groups.length) return false;
  const titlesOk = (nodes) =>
    (nodes || []).every((node) => {
      if (node.type === 'group') {
        return Boolean(cleanTitle(node.title)) && titlesOk(node.children);
      }
      return true;
    });
  return tree.groups.every((group) => Boolean(cleanTitle(group.title)) && titlesOk(group.children));
}

export function cloneNavTree(tree) {
  return JSON.parse(JSON.stringify(tree || DEFAULT_SIDE_NAV));
}

export function droppableIdForGroup(group, isRoot = false) {
  return `${isRoot ? 'root' : 'sub'}:${group.id}`;
}

function findChildrenList(tree, droppableId) {
  const [kind, ...rest] = String(droppableId || '').split(':');
  const id = rest.join(':');
  if (kind === 'root') {
    const group = (tree.groups || []).find((g) => g.id === id);
    return group ? group.children : null;
  }
  const walk = (nodes) => {
    for (const node of nodes || []) {
      if (node.type === 'group' && node.id === id) return node.children;
      if (node.type === 'group') {
        const found = walk(node.children);
        if (found) return found;
      }
    }
    return null;
  };
  return walk((tree.groups || []).flatMap((g) => g.children || []));
}

export function moveNavChild(tree, fromDroppableId, fromIndex, toDroppableId, toIndex) {
  const next = cloneNavTree(tree);
  const fromList = findChildrenList(next, fromDroppableId);
  const toList = findChildrenList(next, toDroppableId);
  if (!fromList || !toList) return tree;
  if (fromIndex < 0 || fromIndex >= fromList.length) return tree;
  const [moved] = fromList.splice(fromIndex, 1);
  if (!moved) return tree;
  const insertAt = Math.max(0, Math.min(toIndex, toList.length));
  toList.splice(insertAt, 0, moved);
  return next;
}

function findGroupById(tree, groupId) {
  for (const group of tree.groups || []) {
    if (group.id === groupId) return group;
    const walk = (nodes) => {
      for (const node of nodes || []) {
        if (node.type === 'group' && node.id === groupId) return node;
        if (node.type === 'group') {
          const found = walk(node.children);
          if (found) return found;
        }
      }
      return null;
    };
    const nested = walk(group.children);
    if (nested) return nested;
  }
  return null;
}

export function addNavSubgroup(tree, parentId, title) {
  const clean = cleanTitle(title);
  if (!clean) return tree;
  const next = cloneNavTree(tree);
  const parent = findGroupById(next, parentId);
  if (!parent) return tree;
  parent.children = parent.children || [];
  parent.children.push({
    type: 'group',
    id: `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: clean,
    children: [],
  });
  return next;
}

export function addNavRootGroup(tree, title) {
  const clean = cleanTitle(title);
  if (!clean) return tree;
  const next = cloneNavTree(tree);
  next.groups.push({
    id: `root-${Date.now().toString(36)}`,
    type: 'group',
    title: clean,
    children: [],
  });
  return next;
}

export function renameNavGroup(tree, groupId, title) {
  const next = cloneNavTree(tree);
  const group = findGroupById(next, groupId);
  if (!group) return tree;
  group.title = typeof title === 'string' ? title.slice(0, MAX_TITLE) : group.title;
  return next;
}

export function renameNavItem(tree, screenId, label) {
  const next = cloneNavTree(tree);
  const walk = (nodes) => {
    (nodes || []).forEach((node) => {
      if (node.type === 'item' && String(node.screenId) === String(screenId)) {
        const clean = typeof label === 'string' ? label.slice(0, MAX_TITLE) : '';
        if (clean.trim()) node.label = clean;
        else delete node.label;
      }
      if (node.type === 'group') walk(node.children);
    });
  };
  next.groups.forEach((group) => walk(group.children));
  return next;
}

export function removeEmptyNavGroup(tree, groupId) {
  const next = cloneNavTree(tree);
  const rootIndex = next.groups.findIndex((g) => g.id === groupId);
  if (rootIndex >= 0) {
    if ((next.groups[rootIndex].children || []).length) return tree;
    next.groups.splice(rootIndex, 1);
    return next.groups.length ? next : tree;
  }
  const removeFrom = (nodes, parentChildren) => {
    const index = (nodes || []).findIndex((n) => n.type === 'group' && n.id === groupId);
    if (index >= 0) {
      if ((nodes[index].children || []).length) return false;
      const [removed] = nodes.splice(index, 1);
      if (parentChildren && (removed.children || []).length) {
        parentChildren.push(...removed.children);
      }
      return true;
    }
    return (nodes || []).some((n) => n.type === 'group' && removeFrom(n.children, n.children));
  };
  next.groups.forEach((group) => removeFrom(group.children, group.children));
  return next;
}

export function navTreesEqual(a, b) {
  return JSON.stringify(sanitizeSideNav(a) || {}) === JSON.stringify(sanitizeSideNav(b) || {});
}
