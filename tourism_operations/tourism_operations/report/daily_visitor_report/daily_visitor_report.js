frappe.query_reports["Daily Visitor Report"] = {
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
