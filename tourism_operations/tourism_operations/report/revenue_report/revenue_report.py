# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Date"), "fieldname": "date", "fieldtype": "Date", "width": 120},
		{"label": _("Attraction"), "fieldname": "attraction", "fieldtype": "Link", "options": "Attraction", "width": 150},
		{"label": _("Visitor Count"), "fieldname": "visitor_count", "fieldtype": "Int", "width": 120},
		{"label": _("Entry Fee"), "fieldname": "entry_fee", "fieldtype": "Currency", "width": 120},
		{"label": _("Revenue Generated"), "fieldname": "revenue_generated", "fieldtype": "Currency", "width": 150}
	]
	data = frappe.db.get_all("Visitor Statistics",
		filters=filters,
		fields=["date", "attraction", "visitor_count", "entry_fee", "revenue_generated"],
		order_by="date desc")
	return columns, data
