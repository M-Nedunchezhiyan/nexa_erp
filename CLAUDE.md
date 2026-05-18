# NexaERP — Frappe/ERPNext Custom App

## Stack
- Backend: Python + Frappe v15 + ERPNext v15
- Frontend: React 19 + Vite + TypeScript + shadcn/ui + frappe-react-sdk
- DB: MariaDB (Docker) | Cache: Redis (Docker)
- Dev: frappe_docker devcontainer (no sudo needed)

## Docker Commands
```bash
# Start
docker compose -f frappe_docker/.devcontainer/docker-compose.yml up -d
# Shell into container
docker compose -f frappe_docker/.devcontainer/docker-compose.yml exec frappe bash
# Logs
docker compose -f frappe_docker/.devcontainer/docker-compose.yml logs -f
# Stop
docker compose -f frappe_docker/.devcontainer/docker-compose.yml down
```

## Bench Commands (inside Docker container)
```bash
cd /workspace/development/frappe-bench
bench start                                          # dev server → http://localhost:8000
bench --site development.localhost migrate           # after ANY DocType JSON change
bench build                                          # after CSS/JS public asset change
bench --site development.localhost clear-cache
bench --site development.localhost install-app nexa_erp
```

## Project Paths
| What | Where |
|---|---|
| Frappe app root | `frappe_docker/development/frappe-bench/apps/nexa_erp/` |
| DocTypes | `nexa_erp/nexa_erp/<module>/doctype/<name>/` |
| Custom APIs | `nexa_erp/nexa_erp/api/` |
| Public assets | `nexa_erp/nexa_erp/public/` |
| React frontend | `nexa_erp/nexa_erp/frontend/` |

## DocType Rule
Each DocType = 3 files in `doctype/<snake_name>/`:
- `<name>.json` — field definitions + permissions
- `<name>.py` — Python controller (class extends Document)
- `<name>.js` — client-side form scripts
**After editing any `.json` → run `bench migrate`**

## Python API Pattern
```python
@frappe.whitelist()
def my_function(arg1):
    frappe.has_permission("Nexa Employee", throw=True)
    return frappe.db.get_all("Nexa Employee", fields=["name", "employee_name"])
```
React call: `useFrappePostCall('nexa_erp.api.<module>.<function>')`

## React Frontend Pattern
```tsx
const { data, isLoading } = useFrappeGetDocList('Nexa Employee', {
  fields: ['name', 'employee_name', 'department', 'status'],
  orderBy: { field: 'creation', order: 'desc' }
})
const { createDoc, loading } = useFrappeCreateDoc()
```

## Modules
`hr` | `inventory` | `sales` | `finance` | `purchase` | `api`

## DocType Naming Convention
All DocTypes prefixed: `Nexa Employee`, `Nexa Item`, `Nexa Customer`, etc.

## Site Credentials
- URL: http://localhost:8000
- Login: Administrator / admin
