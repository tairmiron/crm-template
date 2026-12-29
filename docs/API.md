# What the server must provide

Suggested routes for the functions in `src/data/api.js`. Every route needs a login. A failure answers with a fitting status and `{ "error": "short Hebrew text" }`; `api.js` throws `new Error(error)` and the screen shows it.

| Function | Route | Answer |
| --- | --- | --- |
| `getSession()` | `GET /session` | `{ name, permissions: ['money', 'settings'], canEditMenu }`, or 401 |
| `logout()` | `POST /logout` | `{ ok: true }` |
| `getNav()` | `GET /nav` | the menu tree, or `null` when nobody arranged it |
| `saveNav(tree)` | `PUT /nav` | the saved tree. Only for `canEditMenu` |
| `listRows(resource, query)` | `GET /{resource}?page&pageSize&search&status&sortBy&sortDir&from&to` | `{ rows, total, counts, countAll }` |
| `getRow(resource, id)` | `GET /{resource}/{id}` | the row, or 404 |
| `saveRow(resource, values)` | `POST /{resource}` without an id, `PATCH /{resource}/{id}` with one | the saved row |
| `deleteRow(resource, id)` | `DELETE /{resource}/{id}` | `{ ok: true }`. Prefer marking as deleted, so it can be restored |
| `getDashboard()` | `GET /dashboard` | `{ numbers: [[label, value]], income: [[label, number]], sources: [[label, number]] }` |
| `getTodayCount()` | `GET /tasks/open-count` | a number |
| `getSettings()`, `saveSettings(values)` | `GET /settings`, `PATCH /settings` | the settings and `team: [{ name, role }]` |

## Lists

- `search` looks in name, phone and email. `status` is the open tab. `from` and `to` filter `date` (`YYYY-MM-DD`) in the calendar.
- `total` is the number of rows in the open tab, for the pages. `counts` is `{ status: number }` and `countAll` is their sum, both for the current search, for the numbers on the tabs.
- `sortBy` must be one of the columns of that list. Refuse anything else.
- `from` and `to` are required for `appointments` when `pageSize` is above 50.

## Tables

Every row has `id`, `createdAt`, `updatedAt` and `status`. If several businesses share the system, every row also has `businessId`, taken from the session and never from the request.

| Table | Fields |
| --- | --- |
| `leads` | name, phone, email, source, followUpAt, notes |
| `clients` | name, phone, email, service, startDate, monthly, receivesMessages, notes |
| `payments` | clientId, name, amount, method, dueAt |
| `expenses` | name, kind, amount, paidAt |
| `appointments` | clientId, name, date, time, kind |
| `tasks` | clientId, name, person, dueAt |
| `messages` | name, audience, sendAt, text |
| `automations` | name, when, then |
| `users` | name, email, role, permissions |
| `settings` | one row per business, with the menu tree in `nav` |

The template writes a client's name as text in payments, appointments and tasks. When connecting them, replace that field with a choice of a client and save `clientId`.
The allowed values of `status` and of the choices are in `src/screens/lists.js`.
Permission `money` guards payments, expenses and the dashboard. Permission `settings` guards the settings.

## Saving the menu

Check on the server: at most 24 groups, 3 levels, names of 1 to 40 characters, a `screenId` only from the known categories and only once. The functions in `src/nav/navLayout.js` do this, but they import `config/categories.jsx`; give the server its own list of category ids.
