frappe.query_reports["Emergency Alert Summary Report"] = {
	"filters": [
		{
			"fieldname": "alert_type",
			"label": __("Alert Type"),
			"fieldtype": "Select",
			"options": "\nHeavy Rain\nFlood\nLandslide\nRoad Closure\nWild Animal Sighting\nFire\nMedical Emergency\nWeather Warning\nRestricted Area\nFestival Crowd\nOther"
		},
		{
			"fieldname": "severity",
			"label": __("Severity"),
			"fieldtype": "Select",
			"options": "\nInformation\nAdvisory\nWarning\nEmergency"
		}
	]
};
