frappe.query_reports["Peak Hour Analysis"] = {
	"filters": [
		{
			"fieldname": "attraction",
			"label": __("Attraction"),
			"fieldtype": "Link",
			"options": "Attraction"
		},
		{
			"fieldname": "date",
			"label": __("Date"),
			"fieldtype": "Date"
		}
	]
};
