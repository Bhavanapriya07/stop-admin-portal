// STOP Command Center - Recent Activity Component
window.STOP = window.STOP || {};

STOP.RecentActivity = class {
	constructor(container) {
		this.container = $(container);
	}

	render() {
		const html = `
			<div class="stop-activity-card">
				<div class="stop-kpi-section-heading">Recent Activity Logs</div>
				<div id="stop-activity-list" class="stop-activity-list">
					Loading activity logs...
				</div>
			</div>
		`;
		this.container.append(html);
	}

	updateData() {
		frappe.db.get_list('Complaint', {
			fields: ['name', 'complaint_title', 'creation', 'status'],
			order_by: 'creation desc',
			limit: 4
		}).then(res => {
			let container = document.getElementById('stop-activity-list');
			if (!container) return;
			container.innerHTML = '';
			if (res.length === 0) {
				container.innerHTML = '<div style="font-size:13px; color:#64748b;">No recent activities logged</div>';
				return;
			}
			res.forEach(item => {
				let time_str = comment_when(item.creation);
				let status_color = item.status === 'Resolved' ? '#10b981' : '#f59e0b';
				container.innerHTML += `
					<div class="stop-activity-item">
						<div>
							<div class="stop-activity-title">${item.complaint_title}</div>
							<div class="stop-activity-time">${time_str}</div>
						</div>
						<span class="stop-activity-badge" style="color:${status_color};">${item.status}</span>
					</div>
				`;
			});
		});
	}
};
