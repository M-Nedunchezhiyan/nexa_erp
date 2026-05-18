# Developer Guide

This guide is written for developers who already know React/TypeScript and want to understand how NexaERP's Frappe backend works, how the two layers connect, and how to extend the application.

---

## Project Structure

```
nexa_erp/                          ← git repository root
├── pyproject.toml                 ← Python package metadata (flit)
├── README.md
├── docs/
│   ├── installation.md
│   ├── development.md             ← this file
│   ├── deployment.md
│   ├── api.md
│   └── user-guide.md
└── nexa_erp/                      ← the actual Frappe app package
    ├── __init__.py                ← exposes __version__
    ├── hooks.py                   ← app-level configuration (the "manifest")
    ├── modules.txt                ← one line per Frappe module name
    ├── patches.txt                ← ordered list of migration patches
    ├── api/
    │   ├── __init__.py
    │   └── dashboard.py           ← custom @frappe.whitelist() endpoints
    ├── hr/
    │   ├── __init__.py
    │   └── doctype/
    │       ├── nexa_department/
    │       ├── nexa_employee/
    │       ├── nexa_attendance/
    │       └── nexa_leave_application/
    ├── inventory/
    │   └── doctype/
    │       ├── nexa_item_category/
    │       ├── nexa_item/
    │       ├── nexa_warehouse/
    │       └── nexa_stock_entry/
    ├── sales/
    │   └── doctype/
    │       ├── nexa_customer/
    │       ├── nexa_sales_order/
    │       ├── nexa_sales_order_item/
    │       └── nexa_invoice/
    ├── finance/
    │   └── doctype/
    │       ├── nexa_expense_category/
    │       └── nexa_expense_entry/
    ├── purchase/
    │   └── doctype/
    │       ├── nexa_supplier/
    │       ├── nexa_purchase_order/
    │       └── nexa_purchase_order_item/
    ├── public/
    │   ├── css/theme.css          ← injected into Frappe desk
    │   └── js/custom.js           ← injected into Frappe desk
    └── frontend/                  ← React 19 + Vite application
        ├── package.json
        ├── vite.config.ts
        ├── tsconfig.json
        ├── index.html
        └── src/
            ├── main.tsx           ← entry point, FrappeProvider wrapper
            ├── App.tsx            ← BrowserRouter + Routes
            ├── index.css          ← Tailwind directives
            ├── lib/utils.ts       ← formatCurrency, formatDate helpers
            ├── components/
            │   ├── AppLayout.tsx  ← sidebar + top bar shell
            │   ├── KPICard.tsx    ← dashboard metric card
            │   ├── PageHeader.tsx ← consistent page title + action slot
            │   └── StatusBadge.tsx← colored status pill
            └── pages/
                ├── Dashboard.tsx
                ├── HR.tsx
                ├── Inventory.tsx
                ├── Sales.tsx
                ├── Finance.tsx
                └── Purchase.tsx
```

Each DocType directory contains three files:
- `nexa_foo.json` — field definitions, permissions, naming rules
- `nexa_foo.py` — Python controller class
- `nexa_foo.js` — client-side Frappe desk JS (optional)

---

## Frappe Concepts for React Developers

If you are coming from a pure React or Node.js background, Frappe introduces a few concepts that have no direct equivalent in frontend frameworks.

### DocType — the Data Model

A DocType is roughly equivalent to a database table schema + an auto-generated CRUD UI + a REST API, all declared in a single JSON file. When you create `nexa_employee.json`, Frappe:
1. Creates a `tabNexa Employee` table in MariaDB with the declared fields.
2. Generates a form view in the Frappe desk UI for creating and editing records.
3. Exposes REST endpoints at `/api/resource/Nexa Employee` for list, get, create, update, and delete.

Every DocType you define in `nexa_erp` is accessible from the React frontend immediately via `frappe-react-sdk` hooks — no additional backend code needed for basic CRUD.

### Controller — Python Business Logic

The Python controller class in `nexa_foo.py` inherits from `frappe.model.document.Document` and can override lifecycle hooks:

```python
class NexaEmployee(Document):
    def validate(self):
        # Runs on save (both create and update). Raise frappe.throw() to abort.
        pass

    def before_insert(self):
        # Runs before a new record is saved for the first time.
        pass

    def after_insert(self):
        # Runs after a new record is committed to the database.
        pass

    def on_submit(self):
        # Runs when the document is submitted (if is_submittable = 1).
        pass

    def on_cancel(self):
        # Runs when a submitted document is cancelled.
        pass

    def on_trash(self):
        # Runs before the document is permanently deleted.
        pass
```

Use `frappe.throw("message")` instead of `raise Exception` — it returns a proper HTTP 417 response with a user-friendly error dialog in the frontend. Use `frappe.msgprint("message", alert=True)` for non-blocking warnings.

### Whitelist API — Custom REST Endpoints

Any Python function decorated with `@frappe.whitelist()` is exposed as a POST/GET endpoint at:

```
/api/method/<dotted.module.path.function_name>
```

Without the decorator, calling the function via HTTP returns a 403 Forbidden. With it, Frappe handles authentication, session validation, and JSON serialization automatically.

```python
@frappe.whitelist()
def my_function(param1, param2=None):
    # frappe.session.user contains the logged-in username
    return {"result": "some data"}
```

Parameters are passed as URL query params (GET) or JSON body (POST). The return value is automatically JSON-serialized and wrapped as `{"message": <return_value>}`.

### Hooks — App-Level Event Wiring

`hooks.py` is the central configuration file for a Frappe app. It does not contain executable logic — it declares metadata and event bindings that the Frappe framework reads at startup. Key hooks used by NexaERP:

```python
app_include_css = ["/assets/nexa_erp/css/theme.css"]  # inject CSS into Frappe desk
app_include_js  = ["/assets/nexa_erp/js/custom.js"]   # inject JS into Frappe desk
fixtures = [...]                                        # export/import specific records
```

Other hooks you may want to use:
- `doc_events` — attach Python functions to DocType events (e.g., run a function when any Sales Order is submitted)
- `scheduler_events` — register periodic background jobs (daily, weekly, etc.)
- `override_doctype_class` — replace a DocType's controller with a subclass

### Bench — the CLI Tool

`bench` is a command-line utility that manages a Frappe installation. All `bench` commands must be run from inside the `frappe-bench` directory. Common commands:

| Command | What it does |
|---|---|
| `bench start` | Start all Frappe processes (web server, workers, scheduler) |
| `bench migrate` | Run pending database patches, sync DocType schemas |
| `bench build` | Build frontend assets (CSS, JS) for production |
| `bench restart` | Restart all running Frappe processes |
| `bench --site SITE install-app APP` | Install an app on a specific site |
| `bench --site SITE uninstall-app APP` | Remove an app from a site |
| `bench --site SITE console` | Open a Python REPL with Frappe context loaded |
| `bench get-app URL --branch BRANCH` | Clone and install an app from a git URL |

---

## Adding a New DocType

### 1. Create the directory and JSON definition

Create `nexa_erp/<module>/doctype/<snake_name>/`:

```
nexa_erp/hr/doctype/nexa_performance_review/
├── nexa_performance_review.json
├── nexa_performance_review.py
└── nexa_performance_review.js   (optional)
```

Minimal `nexa_performance_review.json`:

```json
{
  "name": "Nexa Performance Review",
  "module": "Nexa HR",
  "doctype": "DocType",
  "autoname": "PR-.YYYY.-.####",
  "is_submittable": 0,
  "fields": [
    {
      "fieldname": "employee",
      "fieldtype": "Link",
      "label": "Employee",
      "options": "Nexa Employee",
      "reqd": 1,
      "in_list_view": 1
    },
    {
      "fieldname": "review_date",
      "fieldtype": "Date",
      "label": "Review Date",
      "reqd": 1,
      "in_list_view": 1
    },
    {
      "fieldname": "rating",
      "fieldtype": "Select",
      "label": "Rating",
      "options": "Excellent\nGood\nAverage\nBelow Average",
      "reqd": 1
    },
    {
      "fieldname": "comments",
      "fieldtype": "Text",
      "label": "Comments"
    }
  ],
  "permissions": [
    {
      "role": "System Manager",
      "read": 1,
      "write": 1,
      "create": 1,
      "delete": 1
    },
    {
      "role": "Employee",
      "read": 1
    }
  ]
}
```

`autoname` patterns:
- `field:fieldname` — use a field value as the unique ID
- `PR-.YYYY.-.####` — generated series like `PR-2024-0001`
- `prompt` — user types the ID manually

### 2. Create the Python controller

`nexa_performance_review.py`:

```python
import frappe
from frappe.model.document import Document


class NexaPerformanceReview(Document):
    def validate(self):
        if not self.employee:
            frappe.throw("Employee is required.")
        # Verify the employee exists and is active
        status = frappe.db.get_value("Nexa Employee", self.employee, "status")
        if status != "Active":
            frappe.throw(f"Employee {self.employee} is not active.")
```

### 3. Run migrate to create the database table

```bash
bench --site development.localhost migrate
```

The DocType is now accessible via REST at `/api/resource/Nexa Performance Review` and via frappe-react-sdk hooks with the DocType name `"Nexa Performance Review"`.

---

## Adding a Whitelisted API

Add new endpoints to `nexa_erp/api/dashboard.py` or create a new module file such as `nexa_erp/api/hr.py`.

Example — add a headcount-by-department endpoint:

```python
# nexa_erp/api/hr.py
import frappe


@frappe.whitelist()
def get_headcount_by_department():
    """Return employee count grouped by department."""
    return frappe.db.get_all(
        "Nexa Employee",
        fields=["department", "count(name) as headcount"],
        filters={"status": "Active"},
        group_by="department",
        order_by="headcount desc",
    )


@frappe.whitelist()
def get_employee_details(employee_id: str):
    """Return all fields for a specific employee."""
    if not employee_id:
        frappe.throw("employee_id is required.")
    doc = frappe.get_doc("Nexa Employee", employee_id)
    # doc.as_dict() serializes all fields including child tables
    return doc.as_dict()
```

The endpoint URL is derived from the Python import path:
- `nexa_erp.api.hr.get_headcount_by_department` → `/api/method/nexa_erp.api.hr.get_headcount_by_department`

No registration or routing config needed — Frappe discovers whitelisted functions automatically.

Call it from the React frontend:

```typescript
const { data } = useFrappeGetCall<{ message: { department: string; headcount: number }[] }>(
  'nexa_erp.api.hr.get_headcount_by_department'
)
```

---

## Adding a React Page

### 1. Create the page component

`nexa_erp/frontend/src/pages/PerformanceReviews.tsx`:

```typescript
import { useState } from 'react'
import { useFrappeGetDocList, useFrappeCreateDoc } from 'frappe-react-sdk'
import PageHeader from '@/components/PageHeader'

interface NexaPerformanceReview {
  name: string
  employee: string
  review_date: string
  rating: string
}

export default function PerformanceReviews() {
  const { data: reviews, isLoading, mutate } = useFrappeGetDocList<NexaPerformanceReview>(
    'Nexa Performance Review',
    {
      fields: ['name', 'employee', 'review_date', 'rating'],
      orderBy: { field: 'review_date', order: 'desc' },
      limit: 50,
    }
  )

  if (isLoading) return <div className="p-6 text-gray-400">Loading...</div>

  return (
    <div className="p-6">
      <PageHeader
        title="Performance Reviews"
        subtitle={`${reviews?.length ?? 0} reviews`}
      />
      <div className="bg-white rounded-xl border border-gray-200 mt-4">
        {reviews?.map(r => (
          <div key={r.name} className="px-6 py-4 border-b border-gray-100 last:border-0">
            <span className="font-medium">{r.employee}</span>
            <span className="ml-4 text-sm text-gray-500">{r.review_date}</span>
            <span className="ml-4 text-sm">{r.rating}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
```

### 2. Add the route in App.tsx

```typescript
// Add import
import PerformanceReviews from './pages/PerformanceReviews'

// Add Route inside <Routes>
<Route path="/performance-reviews" element={<PerformanceReviews />} />
```

### 3. Add the nav link in AppLayout.tsx

```typescript
// Add to navItems array
{ path: '/performance-reviews', label: 'Reviews', icon: Star },
```

---

## Using frappe-react-sdk

`frappe-react-sdk` provides React hooks that call the Frappe REST API and handle loading/error state. All hooks accept a generic type parameter for the response data shape.

### useFrappeGetDocList — Fetch a list of records

```typescript
const { data, isLoading, error, mutate } = useFrappeGetDocList<NexaEmployee>(
  'Nexa Employee',   // DocType name (exact, with spaces)
  {
    fields: ['name', 'employee_name', 'department', 'status'],
    filters: [['status', '=', 'Active']],          // optional server-side filters
    orderBy: { field: 'employee_name', order: 'asc' },
    limit: 100,
  }
)
// data is NexaEmployee[] | undefined
// Call mutate() to re-fetch after a create/update/delete
```

### useFrappeGetDoc — Fetch a single record by name

```typescript
const { data, isLoading, error } = useFrappeGetDoc<NexaEmployee>(
  'Nexa Employee',
  'EMP-0001'  // the document name / ID
)
// data is NexaEmployee | undefined
```

### useFrappeCreateDoc — Create a new record

```typescript
const { createDoc, loading, error } = useFrappeCreateDoc()

async function handleSubmit() {
  const newDoc = await createDoc('Nexa Employee', {
    employee_name: 'Alice Smith',
    designation: 'Engineer',
    department: 'Engineering',
    email: 'alice@company.com',
    status: 'Active',
  })
  // newDoc.name contains the auto-generated ID (e.g., "EMP-0001")
  mutate()  // refresh the list
}
```

### useFrappeUpdateDoc — Update an existing record

```typescript
const { updateDoc, loading } = useFrappeUpdateDoc()

async function handleUpdate(name: string) {
  await updateDoc('Nexa Employee', name, {
    status: 'Inactive',
  })
  mutate()
}
```

### useFrappeDeleteDoc — Delete a record

```typescript
const { deleteDoc } = useFrappeDeleteDoc()

async function handleDelete(name: string) {
  if (!confirm('Delete this record?')) return
  await deleteDoc('Nexa Employee', name)
  mutate()
}
```

### useFrappeGetCall — Call a custom whitelisted API

```typescript
const { data, isLoading } = useFrappeGetCall<{ message: DashboardStats }>(
  'nexa_erp.api.dashboard.get_dashboard_stats'
)
// Always unwrap .message: const stats = data?.message
```

For POST calls or APIs that need parameters, use `useFrappePostCall`:

```typescript
const { call, loading } = useFrappePostCall('nexa_erp.api.hr.get_employee_details')

async function fetchEmployee(id: string) {
  const result = await call({ employee_id: id })
  console.log(result.message)
}
```

---

## Running Bench Commands via Docker

You never need to be inside the container to run bench commands. From your host machine, use:

```bash
docker compose -f frappe_docker/.devcontainer/docker-compose.yml \
  exec frappe bash -c \
  "cd /workspace/development/frappe-bench && bench COMMAND"
```

Common one-liners:

```bash
# Run migrations after adding/changing a DocType
docker compose -f frappe_docker/.devcontainer/docker-compose.yml \
  exec frappe bash -c \
  "cd /workspace/development/frappe-bench && bench --site development.localhost migrate"

# Rebuild Frappe assets (after changing public/css or public/js)
docker compose -f frappe_docker/.devcontainer/docker-compose.yml \
  exec frappe bash -c \
  "cd /workspace/development/frappe-bench && bench build --app nexa_erp"

# Open a Python console with Frappe context
docker compose -f frappe_docker/.devcontainer/docker-compose.yml \
  exec frappe bash -c \
  "cd /workspace/development/frappe-bench && bench --site development.localhost console"

# List all installed apps on the site
docker compose -f frappe_docker/.devcontainer/docker-compose.yml \
  exec frappe bash -c \
  "cd /workspace/development/frappe-bench && bench --site development.localhost list-apps"
```

If you have the custom `.claude/commands/bench.md` skill set up in this project, you can use `/bench` from Claude Code instead of typing the full command.

---

## Claude Code Skills

This project includes custom Claude Code slash commands under `.claude/commands/` to speed up common development tasks. After running `claude` in the project root, you can use:

| Skill | What it does |
|---|---|
| `/bench <command>` | Run any bench command inside the Docker container |
| `/migrate` | Run `bench --site development.localhost migrate` |
| `/build` | Run `bench build --app nexa_erp` |
| `/frappe-doctype <name> <module>` | Scaffold JSON + Python + JS files for a new DocType |
| `/frappe-api <name>` | Add a new `@frappe.whitelist()` function to `api/dashboard.py` |
| `/react-page <name>` | Scaffold a new page in `frontend/src/pages/` and wire it to the router |
| `/react-component <name>` | Scaffold a new reusable component in `frontend/src/components/` |

---

## Code Style

### Python (Backend)

- **Use `frappe.throw()` not `raise`**: `frappe.throw("message")` returns a proper error response to the frontend. `raise Exception` causes an unhandled 500 and shows a cryptic error dialog.
- **Use `frappe.db` not raw SQL**: `frappe.db.get_all()`, `frappe.db.get_value()`, `frappe.db.count()` are safe, parameterized, and respect Frappe's permission system. Raw `frappe.db.sql()` is acceptable for complex aggregation queries (see `dashboard.py`) but must use parameterized queries with `%s` placeholders — never f-strings.
- **Use `frappe.get_doc()` not manual db calls**: When you need to read or mutate a document, `frappe.get_doc("DocType", name)` loads it with all child tables and runs permission checks. `frappe.db.get_value()` is fine for quick single-field lookups.
- **Controller classes**: One class per file, class name is the PascalCase of the DocType name with spaces removed (`Nexa Performance Review` → `NexaPerformanceReview`).
- **Imports**: Standard library first, then `frappe`, then local imports. Use absolute imports only.

### TypeScript (Frontend)

- **Strict mode**: `tsconfig.json` has `"strict": true`. Never suppress TypeScript errors with `// @ts-ignore` — fix the type.
- **No `any`**: If you do not know the type yet, use `unknown` and narrow it explicitly.
- **frappe-react-sdk hooks only**: Do not use `fetch()` or `axios` to call the Frappe API directly. All backend communication goes through the hooks from `frappe-react-sdk`. This ensures consistent auth header handling, error state, and loading state.
- **shadcn/ui components only for UI primitives**: For buttons, inputs, dialogs, and other common UI elements, use shadcn/ui components rather than rolling your own HTML. This keeps the visual language consistent.
- **Named exports for pages, default exports acceptable for components**: Page-level components (`Dashboard`, `HR`, etc.) use default exports to match the router import pattern. Utility functions in `lib/utils.ts` use named exports.
- **Component props interfaces**: Always define an explicit interface for component props — no inline object type literals in function signatures.
