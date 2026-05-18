import frappe
from frappe.model.document import Document


class NexaCustomer(Document):
    def validate(self):
        if self.email:
            existing = frappe.db.get_value("Nexa Customer", {"email": self.email, "name": ["!=", self.name]}, "name")
            if existing:
                frappe.throw(f"Email {self.email} already used by customer {existing}.")
