# White-Label Hospital & Eye Clinic Proposal Engine — 60-Second Company Swap Guide

This project (`royal-eye-hospital/`) is architected as a **100% isolated, single-config white-label platform** (website + e-commerce checkout + appointment engine + 3-App Vision AI Suite).

## How to Swap to a New Prospect / Company Next Time

1. **Duplicate this folder** to a new slug (e.g., `cp -R royal-eye-hospital/ <new-hospital-slug>/`).
2. **Edit ONE file — [`tenant-config.js`](tenant-config.js)**:
   - Update `tenantId`, `storagePrefix` (e.g., `nhc_v1_`), `orderRefPrefix`, and `apptRefPrefix` so browser storage stays 100% isolated.
   - Update `companyName`, `shortBrand`, `motto`, `estYear`, `address`, `email`, `primaryPhone`, `whatsappNumber`, `hours`, `socials`, and `settlementBank`.
   - Swap `theme` hex tokens (`primary`, `accent`, `gold`, `navy`) — the CSS variables update automatically across every page and Vision AI app.
   - Replace `facilities`, `servicePillars`, `clinicians`, `hmos`, `testimonials`, and `catalog`.
   - Update `visionAi` app names (`patientAppName`, `clinicAppName`, `partnerAppName`).
3. **Swap photos in `media/real/`**:
   - `logo-color.png`, `logo-white.png`, `hospital-outside.jpg`, `dr-omale-charles.png` (or update filenames in `tenant-config.js -> media`), `staff-team.jpg`, `clinic-photo-3.jpg`, `outreach-1.jpg`.
   - Update `favicon.svg` to match the new client's emblem.
4. **Update `<title>` / `<meta>` tags** across the HTML shells (optional quick find/replace on the company display name).
5. **Deploy to GitHub Pages** under `https://discointrade.github.io/siraOS/<new-hospital-slug>/` — completely isolated from siraOS and every other client site.
