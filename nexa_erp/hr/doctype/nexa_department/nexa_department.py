import frappe
from frappe.model.document import Document


class NexaDepartment(Document):
    def validate(self):
        # Prevent a department from being its own parent
        if self.parent_department == self.department_name:
            frappe.throw("A department cannot be its own parent.")
