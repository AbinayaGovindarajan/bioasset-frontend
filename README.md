# BioAsset Frontend

This is the frontend of my BioAsset project, a hospital medical equipment and maintenance portal. It is made with plain HTML, CSS and JavaScript, and it talks to my Spring Boot backend.

Backend: https://github.com/AbinayaGovindarajan/bioasset-backend

## Why I built this

As a Biomedical Engineering graduate, I know how hard it is to keep track of so many devices and their service dates. This app helps a biomedical engineer see everything in one place, so equipment is maintained on time, stays safe for patients, and lasts longer.

## Pages

- Splash screen with the logo animation
- Register and login
- Dashboard with counts for total, active, due in 7 days (orange) and overdue (red)
- Devices, grouped by risk level or by department
- Maintenance, with the nearest due date first and a green tick once a device is serviced
- Audit logs for NABH / JCI inspections, with a print option
- A button in the corner to add a new device
- Profile circle in the navbar that shows the registered hospital details

## How to run

1. Start MySQL and the backend (it runs at http://localhost:8080)
2. Open this folder in VS Code
3. Right click index.html and choose Open with Live Server

The backend URL is set in js/api.js.

## Folder structure

- index.html, login.html, register.html, dashboard.html, devices.html, maintenance.html, audit.html
- css/style.css
- js/ has one file for each page, plus api.js (fetch helper) and common.js (navbar and add device popup)

## Author

**Abinaya Govindarajan** : Java Full Stack developer | Biomedical Engineering graduate
