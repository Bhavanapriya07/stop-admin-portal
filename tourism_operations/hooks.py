app_name = "tourism_operations"
app_title = "Tourism Operations"
app_publisher = "Administrator"
app_description = "Smart Tourism Operations Platform"
app_email = "admin@example.com"
app_license = "mit"

app_include_css = "/assets/tourism_operations/css/tourism_theme.css"
app_include_js = [
	"/assets/tourism_operations/js/components/Sidebar.js",
	"/assets/tourism_operations/js/components/Header.js",
	"/assets/tourism_operations/js/components/KPICards.js",
	"/assets/tourism_operations/js/components/QuickActions.js",
	"/assets/tourism_operations/js/components/AnalyticsPanel.js",
	"/assets/tourism_operations/js/components/RecentActivity.js",
	"/assets/tourism_operations/js/components/MapPanel.js",
	"/assets/tourism_operations/js/tourism_theme.js"
]

fixtures = [
	{
		"dt": "Workflow",
		"filters": [["module", "=", "Tourism Operations"]]
	}
]

# Document Events
# ------------------
# hooks = {
#     "doc_events": {
#         "*": {
#             "on_update": "method",
#             "on_cancel": "method",
#             "on_trash": "method"
#         }
#     }
# }
