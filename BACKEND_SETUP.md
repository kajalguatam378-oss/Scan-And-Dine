# PageTurn Library Management System — Backend Setup

The current browser-only website is a prototype. This repository now includes a Flask + MySQL API foundation for real accounts and library records.

## 1. Requirements
- Python 3.10+
- MySQL Server
- VS Code (recommended)

## 2. Install
Open the project folder in VS Code Terminal:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

If PowerShell blocks activation, use:
```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

## 3. Create the database
Open MySQL Workbench or MySQL command line and run the contents of `schema.sql`.

Copy `.env.example` to `.env`, then enter your local MySQL username/password and a long random SECRET_KEY. Never upload your real `.env` file or passwords to GitHub.

## 4. Create the first admin
```powershell
flask --app app create-admin
```
Enter the admin name, email and password when prompted. No default admin password is included.

## 5. Start the API
```powershell
flask --app app run
```
Open the complete website: http://127.0.0.1:5000/\nAPI health check: http://127.0.0.1:5000/api/health\n\nKeep the terminal running while using the site. Use the Login section to register a student or sign in. Create the first administrator account with the command above, then sign in using that admin email and password.

## Implemented API foundation
- Student registration and login; admin login uses the same secure login route and role.
- Logout, profile view/update, change password.
- Book list/search, add/update/delete (admin-only).
- Book issue/return, due dates, late-day fine calculation.
- Student loan history, reservations, notifications and feedback.
- Admin dashboard summary and overdue report.
- MySQL tables for authors, categories, ISBN, book images, loans, fines, reservations, reports, notifications and password reset tokens.

## Still needs completion before production
- Continue connecting remaining HTML pages/forms to API routes and expand the admin/student dashboards. The initial login, student registration, admin metrics, student loan history, book creation, issue and overdue-return controls are now connected.
- Implement email delivery and the token-verified password-reset completion screen. The forgot-password endpoint intentionally does not reveal whether an account exists; email sending is not configured yet.
- Add fine-payment workflow, returned-history filters, student/fine reports, due-date reminder scheduler, contact/about pages, and full author/category CRUD screens.
- Configure HTTPS, secure session cookies, CSRF protection, backups, rate limiting, and production hosting before using real student data.

**Important:** GitHub Pages only serves static files; it cannot run this Flask API or connect to MySQL. Deploy the Python backend to a Python-capable host and configure its database separately. Do not enter real student records in the static demo.
