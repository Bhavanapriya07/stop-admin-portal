// STOP Theme - Standard Workspace Progressive Enhancements
(function() {
	'use strict';

	// Load Google Fonts for premium typography
	const loadFont = () => {
		if (!document.getElementById('stop-theme-fonts')) {
			const link = document.createElement('link');
			link.id = 'stop-theme-fonts';
			link.rel = 'stylesheet';
			link.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap';
			document.head.appendChild(link);
		}
	};

	// Determine if current workspace is the STOP Command Center
	const is_target_route = () => {
		let route = frappe.get_route();
		if (!route || route.length === 0) return false;
		let r_str = route.join('/').toLowerCase();
		return r_str.indexOf('smart-tourism-operations-platform') !== -1 || r_str.indexOf('smart_tourism_operations_platform') !== -1;
	};

	// Add welcome banner inside native page head container
	const add_welcome_banner = () => {
		if (!is_target_route()) {
			$(".stop-welcome-banner").remove();
			return;
		}

		// Prevent duplicate insertion
		if ($(".stop-welcome-banner").length > 0) return;

		let header = $(".page-head");
		if (header.length > 0) {
			const today = new Date();
			const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
			const dateStr = today.toLocaleDateString('en-US', options);

			const bannerHtml = `
				<div class="stop-welcome-banner">
					<div class="stop-welcome-text">
						<h2>Welcome to the Tourism Operations Command Center</h2>
						<p>Real-time updates, metrics, and administration for regional tourism governance.</p>
					</div>
					<div class="stop-welcome-date">
						📅 ${dateStr}
					</div>
				</div>
			`;
			header.append(bannerHtml);
		}
	};

	const handleRoute = () => {
		add_welcome_banner();
	};

	// Initialize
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
