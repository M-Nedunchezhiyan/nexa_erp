import frappe
from frappe.model.document import Document
from frappe.utils import nowdate


class NexaInvoice(Document):
    def validate(self):
        self.balance = (self.amount or 0) - (self.paid_amount or 0)

        # Auto-set overdue status
        if self.due_date and self.due_date < nowdate() and self.status not in ("Paid", "Draft"):
            self.status = "Overdue"
