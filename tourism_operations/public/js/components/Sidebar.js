// STOP Command Center - Sidebar Component
window.STOP = window.STOP || {};

STOP.Sidebar = class {
	constructor(container) {
		this.container = $(container);
	}

	render() {
		const html = `
			<div class="stop-sidebar">
				<div class="stop-sidebar-brand">
					<div class="stop-sidebar-logo">STOP</div>
					<div class="stop-sidebar-brand-text">
						<div class="stop-brand-title">STOP</div>
						<div class="stop-brand-sub">Operations Command</div>
					</div>
				</div>
				<div class="stop-sidebar-section-heading">Main Menu</div>
				<div class="stop-sidebar-nav">
					<a href="/app/smart-tourism-operations-platform" class="stop-sidebar-item active">
						<span class="stop-sidebar-item-icon">📊</span>
						<span class="stop-sidebar-item-label">Dashboard</span>
					</a>
					<a href="/app/attraction" class="stop-sidebar-item">
						<span class="stop-sidebar-item-icon">🗺️</span>
						<span class="stop-sidebar-item-label">Attractions</span>
					</a>
					<a href="/app/business" class="stop-sidebar-item">
						<span class="stop-sidebar-item-icon">💼</span>
						<span class="stop-sidebar-item-label">Businesses</span>
					</a>
					<a href="/app/event" class="stop-sidebar-item">
						<span class="stop-sidebar-item-icon">📅</span>
						<span class="stop-sidebar-item-label">Events</span>
					</a>
					<a href="/app/visitor-statistics" class="stop-sidebar-item">
						<span class="stop-sidebar-item-icon">👥</span>
						<span class="stop-sidebar-item-label">Visitor Statistics</span>
					</a>
					<a href="/app/complaint" class="stop-sidebar-item">
						<span class="stop-sidebar-item-icon">🚨</span>
						<span class="stop-sidebar-item-label">Complaints</span>
					</a>
					<a href="/app/maintenance-request" class="stop-sidebar-item">
						<span class="stop-sidebar-item-icon">🔧</span>
						<span class="stop-sidebar-item-label">Maintenance</span>
					</a>
					<a href="/app/emergency-alert" class="stop-sidebar-item">
						<span class="stop-sidebar-item-icon">⚠️</span>
						<span class="stop-sidebar-item-label">Emergency Alerts</span>
					</a>
				</div>
			</div>
		`;
		this.container.append(html);
	}
};
