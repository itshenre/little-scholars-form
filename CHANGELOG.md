# Changelog

All notable changes to Little Scholars Services will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-09

### Added
- Staff login with security (httpOnly cookies, session-based)
- Hide archived records option on submissions dashboard
- Two-column grid layout for assessment interview answers
- Spanish and Chinese translations for Steps 3, 4, 5, 8, 10
- Language selector in header with globe icon
- Bug reporting feature with Microsoft Teams notifications
- App version display in footer with date
- Features page for staff to view what's new
- Default dashboard view shows "New" intakes first

### Fixed
- Rebuilt Submission database model
- Assessment interview layout grid alignment

### Security
- Login required for all staff data access
- Staff can only change their own password
- Parent invites require valid token to submit

---

## [0.0.0] - 2026-10-01

### Added
- Initial release of Little Scholars Services intake form
- Multi-step form with service selection (ABA, Speech, Occupational Therapy)
- Staff dashboard to review and manage intakes
- Send intake links to parents via email (7-day secure links)
- Multi-language support (English, Spanish, Chinese)
- Submission versioning and change tracking
- Internal notes for staff collaboration
- Mobile-friendly design
