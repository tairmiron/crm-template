# CRM template: instructions for Claude

A right-to-left Hebrew CRM shell: an editable side menu and content screens. React 18, Vite, no server yet.
Your job is to build the infrastructure behind it, then connect categories one at a time as the user asks.
The user is not necessarily a developer. Answer in Hebrew, short and in plain words.

    npm install
    npm run dev
    npm test
    npm run build

## Map

| Path | What it does |
| --- | --- |
| `src/config/categories.jsx` | The categories and groups. **The only file to edit to add, remove or connect a category.** |
| `src/config/theme.css` | Every colour, and the font |
| `src/screens/lists.js` | Columns, tabs and form fields of every list |
| `src/data/api.js` | **The only file that talks to a server.** Now answers from `demo.js` |
| `src/nav/` | The menu: `SideNav.jsx` (screen), `navLayout.js` (tree rules, tested), `icons.jsx` |
| `src/shell/Shell.jsx` | Header, routes, permissions, loading and saving the menu |
| `src/ui/` | Dialog, fields, pages, loading hook, shared styles |

## Build the infrastructure

1. Ask only what you cannot decide: kind of business, who logs in, which hosting or database they already pay for. Show a short plan and wait for approval.
2. Build login, sessions and the server from `docs/API.md`.
3. Replace the inside of each function in `src/data/api.js`. Keep the names, parameters and answers, so no screen changes. Add a login screen for when `getSession` answers 401, and make `logout` end the session on the server.
4. Delete `src/data/demo.js` when nothing imports it. Demo data must never be mixed with real data.

## Connect a category

- **An ordinary list:** add a definition to `lists.js`, set `screen: 'list'` and `list` in `categories.jsx`, add the table and its route on the server.
- **A screen of its own:** write a component in `src/screens/`, and put it in `screen`. It receives `category` and `title`. Import heavy screens with `React.lazy` and wrap them in `Suspense`.
- **A tab in the client card:** add `render: (row) => <Component />` to the tab in `PersonScreen.jsx`. Load its data only when the tab opens.
- **A new category:** add one line to `CATEGORIES`. It appears by itself in its group, also for an owner who already arranged the menu.

Never change the `id` of an existing category: it is saved in the owner's menu.

## The menu: keep this behaviour

- The tree is `{ version, groups: [{ id, type: 'group', title, children: [{ type: 'item', screenId, label? } | group] }] }`.
- The owner may rename, move and group categories. New categories come only from the code, because each one needs a screen.
- A group is deleted only when it is empty. Limits: 40 characters in a name, 3 levels, 24 groups.
- Drag starts from the icon, and works from the keyboard: space, arrows, space.
- The browser keeps a copy for a fast first paint. The server's copy wins.
- One menu serves the whole business. Hiding a category from a user is done by permission, not by the tree.

## Rules

**Security**
- The server checks login and permission on every route. Hiding a button is not protection. Deny by default.
- Keys and passwords live only in server environment variables: never in this code, git, logs or replies.
- Validate type, length and allowed values on the server. Accept only the known fields of each table.
- Never log personal details, message text or whole requests. Limit login attempts.
- Private files open through short-lived links.

**Cost and speed**
- The server filters, sorts, counts and returns only the requested page: 10 rows by default, 50 at most (200 for one week of the calendar).
- Add a database index for every filter and sort in use. No query per row, no polling.
- Write only the fields that changed.

**Anything that reaches a customer** (message, charge, document)
- Runs on the server, is safe to repeat without happening twice, and is off until the user turns it on.
- Test with invented people only. Ask before the first real one.

**Screens**
- Hebrew, right to left. Phones, dates and sums inside `<bdi>`.
- Every screen has loading, empty, error with "לנסות שוב", and success states. A failed save keeps what was typed.
- Look at every change at 375 and 1280 pixels wide. Buttons are at least 44 pixels high.
- Reuse `src/ui` and the variables in `theme.css`.

Before saying that something is done, run the tests and the build, try it in the browser, and say plainly what was not checked.
