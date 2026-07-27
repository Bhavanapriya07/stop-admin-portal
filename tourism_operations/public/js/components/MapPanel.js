// STOP Command Center - Map Panel Component
window.STOP = window.STOP || {};

STOP.MapPanel = class {
	constructor(container) {
		this.container = $(container);
	}

	render() {
		const html = `
			<div class="stop-map-card" style="background:#ffffff; padding:24px; border-radius:12px; border:1px solid #e2e8f0; margin-bottom:24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);">
				<div class="stop-kpi-section-heading">Geographic Operations Map</div>
				<div class="stop-map-container" style="height:350px; background:#f1f5f9; border-radius:8px; display:flex; justify-content:center; align-items:center; border:1px dashed #cbd5e1;">
					<div style="text-align:center;">
						<span style="font-size:36px;">🗺️</span>
						<div style="font-size:14px; font-weight:600; color:#475569; margin-top:8px;">Operational Map Telemetry</div>
						<div style="font-size:12px; color:#64748b; margin-top:4px;">Chakkittapara Panchayat Ward Boundaries and Attraction Locations</div>
					</div>
				</div>
			</div>
		`;
		this.container.append(html);
	}
};
