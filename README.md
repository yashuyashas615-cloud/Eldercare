# ELDERCARE – Senior Citizen Care and Management System

A browser-based college project built with HTML, CSS, vanilla JavaScript, and
LocalStorage. No backend, framework, or external API is required.

## Project structure

```text
eldercare-mini-project/
├── index.html
├── css/style.css
├── js/app.js
├── js/storage.js
├── js/residents.js
├── js/rooms.js
├── js/medicines.js
├── js/care.js
├── js/reports.js
├── README.md
└── .gitignore
```

## Getting started

Open `index.html` in a modern browser. Data is saved in that browser's
LocalStorage and is not shared across browsers or devices.

## Shared integration contract

The shared LocalStorage keys are `residents`, `rooms`, `medicines`, and
`careRecords`. Each key stores a JSON array. Use the shared helpers in
`js/storage.js`; do not access or overwrite another module's files.

### Resident record

`residents` contains objects with this shape:

```js
{
  id: "unique-string",
  name: "Jordan Lee",
  age: 76,
  gender: "Female", // "Female", "Male", or "Other"
  phone: "555-0100",
  address: "12 Example Street",
  roomNumber: "A-12",
  joiningDate: "2026-03-20", // YYYY-MM-DD
  emergencyContact: "Taylor Lee — 555-0101",
  status: "Active", // "Active" or "Inactive"
  createdAt: "2026-03-20T10:00:00.000Z",
  updatedAt: "2026-03-20T10:00:00.000Z"
}
```

Keep these property names and status values unchanged when linking care,
medicine, or room records. Use `id` as the stable resident reference;
`roomNumber` is a display/assignment value, not a resident ID.

### Shared JavaScript APIs

- `window.EldercareStorage.getRecords(key)` returns an array for one of the
  four shared keys, or an empty array if the key is not stored yet.
- `window.EldercareStorage.saveRecords(key, records)` validates the key and
  array, persists it, and dispatches `eldercare:records-changed` with
  `event.detail.key`.
- `window.EldercareStorage.createId()` creates a unique ID.
- `window.Residents.getAll()` returns a shallow copy of the current resident
  list. `window.Residents.reload()` refreshes it from LocalStorage.

The application loads scripts in `index.html` in dependency order:
`storage.js`, `residents.js`, the four teammate module scripts, then `app.js`.
Each teammate module can expose a global object with an `init({ root, storage })`
function: `window.Rooms`, `window.Medicines`, `window.CareRecords`, or
`window.Reports`. The shared app calls the matching initializer when its nav
section is first opened. `root` is that section's element and `storage` is the
shared `EldercareStorage` API. A module can render its own section inside
`root` and subscribe to `eldercare:records-changed` to refresh dependent views.

Room records used by the dashboard have a `status` property with the exact
value `"Available"` for available rooms; all room objects count toward the
total. Medicine records count as entries in the `medicines` array.

### Team/Git integration

1. Members 2 and 3 should clone the repository and create their own branches
   from the shared base (for example `feature/rooms` and `feature/medicines-care-reports`).
2. Keep implementation changes in the owned module files: `rooms.js`,
   `medicines.js`, `care.js`, and `reports.js`. These files are reserved for
   those members and are intentionally empty in the foundation branch.
3. Coordinate any required shared markup changes in `index.html` or shared
   styles in `css/style.css`; do not replace either file wholesale. Prefer
   rendering module UI within the provided section `root` from that module's
   initializer to avoid conflicts.
4. Commit and push each feature branch, then open a pull request to merge it
   into the agreed base branch. Review and resolve shared-file conflicts
   rather than force-pushing or copying one branch over another.
5. Before merging, verify script order, the shared keys and record contracts,
   and that every module works alongside Dashboard and Residents.
