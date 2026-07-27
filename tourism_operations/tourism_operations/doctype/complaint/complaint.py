# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import get_datetime, now_datetime

class Complaint(Document):
	def validate(self):
		self.validate_operations()

	def before_save(self):
		if self.status == "Resolved" and not self.resolved_date:
			self.resolved_date = now_datetime()
			if self.creation:
				created = get_datetime(self.creation)
				resolved = get_datetime(self.resolved_date)
				self.resolution_time = (resolved - created).total_seconds()

	def validate_operations(self):
		# Validate mandatory field constraints based on workflow states
		if self.status == "Assigned" and not self.assigned_officer:
			frappe.throw(_("Assigned Officer is mandatory when Status is Assigned."))
			
		if self.status == "Resolved" and not self.resolution_notes:
			frappe.throw(_("Resolution Notes are mandatory when Status is Resolved."))
