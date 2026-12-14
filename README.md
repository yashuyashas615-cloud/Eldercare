# ELDERCARE – Senior Citizen Care and Management System

## Introduction

ELDERCARE is a small browser-based system for organizing information in a
senior care home. Staff can manage residents, rooms, medicines, daily care
activities, and summary reports from one dashboard.

The project is made for a college Git Mini Project. It uses no server or
database. Records are saved in the browser's LocalStorage.

## Problem statement

Care homes need to keep resident details and daily care information organized.
When this information is kept in separate notes, it can be difficult to find
current room assignments, medicine schedules, and activity records. ELDERCARE
provides one simple place to review and update these records.

## Objectives

- Keep resident information in one place.
- Assign residents to rooms and check room capacity.
- Record medicine schedules and daily care activities.
- Show useful counts in reports.
- Store project data in browser LocalStorage.
- Practice working as a team with Git branches and pull requests.

## Technologies used

- HTML
- CSS
- Vanilla JavaScript
- Browser LocalStorage
- Git and GitHub

## Project modules

1. **Dashboard** – Shows a summary and recently registered residents.
2. **Residents** – Adds, edits, searches, and manages resident profiles.
3. **Rooms** – Shows rooms, capacity, availability, and resident assignments.
4. **Medicines** – Manages medicine details, dates, and Taken/Pending status.
5. **Daily Care Records** – Saves, edits, searches, and deletes resident
   activity records.
6. **Reports** – Summarizes residents, rooms, medicines, and care records;
   exports resident information as CSV.

## Features

- Responsive navigation for all project modules.
- Resident records are linked to other modules using the resident ID.
- Shared records are saved as arrays under the LocalStorage keys `residents`,
  `rooms`, `medicines`, and `careRecords`.
- Care records can be searched and filtered by resident and activity date.
- Reports read the same LocalStorage records used by the other modules.
- Resident information can be downloaded as a CSV file.

## Folder structure

```text
Eldercare/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── storage.js
│   ├── residents.js
│   ├── rooms.js
│   ├── medicines.js
│   ├── care.js
│   └── reports.js
├── README.md
└── .gitignore
```

## How to run the project

1. Clone the repository or download its source code.
2. Open the project folder.
3. Open `index.html` in a modern web browser.
4. Use the navigation menu to open each module.

No package installation or server is required. Data stays in the LocalStorage
of the browser where it was entered. Clearing browser data removes these
records.

## Shared data and integration

The modules use `js/storage.js` to read and save the shared LocalStorage keys.
Each key stores a JSON array. Do not make a second copy of resident data:
medicine and care records refer to residents by their existing `id`.

The application loads the storage and resident scripts, then the feature
modules, and finally `js/app.js`. Each feature module initializes when its
navigation section is first opened and renders inside the existing section.

## Git commands and branching workflow

The repository's current default branch is `master`. Start each piece of work
from the shared base and use a separate feature branch:

```bash
git clone https://github.com/yashuyashas615-cloud/Eldercare.git
cd Eldercare
git switch master
git pull origin master
git switch -c feature/care-records-reports
```

Commit only the files for the feature you are working on:

```bash
git add js/care.js
git commit -m "feat: add daily care records"

git add js/reports.js
git commit -m "feat: add reports module"

git add README.md
git commit -m "docs: describe ELDERCARE project"

git push -u origin feature/care-records-reports
```

Open a pull request from `feature/care-records-reports` into `master`. Review
the changes and resolve any conflicts before merging. Do not force-push shared
branches or replace another member's work.

## Screenshots

Add screenshots of the dashboard, resident list, room management, medicine
management, daily care records, and reports here when available. Screenshots
can be saved in a `screenshots/` folder and linked from this section.

## Conclusion

ELDERCARE demonstrates how a small care home can organize resident and care
information in a simple web application. The project also gives team members
practice with JavaScript, LocalStorage, Git branches, and pull requests.
