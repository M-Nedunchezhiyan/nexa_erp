---
paths:
  - "frappe_docker/development/frappe-bench/apps/nexa_erp/**/*.json"
---

# Frappe DocType JSON Rules

- `"doctype"` key must be `"DocType"` (this is the meta-doctype)
- `"name"` must start with `"Nexa "` prefix (e.g., `"Nexa Employee"`)
- `"module"` must match the app module name in modules.txt
- Every `fieldname` must be snake_case
- Every `label` must be Title Case
- Required fields: add `"reqd": 1`
- Unique fields: add `"in_list_view": 1` and `"search_index": 1`
- Link fields: `"fieldtype": "Link"`, `"options": "Nexa TargetDocType"`
- Select fields: `"fieldtype": "Select"`, `"options": "Option1\nOption2\nOption3"`
- Read-only computed fields: add `"read_only": 1`
- Currency fields: use `"fieldtype": "Currency"`
- `"permissions"` array must include at minimum:
  ```json
  {"role": "System Manager", "read": 1, "write": 1, "create": 1, "delete": 1}
  ```
- **After editing any DocType .json file → run `bench --site development.localhost migrate`**
