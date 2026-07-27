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
		{"label": _("Actual Completion"), "fieldname": "actual_completion_date", "fieldtype": "Datetime", "width": 140},
		{"label": _("Completion Notes"), "fieldname": "completion_notes", "fieldtype": "Small Text", "width": 180},
		{"label": _("Completion Time (Hrs)"), "fieldname": "completion_time_hrs", "fieldtype": "Float", "width": 150}
	]
	data = [
		dict(r, completion_time_hrs=round(r.completion_time / 3600.0, 2) if r.completion_time else 0.0)
		for r in frappe.db.get_all("Maintenance Request",
			filters=dict(status="Completed", **(filters or {})),
			fields=["name", "maintenance_title", "category", "reference_type", "reference_name", "priority", "actual_completion_date", "completion_notes", "completion_time"],
			order_by="actual_completion_date desc")
	]
	return columns, data
