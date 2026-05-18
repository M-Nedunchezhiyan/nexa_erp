import frappe


@frappe.whitelist()
def get_dashboard_stats():
    """Return KPI counts for the main dashboard."""
    return {
        "total_employees": frappe.db.count("Nexa Employee", {"status": "Active"}),
        "total_customers": frappe.db.count("Nexa Customer"),
        "total_suppliers": frappe.db.count("Nexa Supplier"),
        "low_stock_items": frappe.db.count("Nexa Item", [["current_stock", "<=", "reorder_level"]]),
        "pending_orders": frappe.db.count("Nexa Sales Order", {"status": "Confirmed"}),
        "pending_expenses": frappe.db.count("Nexa Expense Entry", {"status": "Pending"}),
    }


@frappe.whitelist()
def get_monthly_sales():
    """Return monthly sales totals for the current year."""
    return frappe.db.sql(
        """
        SELECT
            MONTH(order_date) AS month,
            MONTHNAME(order_date) AS month_name,
            SUM(total_amount) AS total
        FROM `tabNexa Sales Order`
        WHERE YEAR(order_date) = YEAR(NOW())
          AND status != 'Cancelled'
        GROUP BY MONTH(order_date)
        ORDER BY MONTH(order_date)
        """,
        as_dict=True,
    )


@frappe.whitelist()
def get_expense_breakdown():
    """Return approved expenses grouped by category."""
    return frappe.db.get_all(
        "Nexa Expense Entry",
        fields=["category", "sum(amount) as total"],
        filters={"status": "Approved"},
        group_by="category",
        order_by="total desc",
    )


@frappe.whitelist()
def get_recent_orders():
    """Return 10 most recent sales orders."""
    return frappe.db.get_all(
        "Nexa Sales Order",
        fields=["name", "customer", "order_date", "total_amount", "status"],
        order_by="creation desc",
        limit=10,
    )


@frappe.whitelist()
def get_stock_alerts():
    """Return items at or below reorder level."""
    return frappe.db.sql(
        """
        SELECT name, item_name, current_stock, reorder_level
        FROM `tabNexa Item`
        WHERE current_stock <= reorder_level
        ORDER BY current_stock ASC
        LIMIT 10
        """,
        as_dict=True,
    )
