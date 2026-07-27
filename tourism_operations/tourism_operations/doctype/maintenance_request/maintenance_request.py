# Copyright (c) 2026, Administrator and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import get_datetime, now_datetime

class MaintenanceRequest(Document):
	def validate(self):
		self.validate_operations()

	def before_save(self):
		if self.status == "Completed" and not self.actual_completion_date:
			self.actual_completion_date = now_datetime()
			if self.creation:
				created = get_datetime(self.creation)
				completed = get_datetime(self.actual_completion_date)
				self.completion_time = (completed - created).total_seconds()

	def validate_operations(self):
		# Validate category and priority are mandatory
		if not self.category:
			frappe.throw(_("Category is mandatory."))
		if not self.priority:
			frappe.throw(_("Priority is mandatory."))
			
		# Validate status states
		if self.status == "Assigned" and not self.assigned_staff:
			frappe.throw(_("Assigned Staff is required when status becomes Assigned."))
			
		if self.status == "Completed" and not self.completion_notes:
			frappe.throw(_("Completion Notes are mandatory before completing the request."))
