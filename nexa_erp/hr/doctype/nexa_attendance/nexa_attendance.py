import frappe
from frappe.model.document import Document
from frappe.utils import time_diff_in_hours


class NexaAttendance(Document):
    def validate(self):
        if self.in_time and self.out_time:
            hours = time_diff_in_hours(self.out_time, self.in_time)
            if hours < 0:
                frappe.throw("Out Time cannot be before In Time.")
            self.working_hours = round(hours, 2)

        # Prevent duplicate attendance for same employee + date
        existing = frappe.db.get_value(
            "Nexa Attendance",
            {"employee": self.employee, "date": self.date, "name": ["!=", self.name]},
            "name"
        )
        if existing:
            frappe.throw(f"Attendance already marked for {self.employee} on {self.date} (ref: {existing}).")
