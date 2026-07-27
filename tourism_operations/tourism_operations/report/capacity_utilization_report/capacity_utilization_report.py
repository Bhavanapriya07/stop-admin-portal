# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Date"), "fieldname": "date", "fieldtype": "Date", "width": 120},
		{"label": _("Attraction"), "fieldname": "attraction", "fieldtype": "Link", "options": "Attraction", "width": 150},
		{"label": _("Maximum Capacity"), "fieldname": "maximum_capacity", "fieldtype": "Int", "width": 140},
		{"label": _("Visitor Count"), "fieldname": "visitor_count", "fieldtype": "Int", "width": 120},
		{"label": _("Capacity Utilization (%)"), "fieldname": "capacity_utilization", "fieldtype": "Float", "width": 170},
		{"label": _("Crowd Level"), "fieldname": "crowd_level", "fieldtype": "Data", "width": 120}
	]
	data = frappe.db.get_all("Visitor Statistics",
		filters=filters,
		fields=["date", "attraction", "maximum_capacity", "visitor_count", "capacity_utilization", "crowd_level"],
		order_by="date desc")
	return columns, data
