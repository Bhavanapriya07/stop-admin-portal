# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Attraction"), "fieldname": "attraction", "fieldtype": "Link", "options": "Attraction", "width": 150},
		{"label": _("Date"), "fieldname": "date", "fieldtype": "Date", "width": 120},
		{"label": _("Peak Hour"), "fieldname": "peak_hour", "fieldtype": "Data", "width": 120},
		{"label": _("Visitor Count"), "fieldname": "visitor_count", "fieldtype": "Int", "width": 120},
		{"label": _("Crowd Level"), "fieldname": "crowd_level", "fieldtype": "Data", "width": 120}
	]
	data = frappe.db.get_all("Visitor Statistics",
		filters=filters,
		fields=["attraction", "date", "peak_hour", "visitor_count", "crowd_level"],
		order_by="date desc")
	return columns, data
