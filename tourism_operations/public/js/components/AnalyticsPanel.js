// STOP Command Center - Analytics Panel Component
window.STOP = window.STOP || {};

STOP.AnalyticsPanel = class {
	constructor(container) {
		this.container = $(container);
	}

	render() {
		const html = `
			<div class="stop-chart-card">
				<div class="stop-kpi-section-heading">Operational Summary</div>
				<div class="stop-chart-container">
					<span style="font-size:13px; color:#64748b;">Visualizing active operations chart telemetry</span>
				</div>
			</div>
		`;
		this.container.append(html);
	}
};
