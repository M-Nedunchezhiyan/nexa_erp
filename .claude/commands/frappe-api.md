---
description: Generate a whitelisted Frappe API function. Usage: /frappe-api <module> <function_name> "<description of what it should return>"
---

Add a new `@frappe.whitelist()` function to `frappe_docker/development/frappe-bench/apps/nexa_erp/nexa_erp/api/$ARGUMENTS[0].py`:

- **Function name**: `$ARGUMENTS[1]`
- **Purpose**: $ARGUMENTS[2]

The function must include:
- `@frappe.whitelist()` decorator
- `frappe.has_permission()` or `frappe.only_for()` permission check
- `frappe.db.get_all()`, `frappe.db.get_value()`, or `frappe.db.sql()` query
- Return a JSON-serializable dict or list
- Docstring explaining what it does

After writing the function, also show the exact React hook call:
```tsx
const { data } = useFrappePostCall<ReturnType>('nexa_erp.api.$ARGUMENTS[0].$ARGUMENTS[1]')
```
