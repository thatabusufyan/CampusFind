# CampusFind — University Lost & Found Portal

A responsive front-end prototype for a university lost-and-found board. Students can report missing belongings, post items they have found, and browse reports.

## Features
- Lost and Found report forms
- Search by item name, description, category, and location
- Filter by report type and category
- Sort reports by newest or oldest
- Mark an item as returned/recovered
- Delete reports created by the current user
- Dashboard statistics for total, lost, found, and recovered reports
- Responsive desktop and mobile layout
- Browser storage with localStorage
- Sample reports for a ready-to-show presentation

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Use **Report lost item** or **I found something** to add a report.

No build tools or package installation are required.

## Important limitation
This version saves reports in the browser's localStorage. Reports remain on the same browser and device. It is a functional front-end demo, not yet a shared multi-user university service. A real deployment for all students would need a backend API, shared database, authentication, and privacy controls.

## Project files
- `index.html` — page structure
- `style.css` — responsive styling
- `app.js` — report creation, search, filters, statistics, and browser storage

## Publish with GitHub Pages
1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then save.
4. Wait for GitHub Pages to publish the site; the public URL will appear on that page.

---
Student ICT project prototype · 2026


## Student ID Recovery demo

CampusFind also includes a classroom demo of **ID Recovery**:

1. Open the **ID recovery** section.
2. Try one of the sample codes: `CF-7K2P-9M` or `CF-4D8Q-2R`.
3. Register a fictional student to generate a new recovery code and QR code.
4. Scan the QR code (or open its link) to fill in the recovery lookup automatically.

**Important:** This is a front-end demonstration only. The records are stored in the current browser's local storage, and the contact details are shown after a matching code is entered. Do not enter real student information. A real university rollout needs an authenticated admin portal, a secure shared database, access controls, consent, and a privacy-safe contact process.
