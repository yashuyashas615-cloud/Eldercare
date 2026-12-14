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
`careRecords`. All values are JSON arrays. Resident records and cross-module
functions will be documented here as the foundation is implemented.
