# Software Requirements Specification (SRS)

## CivicShield — Road Hazard, Emergency & Blood Donation Platform

| | |
|---|---|
| **Document version** | 1.0 |
| **Date** | November 2026 |
| **Author** | Shahedul Islam Joy |
| **Institution** | Daffodil International University (DIU) |
| **Project type** | Software Engineering Capstone Project |
| **Supervisor** | _Partho Chanda_ |
| **Student ID** | _241-35-472_ |
| **Structure** | Follows the section layout of IEEE Std 830 (SRS) |

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [System Features — Functional Requirements](#3-system-features--functional-requirements)
4. [External Interface Requirements](#4-external-interface-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [Data Requirements](#6-data-requirements)
7. [Requirements Status Summary](#7-requirements-status-summary)
8. [Out of Scope and Future Work](#8-out-of-scope-and-future-work)
- [Appendix A — Lifecycles](#appendix-a--lifecycles)
- [Appendix B — Module Traceability](#appendix-b--module-traceability)
- [Appendix C — Requirement Engineering Process](#appendix-c--requirement-engineering-process)
- [References](#references)

> **How to read the Status column.** Every functional requirement carries a status that was checked
> against the source code, not assumed:
> **Implemented** = works end to end (backend and user interface);
> **Partial** = part of it works, the Note column says what is missing;
> **Planned** = specified but not built yet.

---

## 1. Introduction

### 1.1 Purpose
This document specifies the requirements of **CivicShield**, a web platform that lets citizens report
road hazards and accidents, reach emergency services, send an SOS without logging in, and coordinate
blood donation. It is written for the project supervisor and evaluators, the development team, and
anyone who maintains or extends the system.

### 1.2 Problem Statement
Bangladesh has a national emergency number (**999**), which is call-based and meant for true emergencies.
To the author's knowledge there is no widely used, organised channel for citizens to report everyday road
hazards (potholes, waterlogging, broken street lights, fallen trees) that later cause accidents, nor a single
place where they can see what has been reported, how it is progressing, and who is handling it. Blood
requests are often shared informally on social media, where patient details and phone numbers are
frequently posted openly (an observation by the author, not a surveyed figure).

### 1.3 Scope
CivicShield provides:
1. **Hazard & accident reporting** with photo, exact map location and status tracking.
2. **A public safety map** that anyone can view without an account.
3. **An emergency directory** (Ambulance, Police, Fire, 999) with one-tap calling.
4. **Emergency / SOS requests**, including a guest flow that needs no account, with a tracking code.
5. **Blood donation coordination** with privacy-controlled contact sharing, two-sided confirmation,
   dispute handling and a reward-point system.
6. **Role-based dashboards** for Citizens, Staff and Admins, with in-app notifications and analytics.

CivicShield is **complementary to 999, not a replacement**. It does not dispatch real ambulances, track
vehicles live, send SMS, or process payments (see [Section 8](#8-out-of-scope-and-future-work)).

### 1.4 Definitions, Acronyms and Abbreviations

| Term | Meaning |
|---|---|
| SRS | Software Requirements Specification |
| FR / NFR | Functional / Non-Functional Requirement |
| RBAC | Role-Based Access Control |
| JWT | JSON Web Token (signed login token carrying user id and role) |
| OAuth 2.0 | Delegated login standard, used here for Google sign-in |
| SOS | Emergency request that must be sendable without an account |
| Tracking code | Code such as `SOS-7F3A9C` returned for an SOS; used with a phone number to check status |
| Division / District / Upazila / Union | Bangladesh's four administrative levels, from largest to smallest |
| Requester / Donor | In blood donation: the citizen who needs blood / the citizen who offers to give it |
| Dispute | Disagreement between requester and donor about whether a donation happened |

### 1.5 References
See [References](#references).

### 1.6 Document Overview
Section 2 describes the product and its users. Section 3 lists functional requirements by module.
Sections 4 and 5 cover interfaces and quality attributes. Section 6 summarises the data. Section 7
reports implementation status, Section 8 lists what is deliberately left out.

---

## 2. Overall Description

### 2.1 Product Perspective
A new, self-contained web application with a React front end, a Node.js/Express REST API and a MySQL
database. It reuses free external services only: Google sign-in, OpenStreetMap map tiles (via Leaflet)
and the browser geolocation API. It sits alongside the national 999 service rather than integrating with it.

### 2.2 Product Functions (summary)

| # | Module | One-line description |
|---|---|---|
| 1 | Authentication & access | Google login for citizens, password login for Staff/Admin, role-based access |
| 2 | Hazard & accident reporting | Report, map, assign, resolve and rate road problems |
| 3 | Emergency directory | Public list of emergency numbers with one-tap call |
| 4 | Emergency / SOS | Guest-friendly SOS with tracking code and staff dispatch workflow |
| 5 | Notifications | In-app bell notifications for status changes and assignments |
| 6 | Blood donation | Request, interest, donor selection, contact unlock, confirmation, disputes |
| 7 | Rewards | Points, badges, history and redemption requests for donors |
| 8 | Admin & analytics | Assignment, user/staff/directory management, statistics |

### 2.3 User Classes and Characteristics

| User class | Description | How they sign in |
|---|---|---|
| **Guest** | Any visitor. Can view the safety map, directory and blood feed, send an SOS and track it. | No account |
| **Citizen** | Registered member of the public. Reports hazards, requests blood, donates, earns rewards. | Google (OAuth 2.0) |
| **Staff** | Operational user created by an Admin. Handles hazard reports and emergency requests assigned to them. Read-only access to the blood feed. | Email + password |
| **Admin** | System manager. Assigns work, manages staff/directory/users, resolves disputes, approves redemptions, views analytics. | Email + password (seeded) |

### 2.4 Role-Access Matrix

| Capability | Guest | Citizen | Staff | Admin |
|---|:--:|:--:|:--:|:--:|
| View safety map, directory, blood feed | Yes | Yes | Yes | Yes |
| Send SOS and track it | Yes | Yes | Yes | Yes |
| Submit hazard report | – | Yes | – | – |
| View own reports / SOS list | – | Yes | – | – |
| Request blood / show donor interest / confirm donation | – | Yes | – | – |
| Redeem reward points | – | Yes | – | – |
| Handle assigned reports and emergency requests | – | – | Yes | – |
| Assign reports and requests to Staff | – | – | – | Yes |
| Manage directory, staff, user status | – | – | – | Yes |
| Resolve blood disputes, approve redemptions | – | – | – | Yes |
| View analytics dashboard | – | – | – | Yes |
| Receive in-app notifications | – | Yes | Yes | Yes |

### 2.5 Operating Environment
- **Client:** any modern browser (Chrome, Edge, Firefox, Safari) on desktop or phone.
- **Server:** Node.js 18 or newer; MySQL 8 or newer (MariaDB was used for automated testing).
- **Network:** internet access is needed for Google sign-in and map tiles.

### 2.6 Design and Implementation Constraints
- Front end: React (Vite). Back end: Node.js + Express. Database: MySQL.
- Maps must use Leaflet + OpenStreetMap (no paid map API).
- Citizen authentication must use Google OAuth 2.0.
- The architecture is a layered (three-tier) design: presentation, application, data access.

### 2.7 Assumptions and Dependencies
- Citizens own a Google account and a device with a browser; GPS is optional because the map can be clicked.
- Google OAuth, OpenStreetMap tile servers and the free Bangladesh administrative dataset stay available.
- Real-world blood donation and emergency response happen offline; the system records and coordinates, it does not perform them.
- A citizen's phone number is available (entered when sending an SOS) before contact details can be shared between donor and requester.

---

## 3. System Features — Functional Requirements

### 3.1 FR-0 Authentication and Access Control

| ID | Requirement | Status | Note |
|---|---|---|---|
| FR-0.1 | The system shall let a Citizen register and sign in with Google OAuth 2.0, creating the account on first login. | Implemented | Needs real Google credentials in `backend/.env` |
| FR-0.2 | The system shall let Staff and Admin sign in with email and password; passwords shall be stored only as bcrypt hashes. | Implemented | |
| FR-0.3 | The system shall issue a signed JWT carrying user id and role on login, with a configurable expiry (default 7 days). | Implemented | |
| FR-0.4 | The system shall show only the navigation items and routes permitted for the user's role, and the API shall enforce the same rules (401 without a token, 403 for the wrong role). | Implemented | Enforced in both route guards and backend middleware |
| FR-0.5 | Only an Admin shall be able to create Staff accounts; the system shall generate a temporary password and show it once to the Admin. | Implemented | Forced password change on first login is not implemented |
| FR-0.6 | The system shall provide a seeded default Admin account so the first login is possible. | Implemented | Password must be changed after first use |
| FR-0.7 | A deactivated account shall not be able to sign in. | Partial | Enforced for Staff/Admin password login; not checked on Google login, and tokens already issued stay valid until they expire |
| FR-0.8 | The user interface shall offer a Bengali/English toggle, defaulting to Bengali. | Partial | Toggle works; translations currently cover navigation and common labels, page content is English |
| FR-0.9 | A Citizen's phone number shall be stored on their profile for use in tracking and contact sharing. | Partial | Captured through the SOS form; there is no standalone profile page yet |

### 3.2 FR-1 Hazard and Accident Reporting

| ID | Requirement | Status | Note |
|---|---|---|---|
| FR-1.1 | A Citizen shall be able to submit a report with a category (pothole, waterlogging, broken light, fallen tree, accident), a description, an optional reference link and an optional photo (JPG/PNG/WEBP, up to 5 MB). | Implemented | Back end also accepts category `others` |
| FR-1.2 | A report shall carry a location: Division → District → Upazila → Union chosen from cascading lists, plus an exact map pin set by clicking the map or using GPS. District and pin are mandatory. | Implemented | Upazila and Union are optional |
| FR-1.3 | For an accident, the report shall require a severity (minor, moderate, major, fatal) and capture vehicles involved and whether there were injuries. | Implemented | |
| FR-1.4 | For a major or fatal accident, the form shall prompt the user to also send an Emergency Request. | Implemented | Shown as a link, not an automatic request |
| FR-1.5 | A report shall move through the statuses pending → under review → in progress → resolved. | Implemented | |
| FR-1.6 | An Admin shall be able to assign a report to a Staff member; assignment sets the status to in progress and notifies that Staff member. | Implemented | Done from the Admin Analytics page |
| FR-1.7 | A Staff member shall be able to change the status only of reports assigned to them. | Implemented | |
| FR-1.8 | The reporter shall be notified whenever the status of their report changes. | Implemented | |
| FR-1.9 | A Citizen shall be able to list their own reports with status and number of confirmations. | Implemented | |
| FR-1.10 | The reporter shall be able to give a 1–5 rating and a comment once the report is resolved. | Implemented | One-rating-per-report is not enforced |
| FR-1.11 | A logged-in user shall be able to confirm (upvote) another user's report, once per report. | Partial | The API enforces one vote per user; there is no button in the interface yet |
| FR-1.12 | The public safety map shall show all reports as pins coloured by status, with filters for category and status and a "use my location" action, without requiring login. | Implemented | |
| FR-1.13 | The map shall show a density (heat) view of hazard hotspots. | Planned | Currently individual pins only |

### 3.3 FR-2 Emergency Directory

| ID | Requirement | Status | Note |
|---|---|---|---|
| FR-2.1 | The system shall publicly list Ambulance, Police, Fire and other emergency contacts with name, phone and area, without login. | Implemented | Seeded with 999 and national numbers |
| FR-2.2 | Each entry shall offer a one-tap call action (`tel:` link). | Implemented | |
| FR-2.3 | The directory shall be filterable by district. | Partial | API supports it; the page shows the full list |
| FR-2.4 | Only an Admin shall be able to add and remove directory entries. | Implemented | |
| FR-2.5 | An Admin shall be able to edit an existing entry. | Partial | API supports it; the Management page offers add and remove |

### 3.4 FR-3 Emergency Request and SOS

| ID | Requirement | Status | Note |
|---|---|---|---|
| FR-3.1 | A Guest shall be able to send an SOS with name, phone and emergency type (accident, medical, fire, police, other), and optionally a message and a map location, without logging in. | Implemented | |
| FR-3.2 | A logged-in Citizen shall be able to send an SOS; their contact phone shall be stored with the request and saved to their profile if none exists. | Implemented | |
| FR-3.3 | Staff and Admin, who have no Citizen account, shall be able to send an SOS through the public form. | Implemented | |
| FR-3.4 | The system shall generate a unique tracking code for every SOS and show it to the sender with a copy action. | Implemented | Format `SOS-XXXXXX` |
| FR-3.5 | Anyone shall be able to enter a tracking code and the phone number used to view the request status and timeline, without login. | Implemented | |
| FR-3.6 | A Citizen shall be able to see all of their own SOS requests with codes and status. | Implemented | Listed on the Track page |
| FR-3.7 | A request shall move through pending → dispatched → completed; an Admin assigns it to a Staff member (setting dispatched) and the Staff member updates only requests assigned to them. | Implemented | |
| FR-3.8 | A logged-in requester shall be notified when their request is assigned or changes status. | Implemented | Guests have no account, so they check via the tracking code |
| FR-3.9 | The requester shall be able to rate a completed request. | Partial | API exists; there is no rating screen yet |
| FR-3.10 | An Admin shall see all pending requests awaiting assignment. | Implemented | |

### 3.5 FR-4 Notifications

| ID | Requirement | Status | Note |
|---|---|---|---|
| FR-4.1 | The system shall show in-app notifications to logged-in users with an unread count on a bell icon. | Implemented | |
| FR-4.2 | A user shall be able to list notifications and mark one or all as read. | Implemented | |
| FR-4.3 | Notifications shall be generated for: report status change and assignment; request assignment and status change; blood interest, donor selection and confirmed donation; reward points and badges; redemption decisions. | Implemented | In-app only; no email, SMS or push |

### 3.6 FR-5 Admin Management and Analytics

| ID | Requirement | Status | Note |
|---|---|---|---|
| FR-5.1 | The Admin dashboard shall show total reports, resolved percentage, average resolution time and active emergency requests. | Implemented | |
| FR-5.2 | The dashboard shall show report counts by category and by district, with the resolved percentage per district. | Implemented | |
| FR-5.3 | The dashboard shall show Staff performance: reports and requests handled and average ratings. | Implemented | |
| FR-5.4 | The dashboard shall show a blood donation overview: requests by status, critical open requests, pending disputes and top donors. | Implemented | Breakdown by blood group is in the API only |
| FR-5.5 | An Admin shall be able to list users and activate or deactivate Staff and Citizen accounts. | Implemented | See FR-0.7 for enforcement |
| FR-5.6 | An Admin shall be able to create Staff accounts and manage the emergency directory. | Implemented | |

### 3.7 FR-6 Blood Donation

| ID | Requirement | Status | Note |
|---|---|---|---|
| FR-6.1 | A Citizen shall be able to post a blood request with blood group, units, urgency (normal, urgent, critical), hospital, needed-by date, division/district, and a **private** patient name and note. | Implemented | Interface collects division and district |
| FR-6.2 | The public feed shall list open requests with blood group, urgency, hospital, district, units and date, filterable by blood group and urgency and sorted critical first. | Implemented | Visible to Guest, Citizen, Staff and Admin |
| FR-6.3 | Patient name and patient note shall never be returned by any public endpoint. | Implemented | Excluded in the SQL query itself, not only hidden in the interface |
| FR-6.4 | A Citizen shall be able to press "I Can Donate" on an open request; one interest per donor per request, and never on their own request. | Implemented | Enforced by a unique database constraint |
| FR-6.5 | The requester shall see the list of interested donors (name, blood group, reward points) **without phone numbers** until one is selected. | Implemented | |
| FR-6.6 | The requester shall be able to select one donor; the other interested donors become "not selected", the request becomes "donor selected" and the donor is notified. | Implemented | |
| FR-6.7 | Only after selection shall the donor's phone be shown to the requester and the requester's name and phone be shown to the donor. | Implemented | Needs a phone on both profiles (see FR-0.9) |
| FR-6.8 | After the donation both parties shall confirm it; when both have confirmed, the donation becomes confirmed, the request completed and the donor's last donation date is updated. | Implemented | |
| FR-6.9 | Either party shall be able to raise a dispute with a reason instead of confirming; an Admin shall approve (donation counts, points awarded) or reject (request reopens for another donor). | Implemented | |
| FR-6.10 | A requester shall be able to cancel their own request that is not completed. | Implemented | Interface offers it while the request is open |
| FR-6.11 | A Citizen shall be able to store their blood group and an availability flag on a donor profile. | Partial | Stored and shown; availability is not yet used to filter or block interest |
| FR-6.12 | The system shall enforce a minimum interval between donations (for example 90 days) using the last donation date. | Planned | Date is recorded; the rule is not enforced |
| FR-6.13 | Requests past their needed-by date shall expire automatically. | Planned | Status value exists; no scheduled job yet |
| FR-6.14 | Staff shall have read-only access to the blood feed and no write actions. | Implemented | |

### 3.8 FR-7 Rewards

| ID | Requirement | Status | Note |
|---|---|---|---|
| FR-7.1 | A donor shall receive 100 points for their first confirmed donation and 50 points for each later one. | Implemented | |
| FR-7.2 | Points shall be awarded only after both-party confirmation or after an Admin approves a disputed donation, never on interest alone. | Implemented | |
| FR-7.3 | The system shall recognise milestone badges at 5, 10 and 20 confirmed donations (Bronze, Silver, Gold), notify the donor and show the current badge. | Implemented | Badge is computed from the confirmed-donation count |
| FR-7.4 | A donor shall see their points balance and full transaction history. | Implemented | |
| FR-7.5 | A donor shall be able to request redemption of up to their balance; an Admin approves or rejects; approval deducts the points; the donor is notified. | Implemented | |
| FR-7.6 | The system shall define what points can be redeemed for (a reward catalogue). | Planned | Today a redemption is a free-text request decided by the Admin |

---

## 4. External Interface Requirements

### 4.1 User Interfaces
Responsive web interface with a collapsible sidebar and role-specific navigation. On phones the sidebar
becomes a slide-over drawer that closes after navigation, columns collapse to fit the screen, and form
fields use a 16 px size intended to stop the automatic zoom iOS applies to smaller fields. Map screens use an interactive Leaflet map with
click-to-pin selection.

### 4.2 Hardware Interfaces
No direct hardware integration. Camera files are uploaded through the browser file picker, and GPS is
read through the browser geolocation API.

### 4.3 Software Interfaces

| Interface | Purpose |
|---|---|
| Google OAuth 2.0 | Citizen sign-in |
| OpenStreetMap tile servers via Leaflet | Map display |
| Browser Geolocation API | "Use my GPS" |
| MySQL 8 (`mysql2` driver) | Persistence |
| REST API under `/api` | Front end ↔ back end |

### 4.4 Communication Interfaces
HTTP(S) with JSON bodies; multipart form data for photo upload; `Authorization: Bearer <JWT>` header for
authenticated calls. In development the Vite server forwards `/api` and `/uploads` to the back end so a
single forwarded port is enough to open the app from a phone.

---

## 5. Non-Functional Requirements

The **Verification** column states honestly how each requirement was checked.

| ID | Category | Requirement | Verification |
|---|---|---|---|
| NFR-1 | Performance | Submitting a report or request should complete within about 3 seconds and the map should load within about 5 seconds on a normal connection. | Design target; not formally benchmarked |
| NFR-2 | Security — authentication | Staff/Admin passwords are bcrypt-hashed; sessions use signed JWTs with an expiry; secrets (database password, JWT secret, Google credentials) live in `.env` files that are never committed. | By design; login and token checks tested |
| NFR-3 | Security — authorisation | Every protected API route enforces authentication (401) and role (403); Staff can change only items assigned to them. | Tested with positive and negative cases for every role |
| NFR-4 | Security — input handling | Database access uses parameterised queries; uploads are limited to JPG/PNG/WEBP up to 5 MB; required fields are validated on the server. | By design; upload limits and validation tested |
| NFR-5 | Privacy | Patient name and note are never exposed publicly; donor and requester phone numbers are revealed only after donor selection and only to the other party; location and phone data are used only for the features above. | Tested (public feed checked for leaks; phone hidden before selection) |
| NFR-6 | Usability | Core actions (report, SOS, request blood) are reachable from the sidebar in one step; the map can be clicked when GPS is unavailable, and GPS failures explain what to do. | Tested in a simulated browser; not user-tested |
| NFR-7 | Availability of emergency features | SOS and the emergency directory require no account and no login. | By design and tested |
| NFR-8 | Reliability and data integrity | Foreign keys, unique constraints (one interest per donor per request, one vote per user per report, unique tracking codes) and check constraints keep data consistent. | Tested for duplicate interest and unique codes |
| NFR-9 | Maintainability | Layered architecture (routes → controllers → services → models); versioned database migrations tracked in a `schema_migrations` table so existing databases upgrade without data loss. | Migration tested on fresh and existing databases |
| NFR-10 | Portability | Runs on Windows, Linux and macOS with Node.js 18+ and MySQL 8+; works in current desktop and mobile browsers. | Run on Windows by the author; automated tests on Linux |
| NFR-11 | Scalability | The API is stateless (JWT), so it can run as several instances behind a load balancer; uploaded photos are stored on local disk, which would need shared storage at scale. | Design analysis only |
| NFR-12 | Cost | The whole stack uses free services and open-source software; no paid API key is required. | By design |

---

## 6. Data Requirements

### 6.1 Main Entities
The database has **17 application tables** plus a `schema_migrations` tracking table.

| Group | Tables |
|---|---|
| Location hierarchy | `divisions`, `districts`, `upazilas`, `unions` |
| Accounts | `users` (citizen, staff, admin; Google id or password hash; blood group, reward points, last donation date) |
| Hazard reporting | `reports`, `report_votes`, `report_feedback` |
| Emergency | `emergency_directory`, `emergency_requests`, `request_feedback` |
| Notifications | `notifications` |
| Blood donation | `blood_requests`, `blood_donor_interests`, `blood_donations` |
| Rewards | `reward_transactions`, `reward_redemptions` |

### 6.2 Seed Data
Loaded by `npm run seed`: **8 divisions, 64 districts, 494 upazilas and 4,540 unions** (open
Bangladesh administrative dataset), four default directory entries, and one default Admin account.

### 6.3 Data Handling Rules
- A citizen-submitted SOS stores `user_id`, a contact name and a contact phone; a guest SOS stores name and phone only.
- Patient name and note are stored but excluded from all public queries.
- Reward balance is changed only by inserting a `reward_transactions` row, so every change has history.

---

## 7. Requirements Status Summary

| Module | Implemented | Partial | Planned | Total |
|---|:--:|:--:|:--:|:--:|
| FR-0 Authentication & access control | 6 | 3 | 0 | 9 |
| FR-1 Hazard & accident reporting | 11 | 1 | 1 | 13 |
| FR-2 Emergency directory | 3 | 2 | 0 | 5 |
| FR-3 Emergency request & SOS | 9 | 1 | 0 | 10 |
| FR-4 Notifications | 3 | 0 | 0 | 3 |
| FR-5 Admin management & analytics | 6 | 0 | 0 | 6 |
| FR-6 Blood donation | 11 | 1 | 2 | 14 |
| FR-7 Rewards | 5 | 0 | 1 | 6 |
| **All functional requirements** | **54** | **8** | **4** | **66** |

**54 of 66 functional requirements (82%) are fully implemented**, 8 are partly implemented and 4 are planned.

**Reading the numbers.** Everything that is a core promise of the project (reporting, SOS with tracking,
role-based access, blood donation with privacy and dual confirmation, rewards, analytics) is implemented.
Most items marked Partial are "the backend supports it, the screen is not built yet" (FR-1.11, 2.3, 2.5, 3.9, 6.11);
the other three (FR-0.7, 0.8, 0.9) are described in the Note column. Items marked
Planned are listed in [Section 8](#8-out-of-scope-and-future-work).

---

## 8. Out of Scope and Future Work

### 8.1 Deliberately Out of Scope
- Real dispatch of ambulances or integration with the 999 system
- Live vehicle / ambulance tracking
- Automatic hazard detection from photos or video (computer vision)
- SMS, email or push notifications
- Payments, or redeeming points with external partners
- A native mobile application (the web app is responsive instead)
- Production hosting and domain setup

### 8.2 Planned Improvements
1. Upvote button on the map and report pages (FR-1.11).
2. Hazard density heat map (FR-1.13).
3. Profile page to set phone number, blood group and availability (FR-0.9, FR-6.11), and a prompt when a phone is missing before contact sharing.
4. Donation interval rule and automatic request expiry (FR-6.12, FR-6.13).
5. Rating screen for completed SOS requests (FR-3.9); directory district filter and edit screen (FR-2.3, FR-2.5).
6. Reward catalogue (FR-7.6); forced password change for new Staff (FR-0.5).
7. Full Bengali translation of page content (FR-0.8).
8. Block deactivated accounts on Google login and on existing tokens (FR-0.7).
9. Suggest blood-group-compatible donors.

---

## Appendix A — Lifecycles

### A.1 Blood request

```mermaid
stateDiagram-v2
    [*] --> open
    open --> donor_selected: requester selects a donor
    open --> cancelled: requester cancels
    donor_selected --> completed: both confirm, or admin approves a dispute
    donor_selected --> open: admin rejects a dispute
    donor_selected --> cancelled: requester cancels
    completed --> [*]
    cancelled --> [*]
```

### A.2 Blood donation confirmation

```mermaid
stateDiagram-v2
    [*] --> pending_confirmation: donor selected
    pending_confirmation --> confirmed: donor and requester both confirm
    pending_confirmation --> disputed: either side raises a dispute
    disputed --> confirmed: admin approves (points awarded)
    disputed --> admin_resolved: admin rejects (request reopens)
```

### A.3 Hazard report

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> under_review
    pending --> in_progress: admin assigns to staff
    under_review --> in_progress
    in_progress --> resolved
    resolved --> [*]
```

### A.4 Emergency request

```mermaid
stateDiagram-v2
    [*] --> pending: SOS sent, tracking code issued
    pending --> dispatched: admin assigns to staff
    dispatched --> completed: staff completes
    completed --> [*]
```

---

## Appendix B — Module Traceability

| Module | Backend (`backend/src/…`) | Frontend (`frontend/src/pages/…`) |
|---|---|---|
| Authentication | `routes/auth.routes.js`, `controllers/auth.controller.js`, `config/passport.js`, `middlewares/*` | `Login.jsx`, `OAuthCallback.jsx` |
| Hazard reporting | `routes/report.routes.js`, `services/report.service.js` | `ReportHazard.jsx`, `MyReports.jsx`, `SafetyMap.jsx` |
| Location | `routes/location.routes.js` | `components/common/LocationPicker.jsx` |
| Directory | `routes/directory.routes.js` | `Directory.jsx`, `Management.jsx` |
| Emergency / SOS | `routes/emergencyRequest.routes.js`, `services/emergencyRequest.service.js` | `Sos.jsx`, `Track.jsx`, `StaffTasks.jsx` |
| Notifications | `routes/notification.routes.js` | `Notifications.jsx`, bell in `Topbar.jsx` |
| Blood donation | `routes/bloodRequest.routes.js`, `routes/bloodDonation.routes.js`, `services/bloodDonation.service.js` | `BloodRequests.jsx`, `NewBloodRequest.jsx`, `MyBlood.jsx`, `BloodDisputes.jsx` |
| Rewards | `routes/reward.routes.js`, `services/reward.service.js` | `MyBlood.jsx` (Rewards tab), `Management.jsx` (redemptions) |
| Admin & analytics | `routes/analytics.routes.js`, `routes/user.routes.js` | `AdminAnalytics.jsx`, `Management.jsx` |
| Database | `database/migrations/*.sql`, `database/migrate.js`, `database/seed.js` | – |

---

## Appendix C — Requirement Engineering Process

| Step | What was done in this project |
|---|---|
| 1. Feasibility study | Confirmed the full stack is free, buildable by one developer within the capstone period, and that 999 leaves a real gap for non-emergency hazards. |
| 2. Elicitation | Studied existing systems (999, FixMyStreet, PubSafe); iterative discussion of features, roles and privacy rules; a clickable prototype was reviewed before development. |
| 3. Analysis | Grouped needs into modules; defined the role-access matrix; resolved conflicts (for example guest SOS versus login-only actions, and when blood-donor contact details may be revealed). |
| 4. Specification | This document. |
| 5. Validation | Each requirement was traced to code and tested; the Status column records the outcome honestly. Gaps found during testing (for example the SOS tracking code and the location pin) were fixed and re-tested. |
| 6. Management | Changes are tracked in the repository history and in `PROGRESS.md`. |

---

## References

1. Bangladesh National Emergency Service 999 — launch coverage, Dhaka Tribune, 7 December 2017: https://archive.dhakatribune.com/bangladesh/2017/12/07/999-emergency-hotline-launch
2. FixMyStreet (mySociety), map-based street-problem reporting: https://fixmystreet.org/
3. PubSafe — road-damage and public-safety reporting (overview article): https://pubsafe.net/best-app-reporting-road-damage/
4. Bangladesh geocode dataset (Division → District → Upazila → Union): https://github.com/nuhil/bangladesh-geocode
5. Leaflet, an open-source JavaScript mapping library: https://leafletjs.com/
6. OpenStreetMap: https://www.openstreetmap.org/
7. Google Identity — OAuth 2.0 for web server applications: https://developers.google.com/identity/protocols/oauth2/web-server
8. IEEE Std 830-1998, Recommended Practice for Software Requirements Specifications.
