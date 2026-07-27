# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Complaint ID"), "fieldname": "name", "fieldtype": "Link", "options": "Complaint", "width": 140},
		{"label": _("Title"), "fieldname": "complaint_title", "fieldtype": "Data", "width": 150},
		{"label": _("Type"), "fieldname": "complaint_type", "fieldtype": "Data", "width": 110},
		{"label": _("Priority"), "fieldname": "priority", "fieldtype": "Data", "width": 90},
		{"label": _("Assigned Officer"), "fieldname": "assigned_officer", "fieldtype": "Link", "options": "Staff", "width": 120},
		{"label": _("Date Created"), "fieldname": "creation", "fieldtype": "Datetime", "width": 140}
	]
	data = frappe.db.get_all("Complaint",
		filters=dict(status=["in", ["New", "Assigned", "In Progress"]], **(filters or {})),
		fields=["name", "complaint_title", "complaint_type", "priority", "assigned_officer", "creation"],
		order_by="creation desc")
	return columns, data
