# Changelog — Hamyar Admin Panel (`admin-panel`)

All notable changes to the Hamyar Admin Panel web application will be documented in this file with exact date, time, and version tags.

---

## [v1.0.0] - 2026-07-26 09:30 (+03:30)

### Added
- **Admin Actions Audit Section**: Added `/actions` and `/actions/[id]` routes with summary stats cards, filter toolbar (targetType, HTTP method, keyword search), responsive table, and JSON payload viewer modal.
- **Sidebar & Dashboard Integration**: Added **اقدامات مدیران** item to `Sidebar.tsx` and recent actions widget to `dashboard/page.tsx`.
- **Core Dashboard**: Implemented Next.js 14 App Router administration web app with Persian RTL layout (`dir="rtl"`) and Vazirmatn font.
- **Management Modules**: Users, Ambassadors pending verification, Disputes, Payments, CMS Blog/Pages/Settings, Notifications, and System Health.
