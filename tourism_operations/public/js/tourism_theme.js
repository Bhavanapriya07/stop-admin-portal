// STOP Command Center - Main Controller Orchestrator
(function() {
	'use strict';

	const loadFont = () => {
		if (!document.getElementById('stop-theme-fonts')) {
			const link = document.createElement('link');
			link.id = 'stop-theme-fonts';
			link.rel = 'stylesheet';
			link.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap';
			document.head.appendChild(link);
		}
	};

	let kpiCards = null;
	let recentActivity = null;

	const render_custom_dashboard = () => {
		$(".page-head").hide();
		$(".workspace-body").hide();
		
		let wrapper = $("#stop-custom-dashboard");
		if (wrapper.length === 0) {
			wrapper = $("<div id='stop-custom-dashboard' class='stop-dashboard-wrapper'></div>").appendTo(".layout-main-section");
		}
		
		wrapper.empty();

		// 1. Instantiate and Render Header Component
		new STOP.Header(wrapper).render();
		
		// 2. Render Welcome Section
		const welcomeHtml = `
			<div class="stop-welcome-section">
				<div>
					<h1 class="stop-welcome-title">Good Morning, Administrator</h1>
					<div id="stop-time-details" class="stop-welcome-subtitle">Today's Tourism Operations Overview · Last synced 5 min ago</div>
				</div>
				<div class="stop-welcome-actions">
					<button id="btn-stop-refresh" class="btn" style="border:1px solid #cbd5e1; background:#fff; font-weight:600; padding:10px 18px; border-radius:8px;">
						🔄 Refresh
					</button>
					<button id="btn-stop-export" class="btn btn-primary">
						📥 Export Report
					</button>
				</div>
			</div>
		`;
		wrapper.append(welcomeHtml);

		// 3. Instantiate and Render KPI Cards Component
		kpiCards = new STOP.KPICards(wrapper);
		kpiCards.render();

		// 4. Instantiate and Render Quick Actions Component
		new STOP.QuickActions(wrapper).render();
		
		// 5. Instantiate and Render Map Panel Component
		new STOP.MapPanel(wrapper).render();

		// 6. Instantiate and Render Split Section
		let split = $('<div class="stop-split-section"></div>').appendTo(wrapper);
		
		// 7. Instantiate and Render Analytics Panel Component
		new STOP.AnalyticsPanel(split).render();
		
		// 8. Instantiate and Render Recent Activity Component
		recentActivity = new STOP.RecentActivity(split);
		recentActivity.render();

		// Fetch and populate dynamic data
		kpiCards.updateData();
		recentActivity.updateData();

		// Bind events
		$("#btn-stop-refresh").on("click", () => {
			kpiCards.updateData();
			recentActivity.updateData();
		});
	};

	const is_target_route = () => {
		let route = frappe.get_route();
		if (!route || route.length === 0) return false;
		let r_str = route.join('/').toLowerCase();
		return r_str.indexOf('smart-tourism-operations-platform') !== -1 || r_str.indexOf('smart_tourism_operations_platform') !== -1;
	};

	let render_timeout = null;
	const check_and_render = () => {
		if (render_timeout) clearTimeout(render_timeout);
		
		if (is_target_route()) {
			let target = $(".layout-main-section");
			if (target.length > 0) {
				render_custom_dashboard();
			} else {
				render_timeout = setTimeout(check_and_render, 100);
			}
		} else {
			$("#stop-custom-dashboard").remove();
			$(".page-head").show();
			$(".workspace-body").show();
		}
	};

	const handleRoute = () => {
		check_and_render();
	};

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', () => {
			loadFont();
			frappe.router.on('change', handleRoute);
			handleRoute();
		});
	} else {
		loadFont();
		frappe.router.on('change', handleRoute);
		handleRoute();
	}
})();
