# Hospital Management System (React + Vite)

A modern, single-page hospital management UI built with React, Vite, and Mantine. It includes CRUD for Patients, Doctors, Appointments, and Billing with local storage persistence, search/sort/pagination, filters, CSV export, and polished UI/UX.

## Tech stack
- React 19 + Vite 7
- Mantine UI (core, notifications, modals, dates) with dark/light theme toggle and persisted color scheme
- React Router v6 with lazy-loaded routes and Suspense
- ESLint (flat config) and React Fast Refresh

## Getting started
1. Install dependencies
   - `npm install`
2. Run dev server
   - `npm run dev`
3. Lint
   - `npm run lint`
4. Build
   - `npm run build`

## Project structure (high-level)
- `src/main.jsx` – App bootstrap with Mantine providers and theme
- `src/App.jsx` – Router setup and providers
- `src/layouts/MainLayout.jsx` – AppShell header/nav with icons and theme toggle
- Contexts (localStorage-backed with seed data):
  - `src/contexts/PatientsContext.jsx`
  - `src/contexts/DoctorsContext.jsx`
  - `src/contexts/AppointmentsContext.jsx`
  - `src/contexts/BillingContext.jsx`
- Pages:
  - `src/pages/Dashboard.jsx` – KPIs and upcoming appointments
  - `src/pages/Patients.jsx`, `PatientNew.jsx`, `PatientEdit.jsx`
  - `src/pages/Doctors.jsx`, `DoctorNew.jsx`, `DoctorEdit.jsx`
  - `src/pages/Appointments.jsx`, `AppointmentNew.jsx`, `AppointmentEdit.jsx`
  - `src/pages/Billing.jsx`, `BillNew.jsx`, `BillEdit.jsx`, `NotFound.jsx`
- Components: `PatientForm.jsx`, `DoctorForm.jsx`, `AppointmentForm.jsx`, `BillingForm.jsx`, `ErrorBoundary.jsx`, `DetailsDrawer.jsx`, `ThemeToggle.jsx`
- Utilities: `src/utils/csv.js`

## Features implemented
- Global
  - Dark/light theme with persisted color scheme
  - AppShell layout with iconized navigation and Suspense-based route code-splitting
  - Error boundary and 404 page
- Patients
  - CRUD (create/edit/delete) with form validation basics
  - Search, sort, pagination; gender filter; CSV export; details drawer
- Doctors
  - CRUD with specialty and department fields
  - Search, sort, pagination; specialty filter; CSV export; details drawer
- Appointments
  - CRUD with patient/doctor linking and DateTime picker
  - Search, sort, pagination; status filter; CSV export; details drawer
- Billing
  - CRUD invoices with patient link, date, amount, status, notes
  - Search, sort, pagination; status and date range filters; CSV export; details drawer
- Data & persistence
  - LocalStorage-backed stores with sample seed data and incremental IDs

## Usage notes
- Data is stored in the browser’s LocalStorage; clearing site data will reset records.
- CSV Export buttons download the currently filtered/sorted rows.
- Use the top-right theme toggle to switch color scheme.

## What’s next (recommended roadmap)
1. Data layer
   - Replace LocalStorage with a real API (REST/GraphQL) and add data fetching states
   - Introduce data validation schemas (zod/yup) and stronger runtime checks
2. Auth & roles
   - Add authentication and role-based access (admin/doctor/reception/billing)
3. UX polish
   - Column resizing and reordering; sticky actions column; column visibility menu
   - Row selection + bulk actions (bulk delete/export/status updates)
   - Print-friendly views and PDF export for details (appointments, invoices)
4. Forms
   - Client-side validation messages and masks (phone/email), input helpers
5. Internationalization & accessibility
   - i18n (react-i18next) and a11y audit with focus management and keyboard flows
6. Testing & quality
   - Unit tests (Vitest/RTL) and E2E tests (Playwright/Cypress)
   - Prettier integration and CI (GitHub Actions) for lint/build/test
7. Performance
   - Virtualize large tables, code-split heavy pages, and audit bundle size
8. Deployment
   - Containerize with Docker and provide production build/run instructions

## Scripts
- `npm run dev` – Start development server
- `npm run build` – Build for production
- `npm run preview` – Preview production build
- `npm run lint` – Run ESLint
