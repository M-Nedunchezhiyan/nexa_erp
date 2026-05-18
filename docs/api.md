# API Reference

NexaERP exposes two categories of API endpoints: the auto-generated Frappe REST API (one set per DocType, requiring no custom code) and the custom whitelisted endpoints in `nexa_erp/api/dashboard.py`.

All endpoints return JSON. All responses from whitelisted endpoints wrap the return value in a `message` key: `{"message": <value>}`.

---

## Authentication

### Method 1: Session Login (Cookie-Based)

Suitable for browser-based clients. POST your credentials to obtain a session cookie, then include it in subsequent requests.

```bash
curl -X POST https://your-site.frappe.cloud/api/method/login \
  -H "Content-Type: application/json" \
  -d '{"usr": "Administrator", "pwd": "your-password"}'
```

Successful response:

```json
{
  "message": "Logged In",
  "home_page": "/app",
  "full_name": "Administrator"
}
```

The response sets a `sid` (session ID) cookie. Include this cookie in all subsequent requests:

```bash
curl https://your-site.frappe.cloud/api/resource/Nexa Employee \
  -H "Cookie: sid=<your-session-id>"
```

To log out:

```bash
curl -X POST https://your-site.frappe.cloud/api/method/logout \
  -H "Cookie: sid=<your-session-id>"
```

### Method 2: API Key and Secret (Token-Based)

Suitable for server-to-server integrations and external scripts. Generate an API key/secret pair in the Frappe desk:

1. Go to Settings → Users → select the user.
2. Scroll down to the **API Access** section.
3. Click **Generate Keys**.
4. Copy both the API Key and API Secret (the secret is shown only once).

Include the credentials in the `Authorization` header:

```bash
curl https://your-site.frappe.cloud/api/resource/Nexa Employee \
  -H "Authorization: token api_key:api_secret"
```

The `api_key:api_secret` string is not Base64-encoded — it is sent as a plain colon-separated string after the word `token`.

---

## Auto-Generated REST API

For every DocType defined in NexaERP, Frappe automatically generates five REST endpoints. The DocType name in the URL is URL-encoded (spaces become `%20`).

The pattern for `Nexa Employee`:

```
GET    /api/resource/Nexa%20Employee              → list records
POST   /api/resource/Nexa%20Employee              → create a record
GET    /api/resource/Nexa%20Employee/{name}       → get one record
PUT    /api/resource/Nexa%20Employee/{name}       → update a record
DELETE /api/resource/Nexa%20Employee/{name}       → delete a record
```

### List Records

```bash
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Employee" \
  -H "Authorization: token api_key:api_secret"
```

Response:

```json
{
  "data": [
    {
      "name": "EMP-0001",
      "employee_name": "Alice Smith",
      "designation": "Engineer",
      "department": "Engineering",
      "status": "Active"
    }
  ]
}
```

### Get One Record

```bash
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Employee/EMP-0001" \
  -H "Authorization: token api_key:api_secret"
```

Response:

```json
{
  "data": {
    "name": "EMP-0001",
    "employee_name": "Alice Smith",
    "designation": "Engineer",
    "department": "Engineering",
    "status": "Active",
    "email": "alice@company.com",
    "phone": "+1-555-0100",
    "date_of_joining": "2023-06-01",
    "salary": 75000.0
  }
}
```

### Create a Record

```bash
curl -X POST "https://your-site.frappe.cloud/api/resource/Nexa%20Employee" \
  -H "Authorization: token api_key:api_secret" \
  -H "Content-Type: application/json" \
  -d '{
    "employee_name": "Bob Jones",
    "designation": "Designer",
    "department": "Marketing",
    "email": "bob@company.com",
    "status": "Active"
  }'
```

Response:

```json
{
  "data": {
    "name": "EMP-0002",
    "employee_name": "Bob Jones",
    "designation": "Designer",
    "department": "Marketing",
    "status": "Active"
  }
}
```

### Update a Record

Only the fields you include in the request body are updated. Omitted fields are left unchanged.

```bash
curl -X PUT "https://your-site.frappe.cloud/api/resource/Nexa%20Employee/EMP-0002" \
  -H "Authorization: token api_key:api_secret" \
  -H "Content-Type: application/json" \
  -d '{"status": "Inactive"}'
```

Response returns the full updated document (same shape as GET one record).

### Delete a Record

```bash
curl -X DELETE "https://your-site.frappe.cloud/api/resource/Nexa%20Employee/EMP-0002" \
  -H "Authorization: token api_key:api_secret"
```

Response:

```json
{"message": "ok"}
```

---

## Custom API Endpoints

These five endpoints are defined in `nexa_erp/api/dashboard.py`. They aggregate data across multiple DocTypes to power the React dashboard.

All five require an authenticated session. They accept GET requests.

---

### 1. GET Dashboard Stats

**Endpoint**: `GET /api/method/nexa_erp.api.dashboard.get_dashboard_stats`

Returns the six KPI counts shown on the executive dashboard.

**Authentication required**: Yes

**Parameters**: None

**Response**:

```json
{
  "message": {
    "total_employees": 47,
    "total_customers": 128,
    "total_suppliers": 23,
    "low_stock_items": 5,
    "pending_orders": 12,
    "pending_expenses": 8
  }
}
```

| Field | Type | Description |
|---|---|---|
| `total_employees` | integer | Count of Nexa Employee records with status = Active |
| `total_customers` | integer | Total count of Nexa Customer records |
| `total_suppliers` | integer | Total count of Nexa Supplier records |
| `low_stock_items` | integer | Count of Nexa Item records where current_stock <= reorder_level |
| `pending_orders` | integer | Count of Nexa Sales Order records with status = Confirmed |
| `pending_expenses` | integer | Count of Nexa Expense Entry records with status = Pending |

**Example curl**:

```bash
curl "https://your-site.frappe.cloud/api/method/nexa_erp.api.dashboard.get_dashboard_stats" \
  -H "Authorization: token api_key:api_secret"
```

---

### 2. GET Monthly Sales

**Endpoint**: `GET /api/method/nexa_erp.api.dashboard.get_monthly_sales`

Returns monthly sales totals for the current calendar year. Months with no orders are not included in the array (the frontend handles sparse data gracefully).

**Authentication required**: Yes

**Parameters**: None

**Response**:

```json
{
  "message": [
    { "month": 1, "month_name": "January",  "total": 145000.00 },
    { "month": 2, "month_name": "February", "total": 98500.00 },
    { "month": 3, "month_name": "March",    "total": 212000.00 }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `month` | integer | Month number 1–12 |
| `month_name` | string | Full English month name |
| `total` | decimal | Sum of `total_amount` for non-cancelled orders in that month |

**Example curl**:

```bash
curl "https://your-site.frappe.cloud/api/method/nexa_erp.api.dashboard.get_monthly_sales" \
  -H "Authorization: token api_key:api_secret"
```

---

### 3. GET Expense Breakdown

**Endpoint**: `GET /api/method/nexa_erp.api.dashboard.get_expense_breakdown`

Returns approved expenses aggregated by category, ordered by total descending. Used to render the pie chart on the dashboard.

**Authentication required**: Yes

**Parameters**: None

**Response**:

```json
{
  "message": [
    { "category": "Travel",    "total": 32000.00 },
    { "category": "Equipment", "total": 18500.00 },
    { "category": "Meals",     "total": 7200.00 },
    { "category": "Software",  "total": 4800.00 }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `category` | string | The expense category name (links to Nexa Expense Category) |
| `total` | decimal | Sum of `amount` for all Approved expense entries in that category |

**Example curl**:

```bash
curl "https://your-site.frappe.cloud/api/method/nexa_erp.api.dashboard.get_expense_breakdown" \
  -H "Authorization: token api_key:api_secret"
```

---

### 4. GET Recent Orders

**Endpoint**: `GET /api/method/nexa_erp.api.dashboard.get_recent_orders`

Returns the 10 most recently created sales orders, ordered by creation timestamp descending.

**Authentication required**: Yes

**Parameters**: None

**Response**:

```json
{
  "message": [
    {
      "name": "SO-2024-0042",
      "customer": "CUST-0012",
      "order_date": "2024-03-15",
      "total_amount": 28500.00,
      "status": "Confirmed"
    },
    {
      "name": "SO-2024-0041",
      "customer": "CUST-0008",
      "order_date": "2024-03-14",
      "total_amount": 12000.00,
      "status": "Delivered"
    }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `name` | string | Auto-generated order ID (SO-YYYY-####) |
| `customer` | string | Customer ID (links to Nexa Customer) |
| `order_date` | string | Order date in YYYY-MM-DD format |
| `total_amount` | decimal | Total order value including tax |
| `status` | string | One of: Draft, Confirmed, Delivered, Cancelled |

**Example curl**:

```bash
curl "https://your-site.frappe.cloud/api/method/nexa_erp.api.dashboard.get_recent_orders" \
  -H "Authorization: token api_key:api_secret"
```

---

### 5. GET Stock Alerts

**Endpoint**: `GET /api/method/nexa_erp.api.dashboard.get_stock_alerts`

Returns up to 10 items whose `current_stock` is at or below their `reorder_level`, ordered by current stock ascending (most critically low items first).

**Authentication required**: Yes

**Parameters**: None

**Response**:

```json
{
  "message": [
    {
      "name": "BOLT-M8-ZINC",
      "item_name": "M8 Zinc Bolt",
      "current_stock": 0.0,
      "reorder_level": 50.0
    },
    {
      "name": "CABLE-USB-C-2M",
      "item_name": "USB-C Cable 2m",
      "current_stock": 3.0,
      "reorder_level": 20.0
    }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `name` | string | Item code (the item's unique ID) |
| `item_name` | string | Human-readable item name |
| `current_stock` | decimal | Quantity currently in stock |
| `reorder_level` | decimal | Threshold configured on the item |

**Example curl**:

```bash
curl "https://your-site.frappe.cloud/api/method/nexa_erp.api.dashboard.get_stock_alerts" \
  -H "Authorization: token api_key:api_secret"
```

---

## DocType Reference

All DocTypes defined in NexaERP. The REST path replaces the space in the DocType name with `%20`.

| DocType | Module | Auto-Naming | Key Fields |
|---|---|---|---|
| Nexa Department | Nexa HR | prompt (user-typed) | department_name |
| Nexa Employee | Nexa HR | EMP-.#### | employee_name, designation, department (→ Nexa Department), status, email, phone, salary |
| Nexa Attendance | Nexa HR | ATT-.YYYY.-.#### | employee (→ Nexa Employee), date, status (Present/Absent/Half Day/On Leave), in_time, out_time, working_hours |
| Nexa Leave Application | Nexa HR | LVE-.YYYY.-.#### | employee (→ Nexa Employee), leave_type, status (Draft/Approved/Rejected), from_date, to_date, total_days, reason |
| Nexa Item Category | Nexa Inventory | prompt | category_name |
| Nexa Item | Nexa Inventory | field:item_code | item_code, item_name, category (→ Nexa Item Category), unit_of_measure, purchase_price, selling_price, current_stock, reorder_level |
| Nexa Warehouse | Nexa Inventory | prompt | warehouse_name, address |
| Nexa Stock Entry | Nexa Inventory | STK-.YYYY.-.#### | entry_type (Receipt/Issue), item (→ Nexa Item), warehouse (→ Nexa Warehouse), date, quantity, rate, total_value, notes |
| Nexa Customer | Nexa Sales | CUST-.#### | customer_name, customer_type, email, phone, city, address, credit_limit, outstanding_amount |
| Nexa Sales Order | Nexa Sales | SO-.YYYY.-.#### | customer (→ Nexa Customer), status, order_date, delivery_date, items (child table), subtotal, tax_percent, tax_amount, total_amount |
| Nexa Sales Order Item | Nexa Sales | (child table) | item (→ Nexa Item), qty, rate, amount |
| Nexa Invoice | Nexa Sales | INV-.YYYY.-.#### | sales_order (→ Nexa Sales Order), customer, invoice_date, total_amount, status |
| Nexa Expense Category | Nexa Finance | prompt | category_name |
| Nexa Expense Entry | Nexa Finance | EXP-.YYYY.-.#### | title, category (→ Nexa Expense Category), amount, status (Pending/Approved/Rejected), expense_date, paid_by (→ User), payment_mode, receipt, description |
| Nexa Supplier | Nexa Purchase | SUP-.#### | supplier_name, contact_person, email, phone, payment_terms, address |
| Nexa Purchase Order | Nexa Purchase | PO-.YYYY.-.#### | supplier (→ Nexa Supplier), status, order_date, expected_delivery, items (child table), total_amount, notes |
| Nexa Purchase Order Item | Nexa Purchase | (child table) | item (→ Nexa Item), qty, rate, amount |

---

## Filtering and Pagination

The Frappe list API supports rich filtering, field selection, sorting, and pagination via query parameters.

### Select Fields

By default, the list API returns only the `name` field. Specify the fields you need:

```bash
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Employee?fields=[%22employee_name%22,%22department%22,%22status%22]" \
  -H "Authorization: token api_key:api_secret"
```

### Filter Records

Filters are passed as a JSON array of `[fieldname, operator, value]` triples:

```bash
# Get active employees only
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Employee?filters=[[%22status%22,%22=%22,%22Active%22]]&fields=[%22employee_name%22,%22department%22]" \
  -H "Authorization: token api_key:api_secret"

# Get stock entries in a date range
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Stock%20Entry?filters=[[%22date%22,%22Between%22,[%222024-01-01%22,%222024-03-31%22]]]&fields=[%22name%22,%22item%22,%22quantity%22,%22entry_type%22]" \
  -H "Authorization: token api_key:api_secret"
```

Available filter operators: `=`, `!=`, `<`, `>`, `<=`, `>=`, `like`, `not like`, `in`, `not in`, `Between`, `is`, `is not`.

### Limit and Offset (Pagination)

```bash
# First page: 20 records
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Sales%20Order?limit=20&limit_start=0&fields=[%22name%22,%22customer%22,%22total_amount%22,%22status%22]" \
  -H "Authorization: token api_key:api_secret"

# Second page: next 20 records
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Sales%20Order?limit=20&limit_start=20&fields=[%22name%22,%22customer%22,%22total_amount%22,%22status%22]" \
  -H "Authorization: token api_key:api_secret"
```

The default limit is 20. Maximum is 500 per request. For bulk exports, iterate with `limit_start` until the response array is shorter than your requested limit.

### Sort Order

```bash
# Most recent customers first
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Customer?order_by=creation%20desc&fields=[%22customer_name%22,%22city%22,%22email%22]" \
  -H "Authorization: token api_key:api_secret"

# Alphabetical by supplier name
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Supplier?order_by=supplier_name%20asc&fields=[%22supplier_name%22,%22email%22,%22phone%22]" \
  -H "Authorization: token api_key:api_secret"
```

### Combined Example

Get all confirmed sales orders for a specific customer, showing order date and total, newest first, 10 per page:

```bash
curl "https://your-site.frappe.cloud/api/resource/Nexa%20Sales%20Order?filters=[[%22customer%22,%22=%22,%22CUST-0012%22],[%22status%22,%22=%22,%22Confirmed%22]]&fields=[%22name%22,%22order_date%22,%22total_amount%22]&order_by=order_date%20desc&limit=10" \
  -H "Authorization: token api_key:api_secret"
```

### Error Responses

| HTTP Status | Meaning |
|---|---|
| 200 | Success |
| 400 | Bad request — check your filter syntax or required fields |
| 403 | Permission denied — user does not have access to this DocType or record |
| 404 | Record not found — the `name` you requested does not exist |
| 417 | Validation error — the Python controller's `validate()` raised `frappe.throw()` |
| 500 | Server error — check the Frappe error log |
