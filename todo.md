# PageTurn — Library Management System Roadmap

## Existing front-end demo
- [x] Responsive library dashboard and book catalog.
- [x] Search by title, author and category; availability filters.
- [x] Add books and demo issue/return using browser storage.
- [x] Stories and magazine sections with optional magazine cover URL.

## Backend foundation added
- [x] Flask application and MySQL connection configuration.
- [x] MySQL schema for users, students, books, authors, categories, loans, fines, reservations, feedback, notifications and password reset tokens.
- [x] Student registration and role-based login/logout.
- [x] Student profile view/update and change password.
- [x] Admin-only book add/update/delete.
- [x] Book search API.
- [x] Issue/return API, due dates and late fine calculation.
- [x] Student loan history and book reservations.
- [x] Notifications and feedback API.
- [x] Admin summary and overdue report APIs.

## Remaining before all 44 requested features are complete
- [ ] Connect existing front-end pages/forms to Flask API; build admin and student dashboards.
- [ ] Add admin/student profile management screens and account activation controls.
- [ ] Complete author/category CRUD and book image upload management.
- [ ] Add due-date reminder scheduler and email notification delivery.
- [ ] Complete forgot-password token verification and trusted email delivery.
- [ ] Add fine payment recording/status management.
- [ ] Add returned-books history and student-wise borrowing history screens.
- [ ] Add reservation queue and librarian fulfilment workflow.
- [ ] Complete student views for current loans, due dates and fines.
- [ ] Add total-student, overdue, fine-collection and other downloadable reports.
- [ ] Add About Library and Contact Us pages.
- [ ] Add admin screens for feedback/reviews and notification management.
- [ ] Add CSRF protection, rate limiting, HTTPS, secure production configuration and backups.
- [ ] Test all 44 features and deploy backend + MySQL to a suitable host.

See `BACKEND_SETUP.md` for setup instructions.
