# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Complaint ID"), "fieldname": "name", "fieldtype": "Link", "options": "Complaint", "width": 140},
		{"label": _("Title"), "fieldname": "complaint_title", "fieldtype": "Data", "width": 150},
		{"label": _("Type"), "fieldname": "complaint_type", "fieldtype": "Data", "width": 110},
		{"label": _("Date Created"), "fieldname": "creation", "fieldtype": "Datetime", "width": 140},
		{"label": _("Resolved Date"), "fieldname": "resolved_date", "fieldtype": "Datetime", "width": 140},
		{"label": _("Resolution Time (Hrs)"), "fieldname": "resolution_time_hrs", "fieldtype": "Float", "width": 150}
	]
	data = [
		dict(r, resolution_time_hrs=round(r.resolution_time / 3600.0, 2) if r.resolution_time else 0.0)
		for r in frappe.db.get_all("Complaint",
			filters=dict(status="Resolved", **(filters or {})),
			fields=["name", "complaint_title", "complaint_type", "creation", "resolved_date", "resolution_time"],
			order_by="resolved_date desc")
	]
	return columns, data
