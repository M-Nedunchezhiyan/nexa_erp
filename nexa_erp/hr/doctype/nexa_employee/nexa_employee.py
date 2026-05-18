import frappe
from frappe.model.document import Document


class NexaEmployee(Document):
    def validate(self):
        if self.date_of_birth and self.date_of_joining:
            from frappe.utils import date_diff, nowdate
            age_days = date_diff(self.date_of_joining, self.date_of_birth)
            if age_days < 365 * 16:
                frappe.throw("Employee must be at least 16 years old at date of joining.")

        if self.email:
            # Check for duplicate email
            existing = frappe.db.get_value("Nexa Employee", {"email": self.email, "name": ["!=", self.name]}, "name")
            if existing:
                frappe.throw(f"Email {self.email} is already used by employee {existing}.")
