# PageTurn — Library Management System

A responsive Library Management System project. The repository contains the original HTML/CSS/JavaScript demo plus a Python Flask + MySQL backend foundation.

## Main files
- `index.html`, `style.css`, `script.js` — responsive front-end prototype with book catalog, stories and magazine sections.
- `app.py` — Flask API for accounts, book management, loans, fines, reservations, notifications, feedback and reports.
- `schema.sql` — MySQL database tables.
- `requirements.txt` — Python dependencies.
- `.env.example` — local configuration template (copy to `.env`; never commit real secrets).
- `BACKEND_SETUP.md` — setup instructions and current implementation status.

## Front-end demo
- Dashboard counts, book catalog, search and filters.
- Add books, demo issue/return.
- Stories and magazine sections, including optional magazine cover image URL.
- Browser localStorage is used by the front-end demo only.

## Backend API foundation
- Student registration and role-based login/logout.
- Student profile and password change.
- Admin-only book create/update/delete and book search.
- Issue/return endpoints, due dates and late fine calculation.
- Student borrowing history, reservations, notifications and feedback.
- Admin summary and overdue report endpoints.

See [BACKEND_SETUP.md](BACKEND_SETUP.md) for setup instructions and the remaining work.

## Important
GitHub Pages can host only the static front-end; it cannot run Flask or connect to MySQL. The API needs a Python-capable server and a separately configured MySQL database. Several items from the full project feature list still need UI integration or completion (including password-reset email delivery, fine-payment workflow, reminder scheduling, full author/category management, and detailed reports). Do not use this prototype for real student records until security hardening and deployment are complete.
