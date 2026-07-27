// STOP Command Center - Quick Actions Component
window.STOP = window.STOP || {};

STOP.QuickActions = class {
	constructor(container) {
		this.container = $(container);
	}

	render() {
		const html = `
			<div class="stop-kpi-section-heading">Quick Actions</div>
			<div class="stop-kpi-grid-secondary">
				<a href="/app/attraction/new-attraction-1" class="stop-kpi-card-secondary" style="text-decoration: none; display: block;">
					<div class="stop-icon-wrapper stop-icon-blue">🗺️</div>
					<div style="font-size:16px; font-weight:700; color:#0f172a;">Add Attraction</div>
					<div style="font-size:11px; color:#64748b; margin-top:4px;">Register a tourist place</div>
					<span class="stop-arrow-secondary">↗</span>
				</a>
				<a href="/app/business/new-business-1" class="stop-kpi-card-secondary" style="text-decoration: none; display: block;">
					<div class="stop-icon-wrapper stop-icon-green">💼</div>
					<div style="font-size:16px; font-weight:700; color:#0f172a;">Register Business</div>
					<div style="font-size:11px; color:#64748b; margin-top:4px;">Register licensed entities</div>
					<span class="stop-arrow-secondary">↗</span>
				</a>
				<a href="/app/event/new-event-1" class="stop-kpi-card-secondary" style="text-decoration: none; display: block;">
					<div class="stop-icon-wrapper stop-icon-amber">📅</div>
					<div style="font-size:16px; font-weight:700; color:#0f172a;">Create Event</div>
					<div style="font-size:11px; color:#64748b; margin-top:4px;">Add a new community activity</div>
					<span class="stop-arrow-secondary">↗</span>
				</a>
				<a href="/app/emergency-alert/new-emergency-alert-1" class="stop-kpi-card-secondary" style="text-decoration: none; display: block;">
					<div class="stop-icon-wrapper stop-icon-red">🚨</div>
					<div style="font-size:16px; font-weight:700; color:#0f172a;">Issue Alert</div>
					<div style="font-size:11px; color:#64748b; margin-top:4px;">Broadcast safety warning</div>
					<span class="stop-arrow-secondary">↗</span>
				</a>
			</div>
		`;
		this.container.append(html);
	}
};
