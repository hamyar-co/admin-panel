# Hamyar Admin Panel (`admin-panel`)

> **Production Repository**: [https://github.com/hamyar-co/admin-panel](https://github.com/hamyar-co/admin-panel)  
> **Version**: `1.0.0`

Management and administration web application for Hamyar platform, built with **Next.js 14 (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**.

---

## 💻 Features & Sections

- **داشبورد (Dashboard)**: Real-time statistics, request metrics, sign-up charts, and recent admin actions widget.
- **کاربران و مدیران (Users & Admins)**: User management, admin creation, role assignments, account verification.
- **سفیران (Ambassadors)**: Ambassador verification, KYC document review, status management.
- **درخواست‌ها و اختلافات (Requests & Disputes)**: Live service requests monitoring and dispute resolution workflow.
- **پرداخت‌ها (Payments)**: Wallet transactions, escrow holds, payout approvals.
- **اقدامات مدیران (Admin Actions Audit)**: Audit log section capturing all admin actions with search, filters (targetType, HTTP method), data table, and JSON payload viewer modal (`/actions`).
- **مدیریت محتوا (CMS)**: Blog posts, custom pages, site settings, and landing content editor.
- **سلامت سیستم (Health)**: Live status monitoring of backend microservices.

---

## 🚀 Getting Started

### Installation
```bash
yarn install # or npm install
```

### Running Development Server
```bash
yarn dev # or npm run dev
```
Open `http://localhost:3003` to view the admin panel.

### Production Build
```bash
yarn build
yarn start
```

---

## 📝 Documenting Changes
Update `CHANGELOG.md` whenever new pages, dashboard widgets, or API integrations are modified.
