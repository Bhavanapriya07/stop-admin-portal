frappe.listview_settings['Emergency Alert'] = {
	add_fields: ["severity", "status", "alert_type", "reference_name", "start_date", "end_date"],
	get_indicator: function(doc) {
		// Priority severity indicator
		if (doc.severity === "Emergency") {
			return [__("Emergency"), "red", "severity,=,Emergency"];
		} else if (doc.severity === "Warning") {
			return [__("Warning"), "orange", "severity,=,Warning"];
		} else if (doc.severity === "Advisory") {
			return [__("Advisory"), "yellow", "severity,=,Advisory"];
		} else if (doc.severity === "Information") {
			return [__("Information"), "blue", "severity,=,Information"];
		}
	},
	format_row: function(row, doc) {
		if (doc.status === "Published") {
			row.find(".list-row").css("border-left", "4px solid #ef4444");
		} else if (doc.status === "Expired") {
			row.find(".list-row").css("background-color", "rgba(107, 114, 128, 0.05)");
		}
	}
};
