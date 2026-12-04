# Best Staff Generator

A static, client-side web app for generating **1080 × 1350** "Best Staff" (and Best Kabid / Kadiv / Head) Instagram poster PNGs for **Genshiken ITB**, either one at a time or in batch from a CSV + photo folder.

## Features

- **Single poster editor** — Pick a month, title (`Best Staff`, `Best Kabid`, `Best Kadiv`, `Best Head`), staff name, department/division, and upload a staff photo to preview and download a `1080 x 1350` PNG.
- **Department theming** — Automatically applies department-specific color palettes, taglines, and logos from [`logos/`](logos/).
- **Batch CSV → ZIP export** — Upload a folder of staff photos and a CSV file to generate and download all posters as a single `.zip` archive directly in the browser.
- **Zero build step / offline-friendly** — Plain HTML, CSS, and vanilla JavaScript with embedded fallback logo data in `logo-data.js`.

## Usage

### Run locally

Open `index.html` directly in a browser, or serve the folder with any static HTTP server:

```bash
python -m http.server 4173
```

Then visit `http://127.0.0.1:4173`.

### Single poster

1. Choose **Month**, **Title**, **Staff name**, and **Department / division**.
2. Upload a **Staff photo**.
3. Click **Download PNG**.

### Batch CSV export

1. Prepare a CSV file with the header:
   ```csv
   month,title,staffName,department,photoFile
   May,Best Staff,Jane Doe,Human Capital Management,jane.png
   ```
2. Under **Batch CSV**, select all matching **Staff photos** first (`photoFile` must match the selected image file name).
3. Select the **CSV file** and click **Generate ZIP**.

*(Monthly `*.csv` files and `*_photos/` folders are gitignored so staff photos and spreadsheets stay local.)*

## Project Structure

```text
.
├── index.html               # App layout and form controls
├── styles.css               # UI styling
├── app.js                   # Canvas poster renderer, CSV parser, ZIP builder
├── logo-data.js             # Embedded base64 logo assets (file:// fallback)
├── logos/                   # Genshiken & department logo PNGs
└── scripts/visual-check.js  # Optional Playwright visual snapshot helper
```
