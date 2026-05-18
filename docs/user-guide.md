# User Guide

This guide explains how to use every feature of NexaERP, written for end users without a technical background.

---

## Getting Started

### Logging In

Open your browser and navigate to the URL your administrator provided — for example, `https://yourcompany.frappe.cloud` or `http://localhost:8080` if you are running a local copy.

On the login screen:
- **Email / Username**: `Administrator` (or your personal email if you have been added as a user)
- **Password**: The password your administrator gave you

Click **Log in**. If you see a message about an incorrect password, check that Caps Lock is off. If you have forgotten your password, click **Forgot Password** on the login screen — a reset email will be sent if outgoing email is configured.

After logging in you are taken directly to the **Dashboard**.

### Dashboard Overview

The dashboard is the home screen of NexaERP. It gives you a real-time summary of the business.

At the top you will see six **KPI cards** (Key Performance Indicators). Each card shows a single number:

| Card | What it means |
|---|---|
| **Employees** | Number of employees with Active status |
| **Customers** | Total number of customers in the system |
| **Suppliers** | Total number of suppliers in the system |
| **Pending Orders** | Sales orders with status Confirmed (awaiting delivery) |
| **Low Stock** | Items whose current stock is at or below the reorder level. This card turns red when the number is above zero — it requires attention. |
| **Pending Expenses** | Expense entries submitted by employees that have not yet been approved or rejected |

Below the KPI cards are two charts:

**Monthly Sales (bar chart)**: Shows the total sales order value for each month of the current year. Use this to spot seasonal patterns and whether this month is tracking above or below previous months.

**Expense Breakdown (pie chart)**: Shows your total approved expenses split by category. Use this to see where the company is spending money.

All data on the dashboard updates automatically when you load the page. Reload the browser tab to see the latest figures.

### Navigation

The left sidebar contains six navigation items:

- **Dashboard** — the home screen described above
- **HR** — employee directory, attendance, and leave management
- **Inventory** — items, stock levels, and stock movements
- **Sales** — customers and sales orders
- **Finance** — expense submissions and approvals
- **Purchase** — suppliers and purchase orders

Click any item to go to that section. The sidebar can be collapsed to icons only by clicking the toggle button at the bottom — useful on smaller screens.

The current section name is also shown in the top bar, alongside your role badge.

---

## HR Module

### Adding a Department

Before you can add employees, you should create your department structure.

1. In the Frappe desk (accessible at your site URL, not the React frontend), go to the search bar at the top and type **Nexa Department**.
2. Click **New**.
3. Enter the department name (for example, "Engineering", "Sales", "Finance").
4. Click **Save**.

Repeat for each department in your organization.

### Adding an Employee

1. Navigate to the **HR** section in the sidebar.
2. Click **New Employee** (the blue button in the top right of the page).
3. A form slides in from the right. Fill in the fields:
   - **Employee Name** (required): Full name, e.g., "Alice Smith"
   - **Designation** (required): Job title, e.g., "Senior Engineer"
   - **Department** (required): Choose from the departments you created. If the dropdown is empty, add departments first.
   - **Email** (required): Work email address. Must be unique — the system will reject duplicates.
   - **Status**: Leave as "Active" for new hires.
4. Click **Save**.

The employee appears in the list immediately. The system generates an auto ID like `EMP-0001`.

Optional fields available in the Frappe desk form (not shown in the React UI by default):
- Date of Joining and Date of Birth (used for age validation — employees must be at least 16 at the date of joining)
- Phone number
- Salary (stored for reference — NexaERP does not process payroll)
- Gender

To edit an existing employee's details, click the delete icon next to their name in the list, or navigate directly to their record in the Frappe desk.

### Recording Attendance

Attendance is recorded per employee per day.

1. In the Frappe desk, go to **Nexa Attendance** → **New**.
2. Select the **Employee**.
3. Set the **Date**.
4. Set the **Status**: Present, Absent, Half Day, or On Leave.
5. Optionally fill in **In Time** and **Out Time** (HH:MM format). The **Working Hours** field calculates automatically.
6. Click **Save**.

For bulk attendance (recording the same status for many employees on one day), you can create multiple records in sequence.

### Submitting a Leave Application

Employees can request leave through the Frappe desk:

1. Go to **Nexa Leave Application** → **New**.
2. Select your name in the **Employee** field.
3. Choose the **Leave Type**: Annual Leave, Sick Leave, Casual Leave, or Unpaid Leave.
4. Set **From Date** and **To Date**.
5. The **Total Days** field calculates the number of working days automatically.
6. Enter a **Reason** for the leave.
7. Leave the **Status** as "Draft".
8. Click **Save**.

Your leave application is now visible to System Managers for approval.

### Approving a Leave Application (Admin)

System Managers review and approve or reject leave requests:

1. In the Frappe desk, go to **Nexa Leave Application**.
2. You will see all leave applications. Filter by **Status = Draft** to see pending ones.
3. Click on an application to open it.
4. Review the details.
5. Change the **Status** to **Approved** or **Rejected**.
6. Click **Save**.

The employee can see the updated status when they open their leave application record.

---

## Inventory Module

### Adding Item Categories

Organize your product catalogue with categories before adding items.

1. In the Frappe desk, go to **Nexa Item Category** → **New**.
2. Enter the **Category Name** (e.g., "Electronics", "Office Supplies", "Raw Materials").
3. Click **Save**.

### Adding Items

1. Navigate to the **Inventory** section in the sidebar.
2. Click **New Item**.
3. Fill in the form:
   - **Item Code** (required): A short, unique identifier for the item. Cannot be changed after saving. Use a consistent convention like `LAPTOP-DELL-15` or `PEN-BALLPOINT-BLUE`.
   - **Item Name** (required): The human-readable product name.
   - **Category** (required): Select from the categories you created.
   - **Selling Price** (required): The price at which you sell this item. A warning appears if you set this below the purchase price.
   - **Reorder Level**: The stock quantity at which you want to be alerted. When `current_stock` falls to or below this number, the item is flagged as low stock. Default is 10.
4. Click **Save**.

Additional fields in the Frappe desk form:
- **Purchase Price**: What you pay your supplier. Used to calculate gross margin.
- **Unit of Measure**: Pieces, kg, litre, metre, box, etc.
- **Description**: Rich text description of the item.

The **Current Stock** field starts at 0 and is updated by Stock Entries — do not edit it directly.

### Recording a Stock Receipt

When goods arrive from a supplier, record a Receipt stock entry:

1. In the Frappe desk, go to **Nexa Stock Entry** → **New**.
2. Set **Entry Type** to **Receipt**.
3. Select the **Item**.
4. Select the **Warehouse** where the goods are being stored.
5. Set the **Date** (today's date by default).
6. Enter the **Quantity** received.
7. Enter the **Rate** (cost per unit).
8. The **Total Value** (Quantity × Rate) calculates automatically.
9. Optionally add a **Notes** field (e.g., "PO-2024-0018 received").
10. Click **Save**.

The item's `current_stock` increases by the quantity you entered.

### Recording a Stock Issue

When goods go out (sold, used internally, or scrapped), record an Issue stock entry:

1. Go to **Nexa Stock Entry** → **New**.
2. Set **Entry Type** to **Issue**.
3. Select the **Item** and **Warehouse**.
4. Set the **Date** and **Quantity** being removed.
5. Click **Save**.

The item's `current_stock` decreases by the quantity. If the resulting stock falls to or below the reorder level, the item immediately appears in the **Low Stock** KPI on the dashboard.

### Understanding the Low-Stock Alert

Items are considered low-stock when `current_stock <= reorder_level`.

- On the **Dashboard**: The **Low Stock** KPI card shows the count of low-stock items. The card turns red (with an alert color) when any items need reordering.
- In the **Inventory** page: Items with low stock are highlighted with an orange warning icon and a red/orange row background.
- Via the API: The `/api/method/nexa_erp.api.dashboard.get_stock_alerts` endpoint returns the list of affected items, useful for integrating with external notification systems.

To resolve a low-stock alert, record a Receipt stock entry to bring the quantity above the reorder level.

---

## Sales Module

### Adding Customers

1. Navigate to the **Sales** section.
2. Click **New Customer** (or go to Frappe desk → **Nexa Customer** → **New**).
3. Fill in:
   - **Customer Name** (required): Full legal name of the customer or company.
   - **Customer Type**: Individual or Company.
   - **Email**: Primary contact email.
   - **Phone**: Contact phone number.
   - **City**: City for delivery or correspondence.
4. Click **Save**. The system assigns an ID like `CUST-0001`.

Optional fields: Address (full postal address), Credit Limit (maximum outstanding balance you will extend), Outstanding Amount (tracked automatically as orders are invoiced).

### Creating a Sales Order

1. In the **Sales** page, click **New Order**.
2. Fill in the form:
   - **Customer**: Select from existing customers. If the customer does not appear, add them first.
   - **Order Date**: Defaults to today.
   - **Status**: Leave as "Draft".
3. Click **Save** to create the order header.

To add line items (the products the customer is ordering), open the order in the Frappe desk:
1. Go to **Nexa Sales Order** and open the order you just created.
2. In the **Items** child table, click **Add Row**.
3. Select the **Item**, enter the **Qty** (quantity), and the **Rate** (price per unit) fills in from the item's selling price — you can override it.
4. The **Amount** (Qty × Rate) calculates automatically.
5. Add as many items as needed.
6. Set the **Tax Percent** field (e.g., 18 for 18% GST).
7. The **Subtotal**, **Tax Amount**, and **Total Amount** calculate automatically.
8. Click **Save**.

### Confirming an Order

When you are ready to process and fulfill an order:

1. Open the sales order.
2. Change **Status** from "Draft" to **Confirmed**.
3. Click **Save**.

Confirmed orders are counted in the **Pending Orders** KPI on the dashboard. Change the status to **Delivered** when the goods have been sent to the customer, or to **Cancelled** if the order is cancelled.

### Creating an Invoice from a Sales Order

1. Open the sales order in the Frappe desk.
2. Go to **Nexa Invoice** → **New**.
3. In the **Sales Order** field, select the order you want to invoice.
4. Set the **Invoice Date**.
5. The **Customer** and **Total Amount** populate automatically from the linked order.
6. Set the **Status** to "Unpaid" initially.
7. Click **Save**. The invoice gets an ID like `INV-2024-0001`.

Update the invoice status to "Paid" when payment is received.

---

## Finance Module

### Adding Expense Categories

Before employees can submit expenses, create the categories that expenses will be grouped under.

1. In the Frappe desk, go to **Nexa Expense Category** → **New**.
2. Enter the **Category Name** (e.g., "Travel", "Meals & Entertainment", "Equipment", "Software Subscriptions", "Office Supplies").
3. Click **Save**.

### Submitting an Expense Entry

Employees submit expenses for reimbursement or to record company spend:

1. In the Frappe desk, go to **Nexa Expense Entry** → **New**.
2. Fill in:
   - **Title** (required): A brief description, e.g., "Flight to London — client meeting".
   - **Category** (required): Select the relevant expense category.
   - **Amount** (required): Total amount spent.
   - **Expense Date** (required): The date the expense was incurred.
   - **Paid By**: Select your user account.
   - **Payment Mode**: Cash, Credit Card, Bank Transfer, or UPI.
   - **Receipt**: Attach a photo or PDF of the receipt (drag and drop or click to browse).
   - **Description**: Additional context for the approver.
3. Leave **Status** as "Pending".
4. Click **Save**.

The expense entry appears in the **Pending Expenses** count on the dashboard and is visible to System Managers for review.

### Approving Expenses (Admin)

1. In the Frappe desk, go to **Nexa Expense Entry**.
2. Filter by **Status = Pending** to see all outstanding expense submissions.
3. Open an expense entry and review the details including the attached receipt.
4. Change **Status** to **Approved** (the amount will be included in the expense pie chart) or **Rejected** (the amount is excluded from reporting).
5. Click **Save**.

You can add a note in the **Description** field to explain a rejection to the employee.

### Reading Pending vs. Approved Totals

The **Finance** page in the React frontend shows two summary figures:
- **Pending total**: Sum of all expense entries with status "Pending" — money that employees are awaiting reimbursement for.
- **Approved total**: Sum of all approved expenses — committed company spend.

The **Expense Breakdown** pie chart on the Dashboard shows approved expenses broken down by category, giving you a visual summary of where the company is spending.

---

## Purchase Module

### Adding Suppliers

1. Navigate to the **Purchase** section.
2. Click **New Supplier** (or go to Frappe desk → **Nexa Supplier** → **New**).
3. Fill in:
   - **Supplier Name** (required): Company name of the supplier.
   - **Contact Person**: The name of your main point of contact at the supplier.
   - **Email**: Contact email for purchase orders and correspondence.
   - **Phone**: Contact phone number.
   - **Payment Terms**: Net 30, Net 60, Immediate, etc.
   - **Address**: Billing and delivery address.
4. Click **Save**. The system assigns an ID like `SUP-0001`.

### Creating a Purchase Order

1. In the **Purchase** page, click **New PO**.
2. Select the **Supplier**.
3. Set the **Order Date** (today by default).
4. Set the **Expected Delivery** date — when you expect the goods to arrive.
5. Leave **Status** as "Draft".
6. Click **Save**.

To add line items, open the PO in the Frappe desk:
1. In the **Items** child table, click **Add Row**.
2. Select the **Item**, enter the **Qty** and **Rate** (the price you are paying the supplier).
3. The **Amount** calculates automatically.
4. The **Total Amount** at the bottom sums all line items.
5. Click **Save**.

When you are ready to send the PO to the supplier, change the status to **Sent** and save. Email the PO from the Frappe desk using the print format if needed.

### Marking a PO as Received

When the goods arrive:

1. Open the purchase order.
2. Change **Status** from "Sent" to **Received**.
3. Click **Save**.

For each item received, also create a **Nexa Stock Entry** with Entry Type "Receipt" (see the Inventory section above) to update the actual stock levels. The purchase order and the stock entry are not automatically linked — you record them separately but can reference the PO number in the stock entry's Notes field.

If only part of the order arrives, you can create a stock entry for the partial quantity received and leave the PO status as "Sent" until the remainder arrives, then change it to "Received" when the last shipment comes in.

---

## User Roles

NexaERP uses two roles. Your role is assigned by the system administrator.

### System Manager

Full access to all modules and records in the system. Capabilities include:

- Create, read, update, and delete all records in all modules
- Approve and reject leave applications submitted by employees
- Approve and reject expense entries submitted by employees
- Add and remove user accounts and assign roles
- Access the Frappe desk for advanced configuration (DocType editor, report builder, etc.)
- View all employees' data, all expense entries (including other users' entries), and all financial data

### Employee

Can access the system to perform day-to-day tasks, but with limited scope:

- Read access to product catalogue, customer list, and supplier list
- Submit their own attendance records and leave applications
- Submit their own expense entries
- View their own submitted leave applications and see approval status
- Cannot approve/reject other users' leave or expenses
- Cannot delete records
- Cannot access user management or system configuration

If you need access to a feature that appears locked or greyed out, contact your administrator to review your role assignment.

---

## Tips

**Use the reorder level proactively.** Set reorder levels based on your typical lead time from suppliers, not at zero. If it takes two weeks to receive stock, set the reorder level at two weeks' worth of demand so you are never out of stock when the alert fires.

**Keep expense categories specific but not too granular.** Four to eight categories gives the pie chart meaningful segments without becoming noisy. "Travel" (flights, hotels, taxis) and "Meals" (client entertainment, team lunches) work better than a separate category for every subcategory of spend.

**Confirm sales orders promptly.** Leaving orders in Draft status means they do not appear in the Pending Orders KPI count. Confirm orders as soon as you have verified them so your dashboard always reflects real pending work.

**Use the Notes field on purchase orders.** When you receive a PO, add the actual delivery date and any discrepancies (wrong quantities, damaged items) in the Notes field before changing the status to Received. This creates a simple audit trail without needing a separate field for it.
