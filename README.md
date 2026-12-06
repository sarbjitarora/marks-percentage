# ScorePilot – Class X Percentage Simulator

A static, mobile-first marks calculator. No backend, account, database, build step, or third-party dependency is required.

## Features
- Board marks out of 80 and internal marks out of 20 for each subject
- Live subject totals, aggregate marks, average, and percentage
- Add/remove subjects and rename the defaults
- Copy the first subject's board and internal marks to every subject with one click
- Target percentage calculator for unfilled subjects
- Input validation, reset, and local browser persistence
- PWA manifest and service worker for install/offline support when hosted over HTTPS

## Run locally
Open `index.html` in a modern browser. The calculator works directly from the file. PWA installation/offline caching requires hosting over HTTPS (or localhost).

## Deploy to GitHub Pages
1. Extract this ZIP.
2. Upload **the contents** of the extracted `percentage-simulator` folder to the root of your repository (so `index.html` is at the repository root).
3. In GitHub, open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/(root)`, then Save.
5. Wait for the Pages deployment. Your site URL will appear in that section.

Cloudflare Pages can also deploy the repository with no build command and `/` as the output directory.

## Data and privacy
Marks are stored only in the browser's `localStorage` on that device/browser. They are not uploaded anywhere. Clearing site data or using another browser/device will not carry the marks over.

## Mark calculation
For `N` subjects:
- Maximum aggregate = `N × 100`
- Aggregate = sum of each completed subject's board + internal marks
- Percentage = aggregate ÷ maximum aggregate × 100

The target calculator treats a subject as completed only when both board and internal marks are entered. Blank marks are treated as not yet entered, not as zero.

## Files
- `index.html` – app structure
- `styles.css` – responsive styling
- `app.js` – calculator logic and local persistence
- `manifest.webmanifest` and `sw.js` – PWA support
- `assets/icon.svg` – app icon
