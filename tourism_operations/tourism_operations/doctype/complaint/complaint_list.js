frappe.listview_settings['Complaint'] = {
	add_fields: ["priority", "status", "complaint_type", "assigned_officer", "related_attraction", "creation"],
	get_indicator: function(doc) {
		if (doc.status === "New") {
			return [__("New"), "blue", "status,=,New"];
		} else if (doc.status === "Assigned") {
			return [__("Assigned"), "orange", "status,=,Assigned"];
		} else if (doc.status === "In Progress") {
			return [__("In Progress"), "yellow", "status,=,In Progress"];
		} else if (doc.status === "Resolved") {
			return [__("Resolved"), "green", "status,=,Resolved"];
		} else if (doc.status === "Closed") {
			return [__("Closed"), "darkgrey", "status,=,Closed"];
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
