# Custom login controller for STOP Admin Portal
import frappe
from frappe.www.login import get_context as core_get_context

no_cache = True

def get_context(context):
	# Invoke core's get_context to load LDAP, Social Logins, CSRF tokens, etc.
	context = core_get_context(context)
	
	# If the user is already logged in, redirect directly to the STOP dashboard
	if frappe.session.user != "Guest":
		frappe.local.flags.redirect_location = "/app/stop-dashboard"
		raise frappe.Redirect
		
	return context
