# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
	columns = [
		{"label": _("Month"), "fieldname": "month_str", "fieldtype": "Data", "width": 120},
		{"label": _("Attraction"), "fieldname": "attraction", "fieldtype": "Link", "options": "Attraction", "width": 150},
		{"label": _("Total Visitors"), "fieldname": "total_visitors", "fieldtype": "Int", "width": 130},
		{"label": _("Avg Capacity Utilization (%)"), "fieldname": "avg_utilization", "fieldtype": "Float", "width": 170},
		{"label": _("Total Revenue"), "fieldname": "total_revenue", "fieldtype": "Currency", "width": 140}
	]
	data = frappe.db.sql("""
	SELECT 
		DATE_FORMAT(date, '%Y-%m') as month_str,
		attraction,
		SUM(visitor_count) as total_visitors,
		AVG(capacity_utilization) as avg_utilization,
		SUM(revenue_generated) as total_revenue
	FROM `tabVisitor Statistics`
	GROUP BY month_str, attraction
	ORDER BY month_str DESC, total_visitors DESC
""", as_dict=True)
	return columns, data
