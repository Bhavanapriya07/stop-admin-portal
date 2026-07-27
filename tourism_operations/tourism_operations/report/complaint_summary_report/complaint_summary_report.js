frappe.query_reports["Complaint Summary Report"] = {
	"filters": [
		{
			"fieldname": "complaint_type",
			"label": __("Complaint Type"),
			"fieldtype": "Select",
			"options": "\nCleanliness\nInfrastructure\nParking\nSafety\nCrowd\nStaff Behaviour\nBusiness\nEnvironment\nOther"
		},
		{
			"fieldname": "priority",
			"label": __("Priority"),
			"fieldtype": "Select",
			"options": "\nLow\nMedium\nHigh\nCritical"
		}
	]
};
