import frappe
from frappe.model.document import Document


class NexaStockEntry(Document):
    def validate(self):
        if self.quantity <= 0:
            frappe.throw("Quantity must be greater than zero.")
        self.total_value = (self.quantity or 0) * (self.rate or 0)

    def on_submit(self):
        self._update_item_stock()

    def on_cancel(self):
        # Reverse the stock change
        self._update_item_stock(reverse=True)

    def _update_item_stock(self, reverse=False):
        item = frappe.get_doc("Nexa Item", self.item)
        qty = self.quantity if not reverse else -self.quantity

        if self.entry_type == "Receipt":
            item.current_stock += qty
        elif self.entry_type == "Issue":
            if not reverse and item.current_stock < self.quantity:
                frappe.throw(
                    f"Insufficient stock. Available: {item.current_stock}, Requested: {self.quantity}"
                )
            item.current_stock -= qty
        elif self.entry_type == "Adjustment":
            item.current_stock += qty  # Adjustment can be positive or negative via qty sign

        item.save(ignore_permissions=True)

        # Fire reorder alert if stock drops to or below reorder level
        if item.current_stock <= item.reorder_level:
            frappe.publish_realtime(
                "nexa_stock_alert",
                {"item": self.item, "item_name": item.item_name, "stock": item.current_stock, "reorder_level": item.reorder_level},
            )
