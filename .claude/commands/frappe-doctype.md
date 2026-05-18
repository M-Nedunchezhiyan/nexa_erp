---
description: Scaffold a complete Frappe DocType (JSON + Python controller + JS). Usage: /frappe-doctype <module> <DocTypeName> "<field1:type,field2:type,...>"
---

Create a complete Frappe DocType for the NexaERP app:

- **Module**: $ARGUMENTS[0]
- **DocType name**: $ARGUMENTS[1] (will be prefixed "Nexa" if not already)
- **Fields**: $ARGUMENTS[2] (comma-separated `fieldname:fieldtype` pairs)

Create exactly 3 files under `frappe_docker/development/frappe-bench/apps/nexa_erp/nexa_erp/$ARGUMENTS[0]/doctype/<doctype_snake>/`:

1. **`<name>.json`** — Full DocType JSON including:
   - `doctype`, `name`, `module`, `fields` array with all specified fields
   - Each field: `fieldname`, `label`, `fieldtype`, `reqd` if mandatory
   - `permissions` array with System Manager (full CRUD) and Employee (read only)

2. **`<name>.py`** — Python controller:
   ```python
   import frappe
   from frappe.model.document import Document

   class <ClassName>(Document):
       def validate(self):
           pass  # add validation logic here
   ```

3. **`<name>.js`** — Client-side form script:
   ```js
   frappe.ui.form.on('<DocType Name>', {
       refresh(frm) {
           // form loaded
       }
   });
   ```

Use snake_case for fieldnames, Title Case for labels.
After creating all 3 files, remind: **run `/migrate` to apply changes**.
