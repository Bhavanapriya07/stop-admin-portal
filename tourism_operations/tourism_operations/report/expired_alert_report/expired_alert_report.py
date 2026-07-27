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
		{"label": _("Start Date"), "fieldname": "start_date", "fieldtype": "Datetime", "width": 140},
		{"label": _("End Date"), "fieldname": "end_date", "fieldtype": "Datetime", "width": 140},
		{"label": _("Expired On"), "fieldname": "expired_on", "fieldtype": "Datetime", "width": 140}
	]
	data = frappe.db.get_all("Emergency Alert",
		filters=dict(status="Expired", **(filters or {})),
		fields=["name", "alert_title", "alert_type", "severity", "start_date", "end_date", "expired_on"],
		order_by="expired_on desc")
	return columns, data
