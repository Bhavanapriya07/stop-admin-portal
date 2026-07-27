// STOP Command Center - KPI Cards Component
window.STOP = window.STOP || {};

STOP.KPICards = class {
	constructor(container) {
		this.container = $(container);
	}

	render() {
		const html = `
			<div class="stop-kpi-grid-primary">
				<div class="stop-kpi-card">
					<div class="stop-kpi-label-primary">Visitors Today</div>
					<div id="val-visitors-today" class="stop-kpi-value-primary stop-kpi-value-blue">0</div>
					<div class="stop-kpi-footer-primary">All registered attractions</div>
				</div>
				<div class="stop-kpi-card">
					<div class="stop-kpi-label-primary">Verified Businesses</div>
					<div id="val-businesses" class="stop-kpi-value-primary stop-kpi-value-green">0</div>
					<div class="stop-kpi-footer-primary">Active operational licenses</div>
				</div>
				<div class="stop-kpi-card">
					<div class="stop-kpi-label-primary">Open Complaints</div>
					<div id="val-complaints" class="stop-kpi-value-primary stop-kpi-value-amber">0</div>
					<div class="stop-kpi-footer-primary">Pending officer resolution</div>
				</div>
			</div>
		`;
		this.container.append(html);
	}

	updateData() {
		frappe.db.get_list('Visitor Statistics', {
			filters: { 'date': frappe.datetime.get_today() },
			fields: ['sum(visitor_count) as total']
		}).then(res => {
			let total = res[0] ? (res[0].total || 0) : 0;
			let el = document.getElementById('val-visitors-today');
			if (el) el.innerText = Number(total).toLocaleString();
		});

		frappe.db.count('Business', { 'registration_status': 'Verified' }).then(count => {
			let el = document.getElementById('val-businesses');
			if (el) el.innerText = count;
		});

		frappe.db.count('Complaint', { 'status': ['not in', ['Resolved', 'Closed']] }).then(count => {
			let el = document.getElementById('val-complaints');
			if (el) el.innerText = count;
		});
	}
};
