# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Severity"), "fieldname": "severity", "fieldtype": "Data", "width": 140},
		{"label": _("Total Alerts"), "fieldname": "total_count", "fieldtype": "Int", "width": 120},
		{"label": _("Active Alerts"), "fieldname": "active_count", "fieldtype": "Int", "width": 120},
		{"label": _("Expired Alerts"), "fieldname": "expired_count", "fieldtype": "Int", "width": 120}
	]
	data = [
		{
			"severity": sev,
			"total_count": frappe.db.count("Emergency Alert", {"severity": sev}),
			"active_count": frappe.db.count("Emergency Alert", {"severity": sev, "status": "Published"}),
			"expired_count": frappe.db.count("Emergency Alert", {"severity": sev, "status": "Expired"})
		}
		for sev in ["Information", "Advisory", "Warning", "Emergency"]
	]
	return columns, data
