# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import get_datetime, today

class VisitorStatistics(Document):
	def validate(self):
		self.validate_visitor_counts()
		self.validate_duplicate_record()
		self.fetch_attraction_details()
		self.calculate_metrics()
		self.validate_staff_editing()

	def validate_visitor_counts(self):
		if self.visitor_count is not None and self.visitor_count < 0:
			frappe.throw(_("Visitor Count cannot be negative."))
			
		domestic = self.domestic_visitors or 0
		intl = self.international_visitors or 0
		if domestic + intl > (self.visitor_count or 0):
			frappe.throw(_("Domestic + International visitors count should not exceed Visitor Count."))

	def validate_duplicate_record(self):
		duplicate = frappe.db.exists("Visitor Statistics", {
			"attraction": self.attraction,
			"date": self.date,
			"name": ["!=", self.name]
		})
		if duplicate:
			frappe.throw(_("A Visitor Statistics record already exists for Attraction {0} on {1}.").format(self.attraction, self.date))

	def fetch_attraction_details(self):
		if self.attraction:
			att = frappe.get_doc("Attraction", self.attraction)
			self.maximum_capacity = att.maximum_capacity or 0
			self.entry_fee = att.entry_fee or 0.0

	def calculate_metrics(self):
		# Capacity utilization calculation
		if self.maximum_capacity:
			self.capacity_utilization = (float(self.visitor_count) / float(self.maximum_capacity)) * 100.0
		else:
			self.capacity_utilization = 0.0
			
		# Revenue calculation
		self.revenue_generated = float(self.visitor_count or 0) * float(self.entry_fee or 0.0)
		
		# Crowd level determination
		if self.capacity_utilization <= 30.0:
			self.crowd_level = "Low"
		elif self.capacity_utilization <= 60.0:
			self.crowd_level = "Moderate"
		elif self.capacity_utilization <= 85.0:
			self.crowd_level = "High"
		else:
			self.crowd_level = "Critical"

	def validate_staff_editing(self):
		if not self.is_new():
			# Fetch original document before save
			original = self.get_doc_before_save()
			if original and str(original.date) != str(today()):
				roles = frappe.get_roles()
				if "Staff" in roles and not any(r in roles for r in ["Tourism Officer", "System Manager"]):
					frappe.throw(_("Staff members can only edit Visitor Statistics for the current day."))
