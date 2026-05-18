# NexaERP — Universal Business Management Platform

![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python&logoColor=white)
![Frappe v15](https://img.shields.io/badge/Frappe-v15-0089FF?logo=frappe&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![License MIT](https://img.shields.io/badge/License-MIT-green)

NexaERP is a full-stack business management platform built on Frappe/ERPNext v15 with a modern React 19 frontend. It gives small and medium businesses a single place to manage HR, inventory, sales, purchasing, and finance without the complexity of enterprise ERP systems. Designed for teams that need real data, real workflows, and a UI that doesn't get in the way.

---

## Features

### 👥 HR Management
- Maintain a complete employee directory with designation, department, salary, and contact details
- Record daily attendance with clock-in/clock-out times and working hours calculation
- Manage leave applications with a multi-status approval workflow (Draft → Approved/Rejected)
- Organize employees by department with a department master
- Automatic validation: duplicate email detection, minimum age enforcement at joining

### 📦 Inventory Management
- Maintain an item catalogue with item codes, categories, unit of measure, purchase price, and selling price
- Track real-time stock levels with receipt and issue stock entries
- Configure reorder levels per item — low-stock items are highlighted in red throughout the UI
- Manage multiple warehouses
- Dashboard badge shows the count of items currently below reorder level

### 🛒 Sales & CRM
- Maintain a customer master with contact info, city, credit limit, and outstanding balance
- Create sales orders with line items, automatic tax calculation, and delivery dates
- Track order status through Draft → Confirmed → Delivered → Cancelled lifecycle
- Generate invoices linked to sales orders
- Recent orders always visible on the dashboard

### 💰 Finance & Expenses
- Submit expense entries with category, amount, payment mode, date, and optional receipt attachment
- Category master for grouping expenses (Travel, Meals, Equipment, etc.)
- Approval workflow: Pending → Approved/Rejected
- Dashboard shows pending expense count; pie chart breaks down approved expenses by category

### 🚚 Purchase Management
- Supplier master with contact person, payment terms, and address
- Create purchase orders with line items and expected delivery dates
- Track PO status through Draft → Sent → Received → Cancelled
- Link purchase orders to stock entries when goods arrive

### 📊 Executive Dashboard
- Six live KPI cards: Active Employees, Customers, Suppliers, Pending Orders, Low-Stock Items, Pending Expenses
- Monthly Sales bar chart (current calendar year)
- Expense breakdown pie chart by category
- All data fetched live from Frappe's REST API — no page reload needed

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.10+, Frappe Framework v15, ERPNext v15 |
| Frontend | React 19, TypeScript, Vite 5, frappe-react-sdk |
| UI Components | shadcn/ui, Tailwind CSS v3, Lucide Icons, Recharts |
| Database | MariaDB 10.6 |
| Cache / Queue | Redis 7 |
| Dev Environment | Docker + VS Code Dev Containers (frappe_docker) |
| Deployment | Frappe Cloud (recommended) or self-hosted Ubuntu 22.04 |

---

## Quick Start

The fastest path to a running instance uses Docker and the official frappe_docker devcontainer.

```bash
# 1. Clone frappe_docker
git clone https://github.com/frappe/frappe_docker
cd frappe_docker
cp -R devcontainer-example .devcontainer

# 2. Start containers (4 services: frappe, mariadb, redis, mailhog)
docker compose -f .devcontainer/docker-compose.yml up -d

# 3. Enter the Frappe container
docker compose -f .devcontainer/docker-compose.yml exec frappe bash

# --- Inside the container ---
cd /workspace/development
bench init --skip-redis-config-generation --frappe-branch version-15 frappe-bench
cd frappe-bench
bench get-app --branch version-15 erpnext
bench new-site development.localhost \
  --install-app erpnext \
  --db-root-password 123 \
  --admin-password admin
bench --site development.localhost set-config developer_mode 1
bench --site development.localhost set-config ignore_csrf 1

# 4. Clone and install NexaERP
git clone https://github.com/YOUR_USERNAME/nexa_erp.git apps/nexa_erp
bench --site development.localhost install-app nexa_erp
bench --site development.localhost migrate

# 5. Start the development server
bench start
```

Access the app at **http://localhost:8000** — log in with `Administrator` / `admin`.

For the React frontend:

```bash
cd apps/nexa_erp/nexa_erp/frontend
yarn install
yarn dev
# React app at http://localhost:8080
```

Full step-by-step installation guide: [docs/installation.md](docs/installation.md)

---

## Screenshots

> Screenshots will be added after the initial setup is complete. To contribute screenshots, run the app locally, capture the Dashboard, HR, Inventory, Sales, Finance, and Purchase pages, and open a pull request adding them to `docs/screenshots/`.

---

## Modules

| Module | Path | DocTypes |
|---|---|---|
| HR | `nexa_erp/hr/` | Nexa Department, Nexa Employee, Nexa Attendance, Nexa Leave Application |
| Inventory | `nexa_erp/inventory/` | Nexa Item Category, Nexa Item, Nexa Warehouse, Nexa Stock Entry |
| Sales | `nexa_erp/sales/` | Nexa Customer, Nexa Sales Order, Nexa Sales Order Item, Nexa Invoice |
| Finance | `nexa_erp/finance/` | Nexa Expense Category, Nexa Expense Entry |
| Purchase | `nexa_erp/purchase/` | Nexa Supplier, Nexa Purchase Order, Nexa Purchase Order Item |
| Dashboard | `nexa_erp/api/dashboard.py` | (API only — aggregates data from all modules) |

### HR
Tracks the full employee lifecycle from onboarding to daily attendance and leave management. Employees belong to departments and can have leave applications reviewed by System Managers.

### Inventory
Maintains the product catalogue and tracks real-time stock levels via stock entry transactions. Items below their configured reorder level are flagged automatically across the UI.

### Sales & CRM
Handles the customer-facing side of the business: customer master, sales orders with line items and tax calculation, and invoice generation.

### Finance
A lightweight expense management system. Employees submit expense entries with receipts; managers approve or reject them. The dashboard pie chart shows approved spend by category.

### Purchase
Manages the supplier-facing side: supplier master, purchase orders with expected delivery tracking, and receipt confirmation that feeds back into inventory.

### Executive Dashboard
The landing page of the React frontend. Pulls live data from five custom API endpoints and renders KPI cards plus two charts (monthly sales bar chart, expense breakdown pie chart).

---

## Development

See [docs/development.md](docs/development.md) for:
- Project directory layout
- Frappe concepts explained for React developers
- How to add a new DocType, API endpoint, or React page
- frappe-react-sdk hook examples
- Running bench commands via Docker
- Code style guidelines

---

## Deployment

See [docs/deployment.md](docs/deployment.md) for:
- Frappe Cloud deployment (recommended, 14-day free trial)
- Self-hosted VPS deployment (Ubuntu 22.04)
- GitHub repository setup
- Environment variables to configure post-deployment
- Backup and upgrade procedures

---

## License

MIT — see [LICENSE](LICENSE) for full text.

Copyright (c) 2024 NexaERP contributors.
