# CampusFind — University Lost & Found Portal

A polished, responsive front-end prototype for a university lost-and-found board.

## Features
- Create Lost and Found reports
- Optional item picture upload (JPG, PNG or WebP; compressed in the browser)
- Search, filter, and sort reports
- Only the browser profile that created a report can mark it recovered or delete it
- Dashboard statistics, refreshed visual design, and responsive layout
- No pre-filled sample reports or ID recovery demo

## Run locally
Open `index.html` in a modern browser. Choose **Report lost item** or **I found something**, enter the details, and optionally attach a picture.

## Important limitations
This is a front-end student project prototype. Reports and pictures are saved in localStorage on the same browser and device, not shared across devices. Uploader-only controls are a basic browser-profile check, not secure authentication. Anyone using the same browser profile may be able to manage those reports. A real university service needs user accounts, a shared backend/database, server-side ownership checks, secure image storage, and privacy controls.

## Publish with GitHub Pages
1. Open **Settings → Pages** in the repository.
2. Set **Source** to **GitHub Actions**.
3. The workflow deploys on pushes to `main`.
4. Public URL: https://thatabusufyan.github.io/CampusFind/

---
Student ICT project prototype · 2026
