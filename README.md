# Research Publication & Financial Tracking Dashboard

A sample admin dashboard for tracking research manuscripts and author payments. I built it for CUREEYA's Round 2 practical assessment (AI Development & Automation Internship).

**Live demo:** https://adith1655.github.io/cureeya-research-finance-dashboard/

It is a single HTML file with no dependencies, so it also works when opened locally. All records are sample data.

## Screenshots

| Overview | Publications |
|---|---|
| ![Overview](screenshots/1-overview.png) | ![Publications](screenshots/2-publications.png) |

| Finance | Formulas & notes |
|---|---|
| ![Finance](screenshots/3-finance.png) | ![Formulas and notes](screenshots/4-about.png) |

## Features

**Publication tracking**
- 16 manuscripts with author, institution, journal, status and last update
- A pipeline showing counts for drafting, pending submission, submitted, under review, accepted and rejected. Clicking a stage filters the table.
- Acceptance, rejection and review rates, with their formulas shown
- Recent status changes
- Search, a status filter, CSV export, and moving a paper to its next status (only valid transitions are offered)

**Financial tracking**
- Confirmed sales ₹2,00,000, collected ₹1,36,000, outstanding ₹64,000, collection rate 68%
- Monthly confirmed sales against collections, as a chart or a table, with the outstanding balance at each month end
- Author-wise fees, payments and balances, with fully, partially and unpaid counts
- Recording a payment recalculates every figure. Overpayments, invalid amounts and dates outside the agreement are refused.
- Payment reminder drafts (preview only)

## Formulas

| Metric | Formula |
|---|---|
| Acceptance rate | Accepted ÷ (Accepted + Rejected) × 100 |
| Rejection rate | Rejected ÷ (Accepted + Rejected) × 100 |
| Review rate | Under review ÷ (Submitted + Under review + Accepted + Rejected) × 100 |
| Confirmed sales | Sum of agreed fees, in the month each fee was confirmed |
| Collections | Sum of payments received, in the month the money arrived |
| Pending balance | Agreed fee − payments received (never stored, always derived) |
| Collection rate | Total collections ÷ total confirmed sales × 100 |

## Data

The agreed fee, paid and pending amounts for Author 01–10 are the dataset given in the assessment. Author names follow that table. Institutions, paper titles, journals, statuses, and dates between July and December 2026 are sample values I added. Payments are split across several months so the monthly view has something to show.

## What is real and what is simulated

| Feature | Status |
|---|---|
| Figures, rates, charts | Calculated live from the records |
| Recording payments, changing statuses | Work, and are saved in the browser only (localStorage) |
| CSV export | Works, and follows the active filter |
| Payment reminders | **Simulated:** message preview only, nothing is sent |
| Backend, database, login, Gmail / WhatsApp / Sheets | **Not built:** see the proposed implementation below |

## Run it

Open `index.html` in a browser. To check the calculations against the assessment dataset:

```
node test.js
```

## How it was built

**Tools:** Claude Code, HTML, CSS, plain JavaScript, inline SVG charts, Node.js for tests, Microsoft Edge for screenshots.

**Prompts:**
1. The assessment PDF and HR message, given as the requirements
2. An audit against the PDF, checking that nothing breaks
3. A request for a cleaner, more deliberate interface

**Steps:**
- The dashboard was built as one file, with the calculations kept separate from the display code so they can be tested.
- Tests compare every figure with the PDF table, and the chart colours were checked for colour-blind readability.
- Edge cases were tested in the browser: overpayments, invalid dates, corrupted saved data, status rules and phone-width layout. The issues found were fixed.

## Proposed production implementation

**Frontend & backend:** a React frontend and a FastAPI REST API (`GET /papers`, `PATCH /papers/{id}/status`, `POST /payments`, `GET /finance/summary`). The server validates every request and calculates the totals, so all users see the same figures.

**Database:** PostgreSQL, because the data is relational and money needs transactions and constraints.

```
institutions(id, name)
authors(id, name, email, phone, institution_id)
journals(id, name)
papers(id, title, journal_id, status, updated_at)
paper_authors(paper_id, author_id)
agreements(id, author_id, agreed_fee, confirmed_on)
payments(id, agreement_id, amount, paid_on, method, reference UNIQUE)
status_history(id, paper_id, old_status, new_status, changed_by, changed_at)
```

Balances are derived (agreed fee − sum of payments), so they cannot drift. Amounts are stored as exact decimals.

**Automation:**
- Database views give balances and monthly totals.
- A daily job drafts reminders for overdue balances, logs them, and never sends the same one twice. This needs a due date on each agreement.
- Every status change is written to `status_history` and notifies the author.
- Journal emails can become suggested status changes for a person to approve.

**Integrations & AI agents:**
- **Google Sheets:** Sheets API import and scheduled export. The database stays the source of truth.
- **Excel:** `.xlsx` import and export via openpyxl, with a preview before import.
- **Gmail:** Gmail API with OAuth and the minimum scopes needed.
- **WhatsApp:** WhatsApp Business Cloud API with approved templates and recipient opt-in.
- **Payment gateway:** webhooks verified by signature record collections automatically.
- **AI agents:** Claude API agents with tool use classify journal emails, draft reminders and answer read-only questions. Anything that sends a message or changes money needs human approval.

**Security & deployment:**
- Role-based login with two-factor authentication.
- HTTPS and encrypted storage.
- Secrets kept in environment variables or a secrets manager.
- An audit log of payment and status changes, and data minimisation under India's DPDP Act, 2023.
- Hosting: Vercel for the frontend, a Docker API on Render or AWS, managed PostgreSQL.
- GitHub Actions runs the tests before every release, with separate staging and production.

**Timeline (one developer):**

| Week | Work |
|---|---|
| 1 | Database, API, login |
| 2 | React frontend, Sheets/Excel import |
| 3 | Reminders, Gmail and WhatsApp |
| 4 | AI agents with an approval screen |
| 5 | Security review, testing, deployment |

Later features: invoices and receipts, ageing reports, an author portal, and a journal deadline calendar.
