# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Alert ID"), "fieldname": "name", "fieldtype": "Link", "options": "Emergency Alert", "width": 140},
		{"label": _("Title"), "fieldname": "alert_title", "fieldtype": "Data", "width": 150},
		{"label": _("Type"), "fieldname": "alert_type", "fieldtype": "Data", "width": 110},
		{"label": _("Severity"), "fieldname": "severity", "fieldtype": "Data", "width": 90},
		{"label": _("Status"), "fieldname": "status", "fieldtype": "Data", "width": 100},
		{"label": _("Visibility"), "fieldname": "visibility", "fieldtype": "Data", "width": 100},
		{"label": _("Reference Name"), "fieldname": "reference_name", "fieldtype": "Dynamic Link", "options": "reference_type", "width": 130},
		{"label": _("Start Date"), "fieldname": "start_date", "fieldtype": "Datetime", "width": 140},
		{"label": _("End Date"), "fieldname": "end_date", "fieldtype": "Datetime", "width": 140}
	]
	data = frappe.db.get_all("Emergency Alert",
		filters=filters,
		fields=["name", "alert_title", "alert_type", "severity", "status", "visibility", "reference_type", "reference_name", "start_date", "end_date"],
		order_by="start_date desc")
	return columns, data
