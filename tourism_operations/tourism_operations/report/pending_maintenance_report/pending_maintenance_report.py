# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Maintenance ID"), "fieldname": "name", "fieldtype": "Link", "options": "Maintenance Request", "width": 140},
		{"label": _("Title"), "fieldname": "maintenance_title", "fieldtype": "Data", "width": 150},
		{"label": _("Category"), "fieldname": "category", "fieldtype": "Data", "width": 110},
		{"label": _("Reference Name"), "fieldname": "reference_name", "fieldtype": "Dynamic Link", "options": "reference_type", "width": 130},
		{"label": _("Priority"), "fieldname": "priority", "fieldtype": "Data", "width": 90},
		{"label": _("Status"), "fieldname": "status", "fieldtype": "Data", "width": 100},
		{"label": _("Assigned Staff"), "fieldname": "assigned_staff", "fieldtype": "Link", "options": "Staff", "width": 120},
		{"label": _("Est. Completion Date"), "fieldname": "estimated_completion_date", "fieldtype": "Date", "width": 140}
	]
	data = frappe.db.get_all("Maintenance Request",
		filters=dict(status=["in", ["Reported", "Approved", "Assigned", "In Progress"]], **(filters or {})),
		fields=["name", "maintenance_title", "category", "reference_type", "reference_name", "priority", "status", "assigned_staff", "estimated_completion_date"],
		order_by="estimated_completion_date asc")
	return columns, data
