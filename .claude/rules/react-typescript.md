---
paths:
  - "frappe_docker/development/frappe-bench/apps/nexa_erp/**/*.tsx"
  - "frappe_docker/development/frappe-bench/apps/nexa_erp/**/*.ts"
---

# React + TypeScript Rules

- **No `any`** — define TypeScript interface for every Frappe DocType response
- **frappe-react-sdk only** for data fetching — no fetch(), no axios
- **shadcn/ui only** for UI — Button, Card, Table, Dialog, Input, Label, Select, Badge, Skeleton, Alert
- **Recharts only** for charts — BarChart, LineChart, PieChart with ResponsiveContainer
- **Tailwind only** for styles — no inline styles, no CSS modules
- **React Router v6** — use `useNavigate()`, never `window.location.href`
- Always show `<Skeleton>` while `isLoading === true`
- Always show `<Alert variant="destructive">` when `error` is truthy
- Interface for Frappe list response: include `name: string` always (Frappe auto-adds it)
- DocType name in hooks always matches exactly: `'Nexa Employee'` not `'nexa_employee'`
