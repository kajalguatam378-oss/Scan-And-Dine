# PageTurn — Library Management System

A responsive library management project built with HTML5, CSS3, JavaScript, Python Flask and MySQL.

## Main features
- Role-based admin and student login/logout.
- Student registration and profile management.
- Book catalog, title/author/category/ISBN search, availability and cover images.
- Admin book create, edit and delete.
- Issue, return, due dates, overdue tracking and late fine calculation.
- Student borrowing history, reservations and notifications.
- Fine payment status recording and collection reports.
- Author and category management.
- Student, overdue and fine reports with CSV downloads.
- Contact Us, About Library and feedback/reviews.
- Password change and token-based reset flow.
- Stories and magazine shelf with optional cover image URLs.

## Technology
- Frontend: HTML5, CSS3, JavaScript
- Backend: Python Flask
- Database: MySQL

## Setup
Read [BACKEND_SETUP.md](BACKEND_SETUP.md). Run Flask locally to use the connected forms and dashboards. Create the database with `schema.sql`, configure local values in `.env`, create an admin with `flask --app app create-admin`, then run `flask --app app run`.

## Important deployment notes
GitHub Pages serves only static files. It cannot run Flask or MySQL. Deploy the Flask application to a Python-capable host and provision MySQL separately. Configure SMTP to deliver password-reset emails and schedule `flask --app app send-due-reminders` daily for in-app due reminders.

Fine payment is currently recorded manually by an administrator; no payment gateway is connected. Book cover images use URLs rather than uploaded files. Security hardening and full end-to-end testing are required before production use. Do not use real student data on an unconfigured deployment.
