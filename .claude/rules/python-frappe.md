---
paths:
  - "frappe_docker/development/frappe-bench/apps/nexa_erp/**/*.py"
---

# Frappe Python Rules

- All controllers: `class ClassName(Document)` — import from `frappe.model.document`
- Lifecycle order: `before_validate` → `validate` → `before_save` → `after_insert` → `on_update`
- Put business validation in `validate()`, NOT `before_save()`
- Use `frappe.throw("message")` for user-facing errors — never `raise Exception`
- Database queries: use `frappe.db.get_all()`, `frappe.db.get_value()`, `frappe.db.count()` — avoid raw SQL
- Count records: `frappe.db.count("DocType", filters)` — not `len(frappe.db.get_all(...))`
- Permission check in every whitelist API: `frappe.has_permission("Nexa DocType", throw=True)`
- Imports: `import frappe` always first, then `from frappe.model.document import Document`
- DocType class name: PascalCase version of DocType name without spaces (e.g., "Nexa Employee" → `NexaEmployee`)
- Child table rows accessed via: `for row in self.items:` — each row is a Document
