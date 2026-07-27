frappe.listview_settings['Maintenance Request'] = {
	add_fields: ["priority", "status", "category", "assigned_staff", "reference_name", "creation"],
	get_indicator: function(doc) {
		if (doc.status === "Reported") {
			return [__("Reported"), "blue", "status,=,Reported"];
		} else if (doc.status === "Approved") {
			return [__("Approved"), "cyan", "status,=,Approved"];
		} else if (doc.status === "Assigned") {
			return [__("Assigned"), "orange", "status,=,Assigned"];
		} else if (doc.status === "In Progress") {
			return [__("In Progress"), "yellow", "status,=,In Progress"];
		} else if (doc.status === "Completed") {
			return [__("Completed"), "green", "status,=,Completed"];
		}
	},
	format_row: function(row, doc) {
		if (doc.priority === "Critical") {
			row.find(".list-row").css("background-color", "rgba(239, 68, 68, 0.08)");
		} else if (doc.priority === "High") {
			row.find(".list-row").css("background-color", "rgba(245, 158, 11, 0.08)");
		}
	}
};
