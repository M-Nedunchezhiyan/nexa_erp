import frappe
from frappe.model.document import Document


class NexaPurchaseOrder(Document):
    def validate(self):
        if not self.items:
            frappe.throw("Please add at least one item to the purchase order.")

        total = 0
        for row in self.items:
            row.amount = (row.quantity or 0) * (row.rate or 0)
            total += row.amount
        self.total_amount = total
