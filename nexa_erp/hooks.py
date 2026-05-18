app_name = "nexa_erp"
app_title = "NexaERP"
app_publisher = "NexaERP"
app_description = "Universal Business Management Platform for SMBs"
app_email = "admin@nexaerp.com"
app_license = "MIT"
app_version = "1.0.0"

# Brand theme injected into Frappe Desk
app_include_css = ["/assets/nexa_erp/css/theme.css"]
app_include_js = ["/assets/nexa_erp/js/custom.js"]

# Fixtures to export with the app
fixtures = [
    {"dt": "Workspace", "filters": [["module", "in", ["Nexa HR", "Nexa Inventory", "Nexa Sales", "Nexa Finance", "Nexa Purchase"]]]}
]
