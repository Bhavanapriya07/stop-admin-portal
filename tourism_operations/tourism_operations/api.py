# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.utils import now_datetime

@frappe.whitelist(allow_guest=True)
def post_complaint(title, complaint_type, description, guest_name=None, phone_number=None, email=None, submission_source="Tourist Portal", attraction=None, business=None, latitude=None, longitude=None):
	"""
	REST endpoint to submit tourist complaints
	"""
	if frappe.request.method != "POST":
		frappe.throw(_("Only POST requests are allowed."), frappe.PermissionError)
		
	doc = frappe.get_doc({
		"doctype": "Complaint",
		"complaint_title": title,
		"complaint_type": complaint_type,
		"description": description,
		"guest_name": guest_name,
		"phone_number": phone_number,
		"email": email,
		"submission_source": submission_source,
		"related_attraction": attraction,
		"related_business": business,
		"latitude": float(latitude) if latitude else None,
		"longitude": float(longitude) if longitude else None
	})
	doc.insert(ignore_permissions=True)
	return {
		"status": "success",
		"message": _("Complaint successfully created"),
		"complaint_id": doc.name
	}

@frappe.whitelist(allow_guest=True)
def get_complaint_status(complaint_id):
	"""
	REST endpoint to fetch the status of a complaint
	"""
	if not frappe.db.exists("Complaint", complaint_id):
		frappe.throw(_("Complaint {0} not found").format(complaint_id), frappe.DoesNotExistError)
		
	doc = frappe.get_doc("Complaint", complaint_id)
	return {
		"id": doc.name,
		"title": doc.complaint_title,
		"status": doc.status,
		"priority": doc.priority,
		"resolved_date": doc.resolved_date,
		"resolution_notes": doc.resolution_notes
	}

@frappe.whitelist(allow_guest=True)
def get_complaint_statistics():
	"""
	REST endpoint to return complaint totals grouped by state
	"""
	stats = frappe.db.get_all("Complaint", fields=["status", "count(name) as count"], group_by="status")
	priority = frappe.db.get_all("Complaint", fields=["priority", "count(name) as count"], group_by="priority")
	return {
		"status_breakdown": {s["status"]: s["count"] for s in stats},
		"priority_breakdown": {p["priority"]: p["count"] for p in priority}
	}

@frappe.whitelist(allow_guest=True)
def get_maintenance_status_by_attraction(attraction_id):
	"""
	REST endpoint to return active maintenance requests for a specific attraction
	"""
	reqs = frappe.db.get_all("Maintenance Request",
		filters={
			"reference_type": "Attraction",
			"reference_name": attraction_id,
			"status": ["!=", "Completed"]
		},
		fields=["name", "maintenance_title", "category", "priority", "status", "estimated_completion_date"])
	return reqs

@frappe.whitelist(allow_guest=True)
def get_active_alerts():
	"""
	REST endpoint to return all Published alerts with valid active time windows
	"""
	now = now_datetime()
	alerts = frappe.db.get_all("Emergency Alert",
		filters={
			"status": "Published",
			"start_date": ["<=", now],
			"end_date": [">=", now]
		},
		fields=["name", "alert_title", "alert_type", "severity", "description", "public_safety_instructions", "latitude", "longitude", "reference_type", "reference_name"])
	return alerts

@frappe.whitelist(allow_guest=True)
def get_alert_details(alert_id):
	"""
	REST endpoint to return details of a specific alert
	"""
	if not frappe.db.exists("Emergency Alert", alert_id):
		frappe.throw(_("Alert {0} not found").format(alert_id), frappe.DoesNotExistError)
	return frappe.get_doc("Emergency Alert", alert_id)

@frappe.whitelist(allow_guest=True)
def get_alerts_by_attraction(attraction_id):
	"""
	REST endpoint to return active alerts for a specific attraction
	"""
	now = now_datetime()
	alerts = frappe.db.get_all("Emergency Alert",
		filters={
			"status": "Published",
			"reference_type": "Attraction",
			"reference_name": attraction_id,
			"start_date": ["<=", now],
			"end_date": [">=", now]
		},
		fields=["name", "alert_title", "alert_type", "severity", "description", "public_safety_instructions"])
	return alerts

@frappe.whitelist(allow_guest=True)
def get_alerts_by_business(business_id):
	"""
	REST endpoint to return active alerts for a specific business
	"""
	now = now_datetime()
	alerts = frappe.db.get_all("Emergency Alert",
		filters={
			"status": "Published",
			"reference_type": "Business",
			"reference_name": business_id,
			"start_date": ["<=", now],
			"end_date": [">=", now]
		},
		fields=["name", "alert_title", "alert_type", "severity", "description", "public_safety_instructions"])
	return alerts


@frappe.whitelist(allow_guest=True)
def get_today_visitor_summary(attraction_id):
	"""
	REST API returning today's daily aggregated visitor summaries.
	
	WARNING / DOCUMENTATION:
	- The Visitor Statistics module stores DAILY aggregated records.
	- It does NOT represent real-time occupancy.
	- Real-time crowd monitoring may be implemented later using:
	  * IoT Counters
	  * QR Check-ins
	  * Ticketing Integration
	- This module remains fully compatible with future live crowd systems.
	- Visitor Statistics -> Dashboard -> Reports -> Tourist Portal
	  The Tourist Portal consumes aggregated daily visitor information rather than live occupancy.
	"""
	from frappe.utils import today
	res = frappe.db.get_all("Visitor Statistics",
		filters={"attraction": attraction_id, "date": today()},
		fields=["attraction", "visitor_count", "capacity_utilization", "crowd_level"],
		limit=1)
	if res:
		return {
			"attraction": res[0].attraction,
			"today_visitor_count": res[0].visitor_count,
			"capacity_utilization": res[0].capacity_utilization,
			"crowd_level": res[0].crowd_level
		}
	return {
		"attraction": attraction_id,
		"today_visitor_count": 0,
		"capacity_utilization": 0.0,
		"crowd_level": "Low"
	}

@frappe.whitelist()
def get_most_visited_attraction_today():
	"""
	Returns the highest daily visitor count logged today across all attractions.
	"""
	from frappe.utils import today
	res = frappe.db.get_all("Visitor Statistics",
		filters={"date": today()},
		fields=["visitor_count"],
		order_by="visitor_count desc",
		limit=1)
	if res:
		return res[0].visitor_count
	return 0

@frappe.whitelist()
def get_visitors_today():
	"""
	Returns the sum of all visitor counts logged for today.
	"""
	from frappe.utils import today
	res = frappe.db.get_all("Visitor Statistics",
		filters={"date": today()},
		fields=["sum(visitor_count) as total"])
	if res and res[0].total:
		return res[0].total
	return 0

@frappe.whitelist()
def get_visitors_this_week():
	"""
	Returns the sum of all visitor counts logged for the current week.
	"""
	from frappe.utils import today, getdate
	import datetime
	today_val = getdate(today())
	start_of_week = today_val - datetime.timedelta(days=today_val.weekday())
	res = frappe.db.get_all("Visitor Statistics",
		filters={"date": [">=", start_of_week]},
		fields=["sum(visitor_count) as total"])
	if res and res[0].total:
		return res[0].total
	return 0

@frappe.whitelist()
def get_visitors_this_month():
	"""
	Returns the sum of all visitor counts logged for the current month.
	"""
	from frappe.utils import today, getdate
	today_val = getdate(today())
	start_of_month = f"{today_val.year}-{today_val.month:02d}-01"
	res = frappe.db.get_all("Visitor Statistics",
		filters={"date": [">=", start_of_month]},
		fields=["sum(visitor_count) as total"])
	if res and res[0].total:
		return res[0].total
	return 0

@frappe.whitelist()
def get_revenue_today():
	"""
	Returns the sum of all generated revenue logged for today.
	"""
	from frappe.utils import today
	res = frappe.db.get_all("Visitor Statistics",
		filters={"date": today()},
		fields=["sum(revenue_generated) as total"])
	if res and res[0].total:
		return res[0].total
	return 0


@frappe.whitelist()
def get_complaints_pending_over_3_days():
	"""
	Returns the count of open complaints created more than 3 days ago.
	"""
	from frappe.utils import today, add_days
	three_days_ago = add_days(today(), -3)
	count = frappe.db.count("Complaint", {
		"status": ["not in", ["Resolved", "Closed"]],
		"creation": ["<", three_days_ago]
	})
	return count
