# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Complaint ID"), "fieldname": "name", "fieldtype": "Link", "options": "Complaint", "width": 140},
		{"label": _("Title"), "fieldname": "complaint_title", "fieldtype": "Data", "width": 150},
		{"label": _("Type"), "fieldname": "complaint_type", "fieldtype": "Data", "width": 110},
		{"label": _("Status"), "fieldname": "status", "fieldtype": "Data", "width": 100},
		{"label": _("Priority"), "fieldname": "priority", "fieldtype": "Data", "width": 90},
		{"label": _("Attraction"), "fieldname": "related_attraction", "fieldtype": "Link", "options": "Attraction", "width": 140},
		{"label": _("Business"), "fieldname": "related_business", "fieldtype": "Link", "options": "Business", "width": 140},
		{"label": _("Submission Source"), "fieldname": "submission_source", "fieldtype": "Data", "width": 120},
		{"label": _("Date Created"), "fieldname": "creation", "fieldtype": "Datetime", "width": 140}
	]
	data = frappe.db.get_all("Complaint",
		filters=filters,
		fields=["name", "complaint_title", "complaint_type", "status", "priority", "related_attraction", "related_business", "submission_source", "creation"],
		order_by="creation desc")
	return columns, data
