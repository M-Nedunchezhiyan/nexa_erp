# NexaShield ERP — Demo Guide & Document Flows

> **Built on:** Frappe v15 + ERPNext v15 + React 19  
> **Login:** http://localhost:8000 → `Administrator` / `admin`

---

## Table of Contents

1. [What is NexaShield ERP?](#1-what-is-nexashield-erp)
2. [Who is it for? (Use Cases)](#2-who-is-it-for)
3. [Module Overview](#3-module-overview)
4. [Complete Document Flow — All Modules](#4-complete-document-flow)
   - [Purchase Flow](#41-purchase-flow)
   - [Inventory Flow](#42-inventory-flow)
   - [Sales Flow](#43-sales-flow)
   - [Finance Flow](#44-finance-flow)
   - [HR Flow](#45-hr-flow)
5. [Integrated End-to-End Business Flow](#5-integrated-end-to-end-flow)
6. [Demo Script for Customer Presentation](#6-demo-script)
7. [FAQ](#7-faq)

---

## 1. What is NexaShield ERP?

NexaShield ERP is an all-in-one business management platform for small and medium-sized businesses (SMBs). It replaces disconnected spreadsheets, paper records, and standalone software with a single system where every department — purchasing, warehouse, sales, finance, and HR — works from the same live data.

**Core idea:** Every business transaction creates a *document* (Purchase Order, Sales Order, Stock Entry, Invoice, etc.). NexaShield tracks the lifecycle of each document from creation to completion, giving the owner a real-time view of the entire business at all times.

**Key facts:**
- Browser-based — no desktop installation for end users
- Built on Frappe (the platform behind ERPNext, trusted by 5,000+ companies worldwide)
- Full REST API — integrates with Tally, Shopify, WooCommerce, or any external tool
- Role-based access — each employee sees only what they need

---

## 2. Who is it for?

### Primary Target Customers

| Business Type | Pain NexaShield Solves |
|---|---|
| **Trading companies** (import/export, distribution) | Disconnected purchase, stock, and sales records; no real-time stock visibility |
| **Manufacturing SMBs** | Cannot track raw-material consumption, production output, or supplier performance |
| **Retail / wholesale** | Manual billing, no low-stock alerts, no customer credit tracking |
| **Professional services** | No expense control, manual attendance and leave records |
| **Startups with 10–200 employees** | Too small for SAP/Oracle, have outgrown Excel |

### What NexaShield replaces

| Old Tool | NexaShield Equivalent |
|---|---|
| Excel purchase tracker | Nexa Purchase Order |
| WhatsApp stock count | Nexa Stock Entry + Inventory dashboard |
| Google Sheets sales log | Nexa Sales Order + Nexa Invoice |
| Paper leave forms | Nexa Leave Application |
| Email expense claims | Nexa Expense Entry |
| Manual payroll spreadsheet | Nexa Employee + Attendance |

---

## 3. Module Overview

```
┌───────────────────────────────────────────────────────────────────┐
│                       NEXASHIELD ERP                              │
│                                                                   │
│  ┌──────────┐  ┌───────────┐  ┌─────────┐  ┌─────────┐  ┌────┐  │
│  │ PURCHASE │  │ INVENTORY │  │  SALES  │  │ FINANCE │  │ HR │  │
│  │          │  │           │  │         │  │         │  │    │  │
│  │ Supplier │  │   Item    │  │Customer │  │ Expense │  │Dept│  │
│  │    PO    │  │ Category  │  │  Sales  │  │Category │  │Emp │  │
│  │  PO Item │  │ Warehouse │  │  Order  │  │ Expense │  │Att │  │
│  └────┬─────┘  │   Stock   │  │ SO Item │  │  Entry  │  │Lve │  │
│       │        │   Entry   │  │ Invoice │  └─────────┘  └────┘  │
│       │        └─────┬─────┘  └────┬────┘                       │
│       │              │             │                             │
│       └──────────────┼─────────────┘                             │
│                      │                                           │
│              STOCK LEVELS UPDATED                                 │
│        (Stock Entry bridges Purchase ↔ Sales)                    │
│                      │                                           │
│              ┌───────▼───────┐                                   │
│              │   DASHBOARD   │  ← KPIs + Charts (real-time)      │
│              └───────────────┘                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 4. Complete Document Flow

### 4.1 Purchase Flow

**Purpose:** Record and track everything you buy — from raising an order to receiving goods in the warehouse.

```
SUPPLIER
   │
   ▼
PURCHASE ORDER  ──────────────────────────────────────────────────
   │  Status: Draft → Sent → Received (or Cancelled)              │
   │                                                              │
   │  Draft   = PO created internally, not sent yet               │
   │  Sent    = Supplier has received the PO                      │
   │  Received= All goods arrived                                 │
   └──────────────────────────────────────────────────────────────
                │
                │ (when goods arrive)
                ▼
        STOCK ENTRY  (Entry Type = Receipt)
                │
                ▼
        current_stock  INCREASES  ✅
```

**Step-by-step:**

```
1. Create Supplier
   └─ Name, Email, Phone, Contact Person, Payment Terms
   └─ Auto-ID: SUP-0001

2. Create Purchase Order
   └─ Select Supplier
   └─ Set Order Date + Expected Delivery
   └─ Add line items → Item + Qty + Rate → Amount auto-calculated
   └─ Status = Draft   |   Auto-ID: PO-2024-0001

3. Send the PO to supplier
   └─ Change Status = Sent
   └─ Print / email the PO (Frappe desk print format)

4. Goods arrive
   └─ Change PO Status = Received
   └─ Create Nexa Stock Entry
       └─ Entry Type = Receipt
       └─ Item + Warehouse + Quantity + Rate
       └─ current_stock INCREASES by quantity
       └─ Notes: reference the PO number

5. Partial delivery
   └─ Create Stock Entry for partial qty received
   └─ Leave PO status as Sent until fully delivered
   └─ Set PO to Received only after last shipment
```

---

### 4.2 Inventory Flow

**Purpose:** Know exactly how much stock you have at all times; get alerted before you run out.

```
ITEM CATEGORY → ITEM → WAREHOUSE
                  │
                  ├── STOCK ENTRY (Receipt) → current_stock INCREASES ↑
                  │
                  └── STOCK ENTRY (Issue)   → current_stock DECREASES ↓
                                                       │
                                         if current_stock ≤ reorder_level
                                                       │
                                                       ▼
                                         🔴 LOW STOCK ALERT
                                         Dashboard KPI turns red
                                         → raise new Purchase Order
```

**Step-by-step:**

```
1. Create Item Category
   └─ e.g., "Electronics", "Office Supplies", "Raw Materials"

2. Create Warehouse
   └─ e.g., "Main Warehouse", "Store-Mumbai", "Godown-Delhi"

3. Add Item
   └─ Item Code (permanent unique ID, e.g., LAPTOP-DELL-15)
   └─ Selling Price, Purchase Price
   └─ Reorder Level (alert threshold — default 10)
   └─ current_stock starts at 0

4. Receive stock  →  Stock Entry (Receipt)  →  stock goes UP
5. Issue stock    →  Stock Entry (Issue)    →  stock goes DOWN

6. Monitor on Dashboard
   └─ "Low Stock" KPI = count of items at or below reorder_level
   └─ Inventory page: items flagged with warning icon
   └─ API: GET /api/method/nexa_erp.api.dashboard.get_stock_alerts
```

**Built-in business rules:**
- Selling Price < Purchase Price → system warning (selling at a loss)
- Item Code is immutable after first save (permanent ID)
- Reorder level alert fires the moment stock drops to threshold — no manual check needed

---

### 4.3 Sales Flow

**Purpose:** Track every customer order from confirmation to payment.

```
CUSTOMER
   │
   ▼
SALES ORDER ──────────────────────────────────────────────────────
   │  Status: Draft → Confirmed → Delivered (or Cancelled)        │
   │                                                              │
   │  Draft     = order taken, not yet confirmed                  │
   │  Confirmed = order accepted → appears in Pending Orders KPI  │
   │  Delivered = goods shipped to customer                       │
   └──────────────────────────────────────────────────────────────
        │                         │
        │ (on delivery)           │
        ▼                         ▼
STOCK ENTRY (Issue)           INVOICE
current_stock DECREASES ↓     │  Status: Unpaid → Paid → Overdue
                               └─ Links back to Sales Order
                                  Customer + Total auto-populated
```

**Step-by-step:**

```
1. Create Customer
   └─ Name, Email, Phone, City, Customer Type (Individual / Company)
   └─ Credit Limit (optional max outstanding balance)
   └─ Auto-ID: CUST-0001

2. Create Sales Order
   └─ Select Customer
   └─ Order Date (defaults today)
   └─ Add line items → Item + Qty + Rate (fills from selling price, editable)
   └─ Tax % → Tax Amount + Total Amount auto-calculated
   └─ Status = Draft   |   Auto-ID: SO-2024-0001

3. Confirm the order
   └─ Status = Confirmed
   └─ Now counts in "Pending Orders" KPI on dashboard
   └─ Sales team prepares shipment

4. Ship goods
   └─ Stock Entry (Entry Type = Issue) for each item shipped
   └─ current_stock DECREASES
   └─ Change SO Status = Delivered

5. Invoice the customer
   └─ Create Nexa Invoice → link to Sales Order
   └─ Customer + Total auto-populated
   └─ Status = Unpaid   |   Auto-ID: INV-2024-0001

6. Mark as paid
   └─ When payment received → Invoice Status = Paid
```

**Dashboard impact:**
- "Customers" KPI: total customer count
- "Pending Orders" KPI: confirmed-but-not-delivered orders
- "Monthly Sales" bar chart: total order value per month (current year)

---

### 4.4 Finance Flow

**Purpose:** Capture and approve all business expenses; understand where company money is going.

```
EXPENSE CATEGORY
   │
   ▼
EXPENSE ENTRY ─────────────────────────────────────────────────────
   │  Status: Pending → Approved (or Rejected)                     │
   │                                                               │
   │  Pending  = submitted by employee, awaiting manager review    │
   │  Approved = verified; counts in expense reports + pie chart   │
   │  Rejected = excluded from reporting; manager can add reason   │
   └───────────────────────────────────────────────────────────────
                          │
                          │ (if Approved)
                          ▼
              Expense Breakdown pie chart updated
              Pending Expenses KPI decreases
```

**Step-by-step:**

```
1. Create Expense Categories (admin, one-time)
   └─ e.g., "Travel", "Meals & Entertainment",
            "Equipment", "Software Subscriptions", "Office Supplies"

2. Employee submits Expense Entry
   └─ Title, Category, Amount, Expense Date
   └─ Payment Mode: Cash / Credit Card / Bank Transfer / UPI
   └─ Attach receipt (photo or PDF)
   └─ Status = Pending   |   Auto-ID: EXP-2024-0001

3. Manager reviews
   └─ Frappe desk → Nexa Expense Entry → filter Status = Pending
   └─ Open entry → review amount + receipt

4. Approve or Reject
   └─ Approved → amount counted in expense reports
   └─ Rejected → excluded; add note explaining why

5. Dashboard updates
   └─ "Pending Expenses" KPI decreases on approval
   └─ "Expense Breakdown" pie chart reflects new approved total
   └─ Finance page: Pending total vs Approved total side-by-side
```

---

### 4.5 HR Flow

**Purpose:** Manage your team — who works here, when they attend, when they take leave.

```
DEPARTMENT
   │
   ▼
EMPLOYEE ───────────────────────────────────────────────────────────
   │                           │
   ▼                           ▼
ATTENDANCE (daily)        LEAVE APPLICATION ──────────────────────
   │  Status: Present /        │  Status: Draft → Approved / Rejected
   │          Absent /         │
   │          Half Day /       │  Draft    = submitted, awaiting review
   │          On Leave         │  Approved = leave granted
   │                           │  Rejected = leave denied
   │  In Time + Out Time       │
   │  → Working Hours          └─ Total Days = (To Date - From Date)
   │    auto-calculated           auto-calculated
   │
   └─ Auto-ID: ATT-2024-0001
```

**Step-by-step:**

```
1. Create Departments (one-time setup)
   └─ e.g., "Engineering", "Sales", "Finance", "Operations"

2. Add Employee
   └─ Name, Designation, Department, Email, Phone
   └─ Date of Joining (must be 16+ years at joining date — validated)
   └─ Status: Active / Inactive / On Leave
   └─ Auto-ID: EMP-0001

3. Record daily attendance
   └─ Employee + Date + Status (Present / Absent / Half Day / On Leave)
   └─ Optional: In Time + Out Time → Working Hours calculated
   └─ Auto-ID: ATT-2024-0001

4. Employee submits Leave Application
   └─ Leave Type: Annual Leave / Sick Leave / Casual Leave / Unpaid Leave
   └─ From Date + To Date → Total Days auto-calculated
   └─ Reason (required)
   └─ Status = Draft   |   Auto-ID: LVE-2024-0001

5. Manager approves or rejects
   └─ Filter by Status = Draft → open → change status → Save

6. Mark attendance as On Leave
   └─ For each approved leave day, create an Attendance record
      with Status = On Leave
```

**Dashboard impact:**
- "Employees" KPI: count of employees with Status = Active

---

## 5. Integrated End-to-End Flow

The complete business cycle for a **trading company** — the most common customer type:

```
══════════════════════════════════════════════════════════════════════
 PHASE 1 — PROCURE
══════════════════════════════════════════════════════════════════════
  Identify need → Create Supplier → Raise Purchase Order (Draft)
       ↓
  Send PO to supplier (Status = Sent)
       ↓
  Goods arrive → Stock Entry (Receipt)
       ↓
  current_stock: 0 → 50 units  ✅
  PO Status = Received

══════════════════════════════════════════════════════════════════════
 PHASE 2 — SELL
══════════════════════════════════════════════════════════════════════
  Customer enquires → Create Customer → Create Sales Order (Draft)
       ↓
  Review and confirm → SO Status = Confirmed
  → Dashboard "Pending Orders" KPI: +1
       ↓
  Pack and ship → Stock Entry (Issue)
       ↓
  current_stock: 50 → 45 units
  SO Status = Delivered
       ↓
  Create Invoice (Unpaid) → collect payment → Invoice = Paid
  → Dashboard "Monthly Sales" chart updates

══════════════════════════════════════════════════════════════════════
 PHASE 3 — ALERT & REORDER
══════════════════════════════════════════════════════════════════════
  (After enough sales, stock drops to reorder level)
       ↓
  🔴 Low Stock Alert fires on Dashboard
       ↓
  Raise new Purchase Order → cycle repeats

══════════════════════════════════════════════════════════════════════
 PARALLEL — FINANCE & HR (always running)
══════════════════════════════════════════════════════════════════════
  Employee claims travel expense
  → Expense Entry (Pending) → Manager approves
  → Expense Breakdown pie chart updates

  Employee records attendance daily
  Employee applies for leave → Manager approves
  → Attendance marked On Leave
══════════════════════════════════════════════════════════════════════
```

### How modules link to each other

| Document | Field | Links to |
|---|---|---|
| Nexa Employee | department | Nexa Department |
| Nexa Attendance | employee | Nexa Employee |
| Nexa Leave Application | employee | Nexa Employee |
| Nexa Item | category | Nexa Item Category |
| Nexa Stock Entry | item | Nexa Item |
| Nexa Stock Entry | warehouse | Nexa Warehouse |
| Nexa Sales Order | customer | Nexa Customer |
| Nexa Sales Order Item | item | Nexa Item |
| Nexa Invoice | sales_order | Nexa Sales Order |
| Nexa Purchase Order | supplier | Nexa Supplier |
| Nexa Purchase Order Item | item | Nexa Item |
| Nexa Expense Entry | category | Nexa Expense Category |
| Nexa Expense Entry | paid_by | User (Frappe built-in) |

---

## 6. Demo Script

> Use this to present NexaShield to a potential customer. Total time: **25–30 minutes.**

### Pre-demo checklist

- [ ] Docker running: all 4 containers Up
- [ ] http://localhost:8000 shows NexaShield login (NexaShield logo in navbar)
- [ ] Logged in as Administrator
- [ ] Second tab open: http://localhost:8000/app (Frappe desk)

---

### Step 1 — Open with a question (3 min)

> *"Before I show you anything, let me ask: if I called you right now and asked 'how many units of [your top product] do you have in stock?' — how long would it take you to find out?"*

Let them answer. Then:

> *"And if a sales rep claimed ₹12,000 in travel expenses last week — how do you know if that's legitimate?"*

> *"NexaShield answers both of those questions in under 5 seconds, from one screen. Let me show you."*

---

### Step 2 — Dashboard (5 min)

1. Log in → Dashboard loads.
2. Walk through each KPI card:
   - **Employees** — *"Live headcount of active staff."*
   - **Customers** — *"Total customers in the system."*
   - **Pending Orders** — *"Orders confirmed but not yet delivered. This is your work queue."*
   - **Low Stock** — *"Items below reorder level. This card turns red the moment stock drops — you can't miss it."*
   - **Pending Expenses** — *"Claims waiting for your approval."*
3. Show Monthly Sales bar chart: *"Is this month better or worse than last? You can see it without running a report."*
4. Show Expense Breakdown pie chart: *"Where is the company spending money? Travel: 40%. Equipment: 30%. Immediately visible."*

> *"All of this is live. No button to click, no report to generate."*

---

### Step 3 — Take a sales order live (7 min)

1. Sidebar → **Sales** → **New Order**.
2. Select a customer. Set today's date. Save. Note auto-ID: `SO-2024-0005`.
3. Open in Frappe desk → Items table → Add Row:
   - Item: Laptop Dell 15 | Qty: 3 | Rate: 45,000 → Amount: 1,35,000
4. Tax %: 18 → Total: 1,59,300. Save. Status = Draft.
5. Change Status = **Confirmed**. Save.
6. Go back to Dashboard → **Pending Orders** shows +1 instantly.

> *"The moment a sales manager confirms, it's on the executive dashboard. No calls, no emails."*

---

### Step 4 — Stock moves, alert fires (5 min)

1. Frappe desk → **Nexa Stock Entry** → New.
2. Entry Type: Issue | Item: Laptop Dell 15 | Qty: 3 | Warehouse: Main Warehouse. Save.
3. Go to **Inventory** page → show current stock dropped.
4. If stock hits reorder level → red warning icon appears on the item row.
5. Dashboard → **Low Stock** KPI updates.

> *"The system tells you exactly when to reorder. No manual count, no surprise stockouts."*

---

### Step 5 — Expense approval (4 min)

1. Frappe desk → **Nexa Expense Entry** → New.
2. Title: "Flight to Chennai — client meeting" | Category: Travel | Amount: 8,500 | Payment Mode: Credit Card. Save (Status = Pending).
3. Dashboard → Pending Expenses +1.
4. Open entry as manager → change Status = **Approved** → Save.
5. Dashboard → Expense Breakdown pie chart updates. Travel % increases.

> *"Every expense is captured, reviewed, approved in one click, and reflected in finance reports instantly."*

---

### Step 6 — Close (3 min)

> *"Let's recap what just happened in the last 15 minutes:"*
- Created a sales order → it appeared on the executive dashboard immediately.
- Shipped goods → stock adjusted automatically → low-stock alert triggered.
- Employee submitted an expense → approved in one click → appeared in finance chart.

> *"In your current process, how long do each of these steps take — and how often do things get missed?"*

> *"NexaShield can be set up for your business in one day. We handle the data migration, train your team, and you go live immediately."*

---

## 7. FAQ

**Q: Can multiple users work at the same time?**  
Yes. NexaShield is fully multi-user. Any number of employees can log in simultaneously with their own sessions and permissions.

**Q: Can we use it on a phone?**  
Yes. The Frappe desk and the React frontend are both mobile-responsive and work on any modern browser.

**Q: How do we bring in existing data (customers, items, etc.)?**  
Frappe has a built-in Data Import tool. Customers, suppliers, items, and employees can all be bulk-imported from Excel/CSV. We assist with this during onboarding.

**Q: Where is our data stored? Is it safe?**  
Cloud deployments use Frappe Cloud servers (automatic daily backups, SSL, ISO 27001 environment). Self-hosted deployments keep all data on your own server.

**Q: Can it generate PDF invoices and purchase orders?**  
Yes. Every document has a print format in Frappe. You can print or email a PDF directly from the desk.

**Q: Does it handle GST?**  
The system stores a tax percentage per sales order and calculates the tax amount and total automatically. For full GST return filing, export the data to your accountant or a GST tool. A full GST module is on the roadmap.

**Q: Can it integrate with our website / Tally / Shopify?**  
Yes. NexaShield exposes a full REST API for every DocType. Any external system that can make HTTP calls can read from and write to it.

**Q: What happens if the internet goes down?**  
If self-hosted on a local server, the system continues on the local network without internet. Cloud-hosted instances require internet.

**Q: How much data can it handle?**  
Frappe + MariaDB easily handles millions of records per table. There is no practical limit for normal SMB volumes.

---

## Documentation Index

| Document | Covers |
|---|---|
| [installation.md](installation.md) | Docker setup, bench init, site creation, app install |
| [development.md](development.md) | Project structure, DocTypes, Python controllers, React hooks, code style |
| [api.md](api.md) | All REST endpoints, authentication, filtering, DocType reference |
| [deployment.md](deployment.md) | Frappe Cloud, self-hosted VPS, backups, upgrades |
| [user-guide.md](user-guide.md) | Step-by-step module instructions for non-technical users |
| **demo-and-flows.md** (this file) | Document flows, demo script, use cases, FAQ |
