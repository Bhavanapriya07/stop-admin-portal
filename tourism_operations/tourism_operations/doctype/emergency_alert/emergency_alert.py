# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import get_datetime, now_datetime

class EmergencyAlert(Document):
	def validate(self):
		self.validate_timeline()
		self.validate_safety_instructions()
		self.check_auto_expiration()

	def before_save(self):
		# Auto populate timestamps on state transition
		if self.status == "Published" and not self.published_on:
			self.published_on = now_datetime()
		if self.status == "Expired" and not self.expired_on:
			self.expired_on = now_datetime()

	def validate_timeline(self):
		if self.start_date and self.end_date:
			if get_datetime(self.start_date) >= get_datetime(self.end_date):
				frappe.throw(_("Start Date & Time must be before End Date & Time."))

	def validate_safety_instructions(self):
		if self.visibility == "Public" and not self.public_safety_instructions:
			frappe.throw(_("Public Safety Instructions are mandatory when Visibility is Public."))

	def check_auto_expiration(self):
		# Auto-expire alert if current time has passed end date
		if self.status == "Published" and self.end_date:
			if get_datetime(self.end_date) < now_datetime():
				self.status = "Expired"
				self.expired_on = self.end_date
