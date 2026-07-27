frappe.query_reports["Completed Maintenance Report"] = {
	"filters": [
		{
			"fieldname": "category",
			"label": __("Category"),
			"fieldtype": "Select",
			"options": "\nRoad\nParking\nPublic Toilet\nSignboard\nBridge\nCleaning\nElectricity\nWater Supply\nWaste Management\nOther"
		},
		{
			"fieldname": "priority",
			"label": __("Priority"),
			"fieldtype": "Select",
			"options": "\nLow\nMedium\nHigh\nCritical"
		}
	]
};
