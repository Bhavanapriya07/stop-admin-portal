/* ============================================================
   STOP — Smart Tourism Operations Platform
   Reusable Dashboard UI Components Library (dashboard_components.js)
   ============================================================ */

// Scoped to window context
window.STOPComponents = {};

// ============================================================
// 1. BASE COMPONENT CLASS
// ============================================================
class BaseComponent {
  constructor(containerSelector, options = {}) {
    this.container = $(containerSelector);
    this.options = options;
    this.state = {
      isLoading: false,
      isError: false,
      isEmpty: false,
      data: null
    };
  }

  initialize() {
    this.renderSkeleton();
  }

  renderSkeleton() {
    // Boilerplate loading frame
  }

  render(data) {
    this.state.data = data;
    this.state.isLoading = false;
    this.state.isError = false;
    this.state.isEmpty = (data === null || data === undefined || data === "") || (Array.isArray(data) && data.length === 0);
    
    if (this.state.isEmpty) {
      this.renderEmpty();
    } else {
      this.renderContent(data);
    }
  }

  refresh() {
    this.loading();
    if (typeof this.options.fetchSource === 'function') {
      this.options.fetchSource()
        .then(data => this.render(data))
        .catch(err => this.error(err));
    }
  }

  loading() {
    this.state.isLoading = true;
    this.renderLoading();
  }

  empty() {
    this.state.isEmpty = true;
    this.renderEmpty();
  }

  error(err) {
    console.error("Component Error:", err);
    this.state.isError = true;
    this.renderError(err);
  }

  renderLoading() {
    this.container.html('<div style="text-align:center; padding: 20px; color: var(--text-faint);">Loading...</div>');
  }

  renderEmpty() {
    this.container.html('<div style="text-align:center; padding: 20px; color: var(--text-faint);">Data unavailable</div>');
  }

  renderError(err) {
    this.container.html(`<div style="text-align:center; padding: 20px; color: var(--danger);">Error loading data</div>`);
  }
}

// ============================================================
// 2. KPI CARD COMPONENT
// ============================================================
class KPICard extends BaseComponent {
  renderSkeleton() {
    const label = this.options.label || 'Indicator';
    const subtext = this.options.subtext || 'Operational Connected';
    const html = `
      <div class="kpi-card" id="kpi-card-${this.options.id}">
        <div class="kpi-label">${label.toUpperCase()}</div>
        <div class="kpi-value">--</div>
        <div class="kpi-waiting-text">${subtext}</div>
      </div>
    `;
    this.container.append(html);
    this.cardEl = this.container.find(`#kpi-card-${this.options.id}`);
  }

  renderLoading() {
    // Subtext preserved
  }

  renderContent(data) {
    if (!this.cardEl) return;
    const value = (data !== null && data !== undefined) ? data : '--';
    this.cardEl.find('.kpi-value').text(value);
  }

  renderEmpty() {
    if (!this.cardEl) return;
    this.cardEl.find('.kpi-value').text('--');
  }

  renderError(err) {
    if (!this.cardEl) return;
    this.cardEl.find('.kpi-value').text('ERR');
  }
}
window.STOPComponents.KPICard = KPICard;

// ============================================================
// 3. CHART WIDGET COMPONENT
// ============================================================
class ChartWidget extends BaseComponent {
  renderSkeleton() {
    const html = `
      <div class="card">
        <div class="card-head">
          <div>
            <h3>${this.options.title}</h3>
            <p class="card-sub">${this.options.subtitle}</p>
          </div>
        </div>
        <div class="chart-wrap short">
          <div class="backend-overlay">
            <svg class="backend-overlay-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            <div class="backend-overlay-title">Waiting for backend integration</div>
            <div class="backend-overlay-subtitle">Connecting chart feeds...</div>
          </div>
          <canvas id="canvas-${this.options.id}"></canvas>
        </div>
      </div>
    `;
    this.container.append(html);
    this.cardEl = this.container.find(`#canvas-${this.options.id}`).parent();
    this.canvasId = `canvas-${this.options.id}`;
  }

  renderLoading() {
    if (!this.cardEl) return;
    this.cardEl.find('.backend-overlay-title').text('Loading chart...');
    this.cardEl.find('.backend-overlay-subtitle').text('Fetching data series...');
  }

  render(data) {
    this.state.data = data;
    this.state.isLoading = false;
    this.state.isError = false;
    
    const hasDatasets = data && data.datasets && data.datasets.length > 0;
    const hasValues = hasDatasets && data.datasets.some(d => d.data && d.data.length > 0);
    this.state.isEmpty = !hasValues;
    
    if (this.state.isEmpty) {
      this.renderEmpty();
    } else {
      this.renderContent(data);
    }
  }

  renderContent(data) {
    if (!this.cardEl) return;
    this.cardEl.find('.backend-overlay').fadeOut(300);
    
    const ctx = document.getElementById(this.canvasId);
    if (!ctx) return;
    
    const existingChart = Chart.getChart(this.canvasId);
    if (existingChart) {
      existingChart.destroy();
    }
    
    new Chart(ctx, {
      type: this.options.chartType || 'line',
      data: {
        labels: data.labels || [],
        datasets: data.datasets || []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: this.options.chartType === 'doughnut' }
        }
      }
    });
  }

  renderEmpty() {
    if (!this.cardEl) return;
    this.cardEl.find('.backend-overlay').show();
    this.cardEl.find('.backend-overlay-title').text('No data available');
    this.cardEl.find('.backend-overlay-subtitle').text(
      this.options.id === 'daily' ? 'No visitor statistics available yet.' : 'No capacity data available yet.'
    );
  }

  renderError(err) {
    if (!this.cardEl) return;
    this.cardEl.find('.backend-overlay').show();
    this.cardEl.find('.backend-overlay-title').text('Connection Error');
    this.cardEl.find('.backend-overlay-subtitle').text('Data series temporarily unavailable');
  }
}
window.STOPComponents.ChartWidget = ChartWidget;

// ============================================================
// 4. MAP WIDGET COMPONENT
// ============================================================
class MapWidget extends BaseComponent {
  initialize() {
    // Map is already loaded statically, but we can bind layer click handlers
    this.layerState = {
      attractions: true,
      businesses: true,
      alerts: true
    };
    
    // Setup toggle buttons callbacks
    $('#map-layer-attractions').on('click', () => this.toggleLayer('attractions'));
    $('#map-layer-businesses').on('click', () => this.toggleLayer('businesses'));
    $('#map-layer-alerts').on('click', () => this.toggleLayer('alerts'));
  }

  toggleLayer(layer) {
    const chipBtn = $(`#map-layer-${layer}`);
    if (!chipBtn || !window.STOPMap) return;
    
    const isActive = chipBtn.hasClass('on');
    if (isActive) {
      chipBtn.removeClass('on');
      window.STOPMap.removeLayer(window[`${layer}Layer`]);
      this.layerState[layer] = false;
    } else {
      chipBtn.addClass('on');
      window.STOPMap.addLayer(window[`${layer}Layer`]);
      this.layerState[layer] = true;
    }
  }
  
  renderContent(markersData) {
    // Triggered asynchronously after map is loaded
    if (!window.STOPMap) return;
    
    // We clear current layers
    window.attractionLayer.clearLayers();
    window.businessLayer.clearLayers();
    window.alertLayer.clearLayers();
    
    function getPin(color) {
      return L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,0.25)"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 16]
      });
    }

    // Populate Attractions
    if (markersData.attractions) {
      markersData.attractions.forEach(a => {
        if (a.latitude && a.longitude) {
          L.marker([a.latitude, a.longitude], { icon: getPin('#1E3FAE') })
            .bindPopup(`<strong>${a.attraction_name}</strong><br><span style="font-size:11px;color:#64748B;">Category: ${a.category}</span><br><span style="font-size:11px;color:#1E3FAE;font-weight:600;">Status: ${a.status}</span>`)
            .addTo(window.attractionLayer);
        }
      });
    }

    // Populate Businesses
    if (markersData.businesses) {
      markersData.businesses.forEach(b => {
        if (b.latitude && b.longitude) {
          L.marker([b.latitude, b.longitude], { icon: getPin('#0EA5E9') })
            .bindPopup(`<strong>${b.business_name}</strong><br><span style="font-size:11px;color:#64748B;">Type: ${b.business_type}</span><br><span style="font-size:11px;color:#0EA5E9;font-weight:600;">Registration: ${b.registration_status}</span>`)
            .addTo(window.businessLayer);
        }
      });
    }

    // Populate Alerts
    if (markersData.alerts) {
      markersData.alerts.forEach(al => {
        if (al.latitude && al.longitude) {
          L.marker([al.latitude, al.longitude], { icon: getPin('#EF4444') })
            .bindPopup(`<strong>${al.alert_title}</strong><br><span style="font-size:11px;color:#EF4444;font-weight:600;">Severity: ${al.severity}</span><br><p style="margin:4px 0 0;font-size:11px;">${al.public_safety_instructions || ''}</p>`)
            .addTo(window.alertLayer);
        }
      });
    }
  }
}
window.STOPComponents.MapWidget = MapWidget;

// ============================================================
// 5. COMPLAINT TABLE COMPONENT
// ============================================================
class ComplaintTable extends BaseComponent {
  renderSkeleton() {
    const html = `
      <div class="card-head">
        <div>
          <h3>Recent Grievances Log</h3>
          <p class="card-sub">Waiting for backend data integration</p>
        </div>
        <a class="view-all" href="#" id="view-all-complaints">View all</a>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Grievance ID</th>
              <th>Location Node</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assigned Duty Officer</th>
            </tr>
          </thead>
          <tbody id="complaints-table-body">
            <tr><td colspan="6" style="text-align:center; padding: 20px; color: var(--text-faint);">Loading complaints...</td></tr>
          </tbody>
        </table>
      </div>
    `;
    this.container.html(html);
  }

  renderLoading() {
    this.container.find('#complaints-table-body').html('<tr><td colspan="6" style="text-align:center; padding: 20px; color: var(--text-faint);">Loading complaints...</td></tr>');
  }

  renderContent(data) {
    let rows = '';
    data.forEach(c => {
      const priorityClass = c.priority === 'Critical' || c.priority === 'High' ? 'high' : c.priority === 'Medium' ? 'medium' : 'low';
      const statusClass = c.status === 'Resolved' || c.status === 'Closed' ? 'resolved' : c.status === 'In Progress' ? 'progress' : 'open';
      const officerInitials = c.assigned_officer ? c.assigned_officer.substring(0, 2).toUpperCase() : 'AO';
      const officerName = c.assigned_officer ? c.assigned_officer.replace('STF-', 'Officer #') : 'Assigned Officer';
      
      rows += `
        <tr>
          <td class="id-cell">${c.name}</td>
          <td>${c.ward_or_panchayat || 'Tourist Attraction'}</td>
          <td>${c.complaint_type}</td>
          <td><span class="tag ${priorityClass}">${c.priority}</span></td>
          <td><span class="tag ${statusClass}">${c.status}</span></td>
          <td>
            <div class="officer-cell">
              <span class="mini-avatar">${officerInitials}</span>
              <span>${officerName}</span>
            </div>
          </td>
        </tr>
      `;
    });
    this.container.find('#complaints-table-body').html(rows);
    this.container.find('.card-sub').text(`${data.length} active records parsed`);
  }

  renderEmpty() {
    this.container.find('#complaints-table-body').html('<tr><td colspan="6" style="text-align:center; padding: 20px; color: var(--text-faint);">No pending complaints logged</td></tr>');
  }

  renderError(err) {
    this.container.find('#complaints-table-body').html('<tr><td colspan="6" style="text-align:center; padding: 20px; color: var(--danger);">Failed to connect to Complaint Desk</td></tr>');
  }
}
window.STOPComponents.ComplaintTable = ComplaintTable;

// ============================================================
// 6. TIMELINE WIDGET COMPONENT
// ============================================================
class TimelineWidget extends BaseComponent {
  renderSkeleton() {
    const html = `
      <div class="card-head">
        <div>
          <h3>Today's Scheduled Events</h3>
          <p class="card-sub" id="events-day-label">Standby - Loading Events</p>
        </div>
      </div>
      <div class="timeline" id="events-timeline-list">
        <div style="padding: 20px; text-align:center; color: var(--text-faint);">Loading scheduled events...</div>
      </div>
    `;
    this.container.html(html);
  }

  renderLoading() {
    this.container.find('#events-timeline-list').html('<div style="padding: 20px; text-align:center; color: var(--text-faint);">Loading scheduled events...</div>');
  }

  renderContent(data) {
    let items = '';
    data.forEach((e, idx) => {
      let timeStr = '09:00 AM';
      if (e.start_time) {
        let parts = e.start_time.split(':');
        let hours = parseInt(parts[0], 10);
        let minutes = parts[1];
        let ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        timeStr = hours + ':' + minutes + ' ' + ampm;
      }
      const isLast = idx === data.length - 1;
      
      items += `
        <div class="tl-item">
          <div class="tl-time">${timeStr}</div>
          <div class="tl-rail">
            <div class="tl-dot"></div>
            ${isLast ? '' : '<div class="tl-line"></div>'}
          </div>
          <div class="tl-body">
            <h4>${e.event_name}</h4>
            <p>${e.description || 'Panchayat scheduled eco-activity program'}</p>
            <span class="tl-tag">${e.category || 'General'}</span>
          </div>
        </div>
      `;
    });
    this.container.find('#events-timeline-list').html(items);
  }

  renderEmpty() {
    this.container.find('#events-timeline-list').html('<div style="padding: 20px; text-align:center; color: var(--text-faint);">No events scheduled for today</div>');
  }
}
window.STOPComponents.TimelineWidget = TimelineWidget;

// ============================================================
// 7. MAINTENANCE TRACKER COMPONENT
// ============================================================
class MaintenanceWidget extends BaseComponent {
  renderSkeleton() {
    const html = `
      <div class="card-head">
        <div>
          <h3>Maintenance Task Tracker</h3>
          <p class="card-sub">Infrastructure operations status overview</p>
        </div>
      </div>
      <div class="mt-grid" id="maintenance-counters">
        <div class="mt-stat">
          <div class="n" id="mt-val-pending">--</div>
          <div class="l">Pending</div>
          <div class="mt-bar"><span style="width: 0%; background: var(--text-faint)"></span></div>
        </div>
        <div class="mt-stat">
          <div class="n" id="mt-val-progress">--</div>
          <div class="l">In Progress</div>
          <div class="mt-bar"><span style="width: 0%; background: var(--accent)"></span></div>
        </div>
        <div class="mt-stat">
          <div class="n" id="mt-val-completed">--</div>
          <div class="l">Completed</div>
          <div class="mt-bar"><span style="width: 0%; background: var(--success)"></span></div>
        </div>
        <div class="mt-stat">
          <div class="n" id="mt-val-critical">--</div>
          <div class="l">Critical Status</div>
          <div class="mt-bar"><span style="width: 0%; background: var(--danger)"></span></div>
        </div>
      </div>
      <div class="maintenance-task-items" id="maintenance-task-list" style="margin-top: 20px; display: flex; flex-direction: column; gap: 12px;">
        <div style="text-align: center; padding: 10px; color: var(--text-faint); font-size: 13px;">Loading maintenance orders...</div>
      </div>
      <div style="font-size: 11px; text-align: center; color: var(--text-faint); margin-top: 15px;" id="mt-foot-text">
        Waiting for maintenance logs sync...
      </div>
    `;
    this.container.html(html);
  }

  renderLoading() {
    this.container.find('.card-sub').text('Refreshing maintenance status...');
  }

  renderContent(data) {
    const pending = data.pending || 0;
    const progress = data.progress || 0;
    const completed = data.completed || 0;
    const critical = data.critical || 0;
    const total = pending + progress + completed + critical || 0;

    this.container.find('#mt-val-pending').text(pending);
    this.container.find('#mt-val-pending').parent().find('.mt-bar span').css('width', `${total > 0 ? (pending / total) * 100 : 0}%`);
    
    this.container.find('#mt-val-progress').text(progress);
    this.container.find('#mt-val-progress').parent().find('.mt-bar span').css('width', `${total > 0 ? (progress / total) * 100 : 0}%`);

    this.container.find('#mt-val-completed').text(completed);
    this.container.find('#mt-val-completed').parent().find('.mt-bar span').css('width', `${total > 0 ? (completed / total) * 100 : 0}%`);

    this.container.find('#mt-val-critical').text(critical);
    this.container.find('#mt-val-critical').parent().find('.mt-bar span').css('width', `${total > 0 ? (critical / total) * 100 : 0}%`);
    
    this.container.find('#mt-foot-text').text(`Total of ${total} active maintenance orders tracked`);

    const requests = data.requests || [];
    let itemsHtml = '';
    if (requests.length === 0) {
      itemsHtml = '<div style="text-align: center; padding: 10px; color: var(--text-faint); font-size: 13px;">No maintenance requests recorded.</div>';
    } else {
      requests.forEach(r => {
        let tagClass = 'open';
        if (r.status === 'Completed') tagClass = 'completed';
        else if (r.status === 'In Progress') tagClass = 'progress';
        else if (r.priority === 'Critical') tagClass = 'high';
        
        itemsHtml += `
          <div class="flex justify-between align-center" style="font-size: 13px;">
            <span>${r.maintenance_title}</span>
            <span class="tag ${tagClass}">${r.status} (${r.priority})</span>
          </div>
        `;
      });
    }
    this.container.find('#maintenance-task-list').html(itemsHtml);
  }
}

// ============================================================
// 8. EMERGENCY ALERTS COMPONENT
// ============================================================
class AlertWidget extends BaseComponent {
  renderSkeleton() {
    const html = `
      <div class="card-head">
        <div>
          <h3>Emergency Alert Center</h3>
          <p class="card-sub">Active alerts needing dispatcher action</p>
        </div>
      </div>
      <div class="alert-list" id="alerts-widget-list">
        <div style="padding: 20px; text-align:center; color: var(--text-faint);">Loading active warning alerts...</div>
      </div>
    `;
    this.container.html(html);
  }

  renderLoading() {
    this.container.find('#alerts-widget-list').html('<div style="padding: 20px; text-align:center; color: var(--text-faint);">Loading active warning alerts...</div>');
  }

  renderContent(data) {
    let list = '';
    data.forEach(a => {
      const isCritical = a.severity === 'Emergency' || a.severity === 'Warning';
      const badgeClass = isCritical ? 'critical' : 'moderate';
      const cardClass = isCritical ? '' : 'warning';
      
      list += `
        <div class="alert-item ${cardClass}">
          <div class="a-body">
            <span class="sev-badge ${badgeClass}">${a.severity}</span>
            <h4 style="margin-top: 8px;">${a.alert_title}</h4>
            <p>${a.description || 'Precipitation thresholds passed warning'}</p>
            <div class="a-meta">
              <span>📍 Reference: ${a.reference_name}</span>
              <span>⏱ Active</span>
            </div>
          </div>
          <button class="alert-btn" onclick="STOPDashboard.acknowledgeAlert('${a.name}')">Acknowledge</button>
        </div>
      `;
    });
    this.container.find('#alerts-widget-list').html(list);
    this.container.find('.card-sub').text(`${data.length} active emergency alerts reported`);
  }

  renderEmpty() {
    this.container.find('#alerts-widget-list').html(`
      <div style="text-align:center; padding: 30px 20px; color: var(--success); font-weight:600;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom:8px;"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
        <div>No active safety warning alerts</div>
      </div>
    `);
    this.container.find('.card-sub').text('Panchayat nodes secure');
  }
}
window.STOPComponents.AlertWidget = AlertWidget;

// ============================================================
// 9. TOURISM BUSINESS REGISTRY WIDGET
// ============================================================
class BusinessWidget extends BaseComponent {
  renderSkeleton() {
    const html = `
      <div class="card-head">
        <div>
          <h3>Tourism Business Registry</h3>
          <p class="card-sub">Consolidated local commercial licenses</p>
        </div>
      </div>
      <div class="biz-rows-list" id="business-rows-list">
        <div style="padding: 20px; text-align:center; color: var(--text-faint);">Loading business stats...</div>
      </div>
      <div class="pending-pill" style="cursor: pointer;" id="pending-licensing-review-btn">
        <span>Licenses pending panchayat verification</span>
        <span>Review registry →</span>
      </div>
    `;
    this.container.html(html);
  }

  renderLoading() {
    this.container.find('.card-sub').text('Loading businesses...');
  }

  renderContent(data) {
    let rows = '';
    const categories = [
      { name: 'Hotels & Homestay Homestays', key: 'Homestay', icon: 'M3 21h18M4 21V9l8-6 8 6v12M9 21v-6h6v6' },
      { name: 'Restaurants & Local Cafes', key: 'Restaurant', icon: 'M3 2v20M3 7h4M3 12h4M17 2v8a2 2 0 01-4 0V2M15 10v10' },
      { name: 'Certified Local Guides', key: 'Local Guide', icon: 'circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"' },
      { name: 'Registered Tour Operations', key: 'Tour Operator', icon: 'rect x="3" y="8" width="14" height="8" rx="2"/><path d="M17 10h2l2 3v3h-4"/><circle cx="7" cy="18" r="1.6"/><circle cx="16" cy="18" r="1.6"' }
    ];

    categories.forEach(cat => {
      const match = data.find(d => d.business_type === cat.key);
      const count = match ? match.count : 0;
      
      rows += `
        <div class="biz-row">
          <div class="biz-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="${cat.icon.includes('<') ? '' : cat.icon}"/>
              ${cat.icon.includes('<') ? cat.icon : ''}
            </svg>
          </div>
          <div class="biz-name">${cat.name}</div>
          <div class="biz-count">${count}</div>
        </div>
      `;
    });
    this.container.find('#business-rows-list').html(rows);
  }
}
window.STOPComponents.BusinessWidget = BusinessWidget;

// ============================================================
// 10. WEATHER WIDGET (WITH CONFIGURABLE PROVIDER)
// ============================================================
class WeatherWidget extends BaseComponent {
  renderSkeleton() {
    const html = `
      <div class="card-head">
        <div>
          <h3>Weather Service Info</h3>
          <p class="card-sub">Climate sensors connectivity status</p>
        </div>
      </div>
      <div class="weather-disconnected-card" id="weather-details-card">
        <svg class="weather-disconnected-icon animate-pulse-faint" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
          <path d="M17 18a4 4 0 0 0 0-8 5 5 0 0 0-9.6-1.5A4.5 4.5 0 0 0 7.5 18H17z"/>
          <line x1="2" y1="2" x2="22" y2="22" stroke="var(--danger)" stroke-width="2"/>
        </svg>
        <div class="weather-disconnected-title">Weather Service API Not Connected</div>
        <div class="weather-disconnected-desc">Climate data feeds require IMD (India Meteorological Department) or OpenWeather Map credential configuration.</div>
        <button class="weather-connect-btn" id="connect-weather-api-btn">
          Connect Weather API
        </button>
      </div>
    `;
    this.container.html(html);
  }

  renderLoading() {
    this.container.find('.card-sub').text('Fetching latest climate readings...');
  }

  initialize() {
    super.initialize();
    this.container.off('click', '#connect-weather-api-btn').on('click', '#connect-weather-api-btn', () => {
      this.refresh();
    });
  }

  renderContent(data) {
    const html = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:36px; font-weight:700; font-family:var(--font-display);">${data.temp}°C</div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">${data.desc}</div>
        </div>
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.6"><path d="M17 18a4 4 0 0 0 0-8 5 5 0 0 0-9.6-1.5A4.5 4.5 0 0 0 7.5 18H17z"/><path d="M9 21l-1 2M13 21l-1 2M17 21l-1 2"/></svg>
      </div>
      <div class="mt-grid" style="grid-template-columns: repeat(3, 1fr); margin-top: 15px; text-align: center;">
        <div style="border: 1px solid var(--border-color-soft); padding: 8px; border-radius:var(--radius-sm);">
          <div style="font-weight:700; font-size:14px;">${data.humidity}%</div>
          <div style="font-size:10px; color:var(--text-muted); margin-top:2px;">Humidity</div>
        </div>
        <div style="border: 1px solid var(--border-color-soft); padding: 8px; border-radius:var(--radius-sm);">
          <div style="font-weight:700; font-size:14px;">${data.wind} km/h</div>
          <div style="font-size:10px; color:var(--text-muted); margin-top:2px;">Wind</div>
        </div>
        <div style="border: 1px solid var(--border-color-soft); padding: 8px; border-radius:var(--radius-sm);">
          <div style="font-weight:700; font-size:14px;">${data.rainChance}%</div>
          <div style="font-size:10px; color:var(--text-muted); margin-top:2px;">Rain Chance</div>
        </div>
      </div>
    `;
    this.container.find('#weather-details-card').replaceWith(`<div style="margin-top:10px;" id="weather-details-card">${html}</div>`);
    this.container.find('.card-sub').text('Status: Active (Configured Live Weather Feed)');
  }

  renderError(err) {
    const html = `
      <div class="weather-disconnected-card" id="weather-details-card" style="padding: 20px; text-align: center;">
        <div class="weather-disconnected-title" style="color: var(--danger); font-weight: 600;">Weather data temporarily unavailable</div>
        <div class="weather-disconnected-desc" style="font-size: 11px; margin-top: 4px; color: var(--text-muted);">Failed to fetch live forecast. Please check connection.</div>
        <button class="weather-connect-btn" id="connect-weather-api-btn" style="margin-top: 10px;">
          Retry
        </button>
      </div>
    `;
    this.container.find('#weather-details-card').replaceWith(html);
    this.container.find('.card-sub').text('Sensor offline');
  }
}
window.STOPComponents.WeatherWidget = WeatherWidget;
