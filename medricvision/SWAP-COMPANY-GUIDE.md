# White-Label Ophthalmic Clinic & Donation Platform — 60-Second Company Swap Guide

This project (`medricvision/`) is built as a **100% isolated, single-config white-label proposal platform** containing:
- Flagship Cinematic Multi-Page Clinic Website (Hero Slider, Illuminated Optical Frames Rack, Services, Team, 32+ HMOs, Geo-Smart Checkout, Calendar Booking, Admin CMS)
- **Community Eye Care Outreaches & Surgical Training + Online Free Eye Care Donation Platform**
- **3-Edition Isolated Vision AI Mobile Suite** (`vision-ai/` — Patient AI · Clinic OS · Partner Clinic Pro + Native Android APKs + iOS `.mobileconfig`)

## How to Swap to a New Eye Clinic / Hospital Prospect Next Time

1. **Duplicate this folder** to a new client slug:
   ```bash
   cp -R medricvision/ <new-clinic-slug>/
   ```
2. **Edit ONE config file — [`tenant-config.js`](tenant-config.js):**
   - Update `tenantId`, `storagePrefix` (e.g., `ace_v1_`), `orderRefPrefix`, `apptRefPrefix`, and `donationRefPrefix` so browser storage stays 100% isolated.
   - Update `companyName`, `legalName`, `shortBrand`, `tagline`, `mdName`, `mdBio`, `address`, `email`, `primaryPhone`, `secondaryPhone`, `hotlinePhone`, `whatsappNumber`, `hoursWeekday`, `hoursSaturday`, and `socials`.
   - Swap `theme` hex tokens (`primary`, `sapphire`, `aqua`, `gold`, `navy`) to match the new client's brand logo.
   - Replace `heroSlides`, `facilities`, `servicePillars`, `clinicians`, `hmos`, `catalog`, `donationConfig`, and `visionAi`.
3. **Swap the client's brand photos in `media/real/`** (keep filenames or update paths in `tenant-config.js`):
   - `logo-color.png`, `logo-white.png`, `mv-lekki-clinic-interior.jpg`, `mv-oct-glaucoma-suite.jpg`, `mv-clinician-refraction.jpg`, `mv-clinician-portrait.jpg`, `mv-ophthalmic-surgery.jpg`, `mv-optical-rack-real.jpg`.
4. **Run the automated white-label rebrand helper** to update all static `<title>`, `<meta>`, `vision-ai/` manifests, and iOS profiles in one shot:
   ```bash
   python3 rebrand-tenant.py --old-slug medricvision --new-slug <new-clinic-slug> --old-name MedricVision --new-name "<New Clinic Name>"
   ```
5. **Deploy ONLY `<new-clinic-slug>/` to GitHub Pages** (`https://discointrade.github.io/siraOS/<new-clinic-slug>/`) — completely isolated from siraOS and every other client site.
