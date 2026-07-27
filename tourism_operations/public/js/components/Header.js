// STOP Command Center - Header Component
window.STOP = window.STOP || {};

STOP.Header = class {
	constructor(container) {
		this.container = $(container);
	}

	render() {
		const html = `
			<div class="stop-header">
				<div class="stop-header-left">
					<div class="stop-header-logo-circle">STOP</div>
					<div>
						<div class="stop-header-org">Chakkittapara Panchayat</div>
						<div class="stop-header-platform">Smart Tourism Operations Platform</div>
					</div>
				</div>
				<div class="stop-header-right">
					<div class="stop-notification-bell">
						<span>🔔</span>
						<span class="stop-notification-badge"></span>
					</div>
					<div class="stop-user-profile">
						<div class="stop-user-avatar">AK</div>
						<div>
							<div class="stop-user-name">Admin Kumar</div>
							<div class="stop-user-role">Super Admin</div>
						</div>
					</div>
				</div>
			</div>
		`;
		this.container.append(html);
	}
};
