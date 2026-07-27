frappe.listview_settings['Visitor Statistics'] = {
	add_fields: ["crowd_level", "date", "visitor_count", "capacity_utilization", "revenue_generated"],
	get_indicator: function(doc) {
		if (doc.crowd_level === "Low") {
			return [__("Low"), "green", "crowd_level,=,Low"];
		} else if (doc.crowd_level === "Moderate") {
			return [__("Moderate"), "yellow", "crowd_level,=,Moderate"];
		} else if (doc.crowd_level === "High") {
			return [__("High"), "orange", "crowd_level,=,High"];
		} else if (doc.crowd_level === "Critical") {
			return [__("Critical"), "red", "crowd_level,=,Critical"];
		}
	}
};
