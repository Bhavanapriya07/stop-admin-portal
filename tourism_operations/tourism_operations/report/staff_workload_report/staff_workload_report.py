# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Staff ID"), "fieldname": "name", "fieldtype": "Link", "options": "Staff", "width": 140},
		{"label": _("Full Name"), "fieldname": "full_name", "fieldtype": "Data", "width": 150},
		{"label": _("Active Tasks"), "fieldname": "active_tasks", "fieldtype": "Int", "width": 120},
		{"label": _("Completed Tasks"), "fieldname": "completed_tasks", "fieldtype": "Int", "width": 120}
	]
	data = [
		{
			"name": s.name,
			"full_name": s.full_name or f"{s.first_name} {s.last_name or ''}".strip(),
			"active_tasks": frappe.db.count("Maintenance Request", {"assigned_staff": s.name, "status": ["!=", "Completed"]}),
			"completed_tasks": frappe.db.count("Maintenance Request", {"assigned_staff": s.name, "status": "Completed"})
		}
		for s in frappe.db.get_all("Staff", fields=["name", "first_name", "last_name", "full_name"])
	]
	return columns, data
