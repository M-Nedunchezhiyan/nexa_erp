import frappe
from frappe.model.document import Document


class NexaSalesOrder(Document):
    def validate(self):
        if not self.items:
            frappe.throw("Please add at least one item to the order.")

        subtotal = 0
        for row in self.items:
            row.amount = (row.quantity or 0) * (row.rate or 0)
            subtotal += row.amount

        self.subtotal = subtotal
        self.tax_amount = round(subtotal * (self.tax_percent or 0) / 100, 2)
        self.total_amount = self.subtotal + self.tax_amount
