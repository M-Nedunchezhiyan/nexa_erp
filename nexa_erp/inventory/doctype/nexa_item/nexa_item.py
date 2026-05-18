import frappe
from frappe.model.document import Document


class NexaItem(Document):
    def validate(self):
        if self.selling_price and self.purchase_price:
            if self.selling_price < self.purchase_price:
                frappe.msgprint(
                    f"Warning: Selling price ({self.selling_price}) is lower than purchase price ({self.purchase_price}).",
                    alert=True,
                )
        if self.current_stock < 0:
            frappe.throw("Current stock cannot be negative.")
