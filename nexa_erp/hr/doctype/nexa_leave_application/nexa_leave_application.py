import frappe
from frappe.model.document import Document
from frappe.utils import date_diff


class NexaLeaveApplication(Document):
    def validate(self):
        if self.from_date and self.to_date:
            days = date_diff(self.to_date, self.from_date) + 1
            if days <= 0:
                frappe.throw("To Date must be on or after From Date.")
            self.total_days = days
