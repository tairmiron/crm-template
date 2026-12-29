import { beforeEach, describe, expect, it } from 'vitest';
import { CATEGORIES, GROUPS } from '../config/categories.jsx';
import {
  DEFAULT_SIDE_NAV, addNavRootGroup, addNavSubgroup, applyNavTreeLabels, clampNavWidth, filterNavTreeForTabs, moveNavChild, navTreeIsValid,
  readSideNavCache, removeEmptyNavGroup, renameNavGroup, renameNavItem, resolveSideNav, writeSideNavCache,
} from './navLayout.js';

const ids = (tree) => { const walk = (nodes) => nodes.flatMap((n) => (n.type === 'group' ? walk(n.children || []) : [n.screenId])); return walk(tree.groups); };
const first = DEFAULT_SIDE_NAV.groups[0];
const second = DEFAULT_SIDE_NAV.groups[1];

describe('the menu', () => {
  beforeEach(() => localStorage.clear());

  it('has every category once, in a group that exists', () => {
    expect(ids(DEFAULT_SIDE_NAV).sort()).toEqual(CATEGORIES.map((c) => c.id).sort());
    expect(CATEGORIES.every((c) => GROUPS.some((g) => g.id === c.group))).toBe(true);
  });
  it('keeps the owner\'s changes and adds a category that is new in the code to its group', () => {
    const saved = { version: 1, groups: [{ id: 'money', type: 'group', title: 'שלי', children: [{ type: 'item', screenId: 'today', label: 'הבוקר' }] }, { id: 'system', type: 'group', title: 'ניהול', children: [] }] };
    const out = resolveSideNav(saved);
    expect(out.groups[0].title).toBe('שלי');
    expect(out.groups[0].children[0].label).toBe('הבוקר');
    expect(ids({ groups: [out.groups[0]] })).toContain('payments');
    expect(ids(out).sort()).toEqual(CATEGORIES.map((c) => c.id).sort());
  });
  it('drops unknown, repeated and broken entries', () => {
    const out = resolveSideNav({ groups: [{ id: 'a', type: 'group', title: 'א', children: [{ screenId: 'nope' }, { screenId: 'today' }, { screenId: 'today' }, null] }] });
    expect(ids(out).filter((id) => id === 'today')).toHaveLength(1);
    expect(ids(out)).not.toContain('nope');
    expect(resolveSideNav('x').groups).toHaveLength(GROUPS.length);
  });
  it('moves between groups, renames, adds and removes only an empty group', () => {
    const moved = moveNavChild(DEFAULT_SIDE_NAV, `root:${first.id}`, 0, `root:${second.id}`, 0);
    expect(moved.groups[1].children[0].screenId).toBe(first.children[0].screenId);
    expect(removeEmptyNavGroup(moved, first.id)).toBe(moved);
    let tree = addNavRootGroup(renameNavItem(renameNavGroup(moved, first.id, 'חדש'), 'leads', 'פניות'), 'קבוצה');
    tree = addNavSubgroup(tree, second.id, 'תת');
    expect(tree.groups[0].title).toBe('חדש');
    expect(tree.groups.at(-1).title).toBe('קבוצה');
    expect(removeEmptyNavGroup(tree, tree.groups.at(-1).id).groups).toHaveLength(GROUPS.length);
    expect(navTreeIsValid(renameNavGroup(tree, first.id, ' '))).toBe(false);
  });
  it('hides what the user may not open, and shows a counter', () => {
    const tree = applyNavTreeLabels(resolveSideNav(null), [{ id: 'today', label: 'היום', count: 3 }]);
    const visible = filterNavTreeForTabs(tree, [{ id: 'today' }]);
    expect(ids(visible)).toEqual(['today']);
    expect(visible.groups[0].children[0].label).toBe('היום (3)');
  });
  it('remembers the menu, and keeps the width in its limits', () => {
    writeSideNavCache(renameNavItem(DEFAULT_SIDE_NAV, 'leads', 'פניות'));
    expect(JSON.stringify(readSideNavCache())).toContain('פניות');
    expect([clampNavWidth(1), clampNavWidth(9999), clampNavWidth('x')]).toEqual([188, 420, 232]);
  });
});
