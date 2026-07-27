# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Date"), "fieldname": "date", "fieldtype": "Date", "width": 120},
		{"label": _("Attraction"), "fieldname": "attraction", "fieldtype": "Link", "options": "Attraction", "width": 140},
		{"label": _("Visitor Count"), "fieldname": "visitor_count", "fieldtype": "Int", "width": 110},
		{"label": _("Domestic Visitors"), "fieldname": "domestic_visitors", "fieldtype": "Int", "width": 130},
		{"label": _("International Visitors"), "fieldname": "international_visitors", "fieldtype": "Int", "width": 140},
		{"label": _("Capacity Utilization (%)"), "fieldname": "capacity_utilization", "fieldtype": "Float", "width": 160},
		{"label": _("Revenue Generated"), "fieldname": "revenue_generated", "fieldtype": "Currency", "width": 140},
		{"label": _("Crowd Level"), "fieldname": "crowd_level", "fieldtype": "Data", "width": 110},
		{"label": _("Special Day"), "fieldname": "special_day", "fieldtype": "Data", "width": 110}
	]
	data = frappe.db.get_all("Visitor Statistics",
		filters=filters,
		fields=["date", "attraction", "visitor_count", "domestic_visitors", "international_visitors", "capacity_utilization", "revenue_generated", "crowd_level", "special_day"],
		order_by="date desc")
	return columns, data
