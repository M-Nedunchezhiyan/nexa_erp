import frappe
from frappe.model.document import Document


class NexaExpenseEntry(Document):
    def validate(self):
        if self.amount <= 0:
            frappe.throw("Expense amount must be greater than zero.")
