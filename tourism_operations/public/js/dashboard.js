// Mapbox Access Token Configuration Variable
const MAPBOX_ACCESS_TOKEN = 'pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTAwY2kyb3BmdnFpbG15d3kifQ._QBcIDJ21q59tD4K4aU6gw';

// Reusable MapManager Class for Mapbox GIS Operations
class MapManager {
  constructor(containerId, center = [75.9264, 11.5861], zoom = 12) {
    this.containerId = containerId;
    this.center = center; // [lng, lat] for Mapbox
    this.zoom = zoom;
    this.map = null;
    this.markers = [];
    this.activeLayers = {
      attractions: true,
      gems: false,
      businesses: false,
      alerts: false,
      maintenance: false
    };
  }

  // Initialize the Mapbox GL JS map
  init() {
    if (!document.getElementById(this.containerId)) {
      console.warn("Map container element not found:", this.containerId);
      return;
    }
    
    mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;
    
    this.map = new mapboxgl.Map({
      container: this.containerId,
      style: 'mapbox://styles/mapbox/light-v11', // Approved light theme style
      center: this.center,
      zoom: this.zoom,
      scrollZoom: false
    });

    // Add UI Controls
    this.map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    this.map.addControl(new mapboxgl.FullscreenControl(), 'top-right');
    this.map.addControl(new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showUserHeading: true
    }), 'top-right');

    this.map.on('load', () => {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Mapbox map fully loaded." });
      this.refreshMap();
    });

    this.bindLayerToggles();
  }

  // Bind toggle chips to layers
  bindLayerToggles() {
    const self = this;
    const layerKeys = ['attractions', 'gems', 'businesses', 'alerts', 'maintenance'];
    layerKeys.forEach(layer => {
      // Unbind previous elements to prevent memory leak
      $(`#map-layer-${layer}`).off('click').on('click', function() {
        const btn = $(this);
        const isActive = btn.hasClass('on');
        if (isActive) {
          btn.removeClass('on');
          self.activeLayers[layer] = false;
        } else {
          btn.addClass('on');
          self.activeLayers[layer] = true;
        }
        self.refreshMap();
      });
    });
  }

  // Fetch and reload markers based on selected layers
  async refreshMap() {
    this.clearMarkers();
    
    // Primary functional layer: Attractions
    if (this.activeLayers.attractions) {
      await this.loadAttractions();
    }
    
    // Remaining layers are standby placeholders
    if (this.activeLayers.gems) {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Gems layer toggle active (placeholder)" });
    }
    if (this.activeLayers.businesses) {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Businesses layer toggle active (placeholder)" });
    }
    if (this.activeLayers.alerts) {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Alerts layer toggle active (placeholder)" });
    }
    if (this.activeLayers.maintenance) {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Maintenance layer toggle active (placeholder)" });
    }
  }

  // Clear all markers from map
  clearMarkers() {
    this.markers.forEach(marker => marker.remove());
    this.markers = [];
  }

  // Load attraction data dynamically from Attraction DocType
  async loadAttractions() {
    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "MapManager: loading attractions via Frappe API" });
      
      const records = await frappe.db.get_list('Attraction', {
        fields: ['name', 'attraction_name', 'latitude', 'longitude', 'status', 'category', 'opening_hours', 'entry_fee']
      });
      
      this.addMarkers(records);
    } catch (err) {
      console.error("MapManager: failed to fetch attractions:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "MapManager loadAttractions FAILED: " + err.message });
    }
  }

  // Add markers to the map
  addMarkers(attractions) {
    if (!this.map) return;
    
    attractions.forEach(a => {
      if (!a.latitude || !a.longitude) return;

      const lat = parseFloat(a.latitude);
      const lng = parseFloat(a.longitude);
      if (isNaN(lat) || isNaN(lng)) return;

      // Select pin color based on operational status
      let color = '#22C55E'; // Green -> Open
      if (a.status === 'Closed') {
        color = '#EF4444'; // Red
      } else if (a.status === 'Maintenance') {
        color = '#F97316'; // Orange
      } else if (a.status === 'Seasonal Closure') {
        color = '#EAB308'; // Yellow
      }

      // Create custom marker DOM element
      const el = document.createElement('div');
      el.className = 'stop-mapbox-marker';
      el.style.width = '18px';
      el.style.height = '18px';
      el.style.borderRadius = '50%';
      el.style.background = color;
      el.style.border = '2px solid #ffffff';
      el.style.boxShadow = '0 2px 5px rgba(0,0,0,0.3)';
      el.style.cursor = 'pointer';

      const entryFee = a.entry_fee ? `₹${a.entry_fee}` : 'Free';
      const opHours = a.opening_hours || 'N/A';
      
      // Popup template matching standard details
      const popupHtml = `
        <div class="stop-map-popup" style="padding: 10px; font-family: var(--font-body); width: 220px;">
          <h4 style="margin: 0 0 4px; font-size: 13.5px; font-weight: 700; color: var(--text-primary);">${a.attraction_name}</h4>
          <p style="margin: 0 0 6px; font-size: 11px; color: var(--text-muted);">${a.category}</p>
          <div style="font-size: 11.5px; margin-bottom: 8px;">
            <div style="margin-bottom: 2px;"><strong>Status:</strong> <span style="color: ${color}; font-weight: 700;">${a.status}</span></div>
            <div style="margin-bottom: 2px;"><strong>Hours:</strong> ${opHours}</div>
            <div><strong>Entry Fee:</strong> ${entryFee}</div>
          </div>
          <button class="btn btn-xs btn-primary" onclick="frappe.set_route('Form', 'Attraction', '${a.name}')" style="width: 100%; font-size: 11px; padding: 4px; border-radius: 4px; background: var(--primary); color: #fff; border: none; cursor: pointer; font-weight: 600;">View Details</button>
        </div>
      `;

      const popup = new mapboxgl.Popup({ offset: 12 })
        .setHTML(popupHtml);

      const marker = new mapboxgl.Marker(el)
        .setLngLat([lng, lat]) // Mapbox format: [lng, lat]
        .setPopup(popup)
        .addTo(this.map);

      this.markers.push(marker);
    });
  }
}

window.STOPDashboard = {
  widgets: {},
  session: null,

  // 1. Core Initializer
  init: function(wrapper) {
    if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "STOPDashboard.init called" });
    this.wrapper = wrapper;
    this.session = null;
    this.widgets = {};

    // Run progressive loading pipeline
    this.loadPipeline();
  },

  // 2. Progressive Loading Pipeline
  loadPipeline: async function() {
    if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline started" });

    // Step 1: Session authentication & dynamic layout greetings
    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline: calling initSessionAndLayout" });
      await this.initSessionAndLayout();
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline: initSessionAndLayout completed" });
    } catch (err) {
      console.error("Session/Layout greeting failure:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Session/Layout greeting CRASHED: " + err.message });
    }

    // Step 2: Initialize quick action click bindings
    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline: binding action triggers" });
      this.bindActionTriggers();
    } catch (err) {
      console.error("Action trigger failure:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Action trigger CRASHED: " + err.message });
    }

    // Step 3: Load KPI Cards
    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline: calling loadKPICards" });
      this.loadKPICards();
    } catch (err) {
      console.error("KPI Cards load failure:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "KPI Cards CRASHED: " + err.message });
    }

    // Step 4: Load Tables & Timeline list
    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline: calling loadTablesAndTimeline" });
      this.loadTablesAndTimeline();
    } catch (err) {
      console.error("Tables & Timeline load failure:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Tables & Timeline CRASHED: " + err.message });
    }

    // Step 5: Initialize and mount Mapbox GL JS map
    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline: calling initMapboxInstance" });
      this.initMapboxInstance();
    } catch (err) {
      console.error("Mapbox GIS Map widget initialization failure:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Mapbox GIS Map initialization CRASHED: " + err.message });
      $('#map').html('<div style="padding: 40px; text-align: center; color: var(--text-muted); font-size: 14px;">GIS Map Module standby.</div>');
    }

    // Step 6: Load Chart.js graphs
    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline: calling loadDashboardCharts" });
      this.loadDashboardCharts();
    } catch (err) {
      console.error("Charts load failure:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Charts CRASHED: " + err.message });
    }

    // Step 7: Load Weather widget
    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "loadPipeline: calling loadWeatherWidget" });
      this.loadWeatherWidget();
    } catch (err) {
      console.error("Weather load failure:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Weather CRASHED: " + err.message });
    }

    // Update overall system status pill to Operational
    this.updateStatusIndicator("Node Operational", "var(--success)");
  },

  // ============================================================
  // PHASE 1: Session, Clock, & Skeleton Initialization
  // ============================================================
  initSessionAndLayout: async function() {
    if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "initSessionAndLayout started" });
    // A. Verify credentials and session roles
    if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "initSessionAndLayout: fetching user session" });
    this.session = await STOPDashboardAPI.getUserSession();
    if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "initSessionAndLayout: session fetched: " + JSON.stringify(this.session) });
    
    // Set dynamic name/role greeting
    $('#welcome-role').text(this.session.role);
    $('#sidebar-role-display').text(this.session.role);
    $('#dropdown-role-display').text(this.session.role);
    
    // Set avatar initials based on role
    let avatarInitials = 'AD';
    if (this.session.role.includes('Panchayat')) avatarInitials = 'PA';
    else if (this.session.role.includes('Tourism')) avatarInitials = 'TO';
    else if (this.session.role.includes('Data')) avatarInitials = 'DE';
    else if (this.session.role.includes('Super')) avatarInitials = 'SA';
    
    $('#sidebar-avatar').text(avatarInitials);
    $('#user-menu-btn').text(avatarInitials);

    // B. Apply Role-Based UI Visibility Rules (Existing Frappe Roles)
    if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "initSessionAndLayout: applying role rules" });
    this.applyRoleVisibilityRules();

    // C. Setup system date-time tick
    if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "initSessionAndLayout: updating clock" });
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
  },

  // Scopes dashboard elements depending on active Frappe Roles
  applyRoleVisibilityRules: function() {
    const roles = this.session.permissions;
    const isManager = roles.includes('System Manager') || roles.includes('Tourism Administrator');
    const isOfficer = roles.includes('Tourism Officer');
    const isMaint = roles.includes('Maintenance Officer');

    // Example role-based visibility filter
    if (isMaint) {
      // Hide non-maintenance blocks
      $('#analytics').hide();
      $('#businesses-weather-row').hide();
      $('#events-card-container').hide();
    } else if (isOfficer) {
      // Officers have access, hide super settings
      $('#portal-panchayat').hide();
    } else if (!isManager && !isOfficer) {
      // Staff / Read-only
      $('#action-buttons-container').hide(); // Hide quick actions
    }
  },

  updateClock: function() {
    const now = new Date();
    const dateOpts = { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' };
    const timeOpts = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    
    $('#dtDate').text(now.toLocaleDateString('en-IN', dateOpts));
    $('#dtTime').text(now.toLocaleTimeString('en-IN', timeOpts) + ' IST');
    
    // Update timeline day label
    $('#events-day-label').text(now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }));
  },

  initMapboxInstance: function() {
    if (this.widgets.map) return;
    
    var mapEl = document.getElementById('map');
    if (!mapEl) {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "initMapboxInstance: #map element not found, retrying in 150ms..." });
      setTimeout(() => this.initMapboxInstance(), 150);
      return;
    }

    try {
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "initMapboxInstance: #map element found in DOM. Instantiating MapManager..." });
      
      // Chakkittapara center coordinates: 11.5861 N, 75.9264 E
      this.widgets.map = new MapManager('map', [75.9264, 11.5861], 12);
      this.widgets.map.init();
      
    } catch (e) {
      console.error("Mapbox init crash:", e);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "initMapboxInstance CRASHED: " + e.message });
      $('#map').html('<div style="padding: 40px; text-align: center; color: var(--text-muted); font-size: 14px;">GIS Map Module offline.</div>');
    }
  },

  bindActionTriggers: function() {
    // Quick Actions Click Notifications
    $('#action-buttons-container').html(`
      <button class="action-btn" onclick="STOPDashboard.triggerAction('attraction_doc')"><span class="a-icon"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></span><span>Add Tourist Attraction</span></button>
      <button class="action-btn" onclick="STOPDashboard.triggerAction('business_doc')"><span class="a-icon"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M4 21V9l8-6 8 6v12M9 21v-6h6v6"/></svg></span><span>Register Business</span></button>
      <button class="action-btn" onclick="STOPDashboard.triggerAction('event_doc')"><span class="a-icon"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg></span><span>Approve Event</span></button>
      <button class="action-btn" onclick="STOPDashboard.triggerAction('alert_doc')"><span class="a-icon" style="color:var(--danger); background:var(--danger-bg)"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01"/></svg></span><span>Issue Emergency Alert</span></button>
      <button class="action-btn" onclick="STOPDashboard.triggerAction('maint_doc')"><span class="a-icon"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a4 4 0 11-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 015.4-5.4z"/></svg></span><span>Schedule Maintenance</span></button>
      <button class="action-btn" onclick="STOPDashboard.triggerAction('report_view')"><span class="a-icon"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18M7 15l4-6 4 3 5-8"/></svg></span><span>View Reports</span></button>
    `);

    // Nav Links / Policy Dialogs
    $('#policy-accessibility').on('click', (e) => {
      e.preventDefault();
      this.showToast("Accessibility policy is guided by state LSGD rules.");
    });
    $('#policy-privacy').on('click', (e) => {
      e.preventDefault();
      this.showToast("Data privacy complies with Kerala IT Mission rules.");
    });
    $('#portal-panchayat').on('click', (e) => {
      e.preventDefault();
      this.showToast("Panchayat public portal gateway standalone node.");
    });
    $('#view-all-reports-btn').on('click', (e) => {
      e.preventDefault();
      this.showToast("Reports can be viewed natively in Frappe Report Builder.");
    });
  },

  // ============================================================
  // PHASE 2: Connect KPI Cards Asynchronously
  // ============================================================
  loadKPICards: function() {
    const kpis = [
      { id: 'visitors', label: 'Visitors Today', iconClass: 'i-blue', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>', cardName: 'Visitors Today' },
      { id: 'attractions', label: 'Open Attractions', iconClass: 'i-cyan', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 20l-6-3V4l6 3 6-3 6 3v13l-6-3-6 3z"/></svg>', cardName: 'open_attractions' },
      { id: 'businesses', label: 'Registered Businesses', iconClass: 'i-indigo', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M4 21V9l8-6 8 6v12M9 21v-6h6v6"/></svg>', cardName: 'registered_businesses' },
      { id: 'complaints', label: 'Pending Complaints', iconClass: 'i-amber', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>', cardName: 'pending_complaints' },
      { id: 'maintenance', label: 'Active Work Tasks', iconClass: 'i-blue', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a4 4 0 11-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 015.4-5.4z"/></svg>', cardName: 'pending_maintenance' },
      { id: 'alerts', label: 'Emergency Alerts', iconClass: 'i-red', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01"/></svg>', cardName: 'active_alerts' }
    ];

    const container = $('#kpi-cards-container').empty();
    
    kpis.forEach(k => {
      try {
        // 1. Instantiate Card
        const cardContainerId = `kpi-container-${k.id}`;
        container.append(`<div id="${cardContainerId}"></div>`);
        
        const card = new STOPComponents.KPICard(`#${cardContainerId}`, {
          id: k.id,
          label: k.label,
          iconClass: k.iconClass,
          iconSvg: k.iconSvg,
          fetchSource: () => STOPDashboardAPI.getKPICardValue(k.cardName)
        });
        
        // Save reference
        this.widgets[`kpi_${k.id}`] = card;
        
        // 2. Initialize layout
        card.initialize();
        
        // 3. Load values asynchronously
        card.refresh();
      } catch (err) {
        console.error(`KPI Card ${k.id} initialization failed:`, err);
        if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: `KPI Card ${k.id} CRASHED: ` + err.message });
      }
    });
  },

  // ============================================================
  // PHASE 3: Connect Tables & Timelines
  // ============================================================
  loadTablesAndTimeline: function() {
    // A. Recent Complaints list
    try {
      this.widgets.complaintsTable = new STOPComponents.ComplaintTable('#complaints-card-container', {
        fetchSource: () => STOPDashboardAPI.getRecentComplaints()
      });
      this.widgets.complaintsTable.initialize();
      this.widgets.complaintsTable.refresh();
    } catch (err) {
      console.error("Complaints table failed:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Complaints table CRASHED: " + err.message });
    }

    // B. Scheduled Events list
    try {
      this.widgets.eventsTimeline = new STOPComponents.TimelineWidget('#events-card-container', {
        fetchSource: () => STOPDashboardAPI.getTodayEvents()
      });
      this.widgets.eventsTimeline.initialize();
      this.widgets.eventsTimeline.refresh();
    } catch (err) {
      console.error("Events timeline failed:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Events timeline CRASHED: " + err.message });
    }

    // C. Maintenance Requests status
    try {
      this.widgets.maintenanceWidget = new STOPComponents.MaintenanceWidget('#maintenance-card-container', {
        fetchSource: () => Promise.all([
          STOPDashboardAPI.getKPICardValue('pending_maintenance'),
          STOPDashboardAPI.getKPICardValue('completed_maintenance'),
          STOPDashboardAPI.getKPICardValue('critical_maintenance')
        ]).then(([pending, completed, critical]) => ({
          pending: pending,
          progress: 0,
          completed: completed,
          critical: critical
        }))
      });
      this.widgets.maintenanceWidget.initialize();
      this.widgets.maintenanceWidget.refresh();
    } catch (err) {
      console.error("Maintenance widget failed:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Maintenance widget CRASHED: " + err.message });
    }

    // D. Active emergency alerts
    try {
      this.widgets.alertsWidget = new STOPComponents.AlertWidget('#alerts-card-container', {
        fetchSource: () => STOPDashboardAPI.getActiveAlerts()
      });
      this.widgets.alertsWidget.initialize();
      this.widgets.alertsWidget.refresh();
    } catch (err) {
      console.error("Alerts widget failed:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Alerts widget CRASHED: " + err.message });
    }

    // E. Business Registry counts list
    try {
      this.widgets.businessWidget = new STOPComponents.BusinessWidget('#businesses-card-container', {
        fetchSource: () => STOPDashboardAPI.getBusinessRegistryTotals()
      });
      this.widgets.businessWidget.initialize();
      this.widgets.businessWidget.refresh();
    } catch (err) {
      console.error("Business widget failed:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Business widget CRASHED: " + err.message });
    }
  },

  // ============================================================
  // PHASE 4: Connect Map Coordinates
  // ============================================================
  loadGISMapMarkers: function() {
    if (this.widgets.map && typeof this.widgets.map.refreshMap === 'function') {
      this.widgets.map.refreshMap();
    }
  },

  // ============================================================
  // PHASE 5: Connect Chart.js Datasets
  // ============================================================
  loadDashboardCharts: function() {
    const chartList = [
      { id: 'daily', title: 'Daily Visitor Trend', subtitle: 'Visitor Statistics', chartType: 'line', cardName: 'Daily Visitor Trend', container: '#charts-row-1' },
      { id: 'monthly', title: 'Monthly Visitor Trend', subtitle: 'Visitor Statistics', chartType: 'bar', cardName: 'Monthly Visitor Trend', container: '#charts-row-1' },
      { id: 'revenue', title: 'Revenue Trend', subtitle: 'Revenue generated (Lakhs)', chartType: 'line', cardName: 'revenue_trend', container: '#charts-row-1' },
      { id: 'capacity', title: 'Capacity Utilization', subtitle: 'Attractions density index', chartType: 'doughnut', cardName: 'Capacity Utilization Chart', container: '#charts-row-1' },
      { id: 'origin', title: 'Domestic vs International', subtitle: 'Visitors Origin Ratio', chartType: 'doughnut', cardName: 'Domestic vs International Visitors', container: '#charts-row-2' },
      { id: 'complaints', title: 'Complaints Status', subtitle: 'Incident desk reports', chartType: 'bar', cardName: 'Complaint Status', container: '#charts-row-2' },
      { id: 'maintenance', title: 'Maintenance Progression', subtitle: 'Work order statistics', chartType: 'doughnut', cardName: 'Maintenance Status', container: '#charts-row-2' },
      { id: 'alerts', title: 'Alert Distribution', subtitle: 'Warning severity index', chartType: 'bar', cardName: 'Severity Distribution', container: '#charts-row-2' }
    ];

    chartList.forEach(c => {
      try {
        const cardContainerId = `chart-container-${c.id}`;
        $(c.container).append(`<div id="${cardContainerId}"></div>`);

        const widget = new STOPComponents.ChartWidget(`#${cardContainerId}`, {
          id: c.id,
          title: c.title,
          subtitle: c.subtitle,
          chartType: c.chartType,
          fetchSource: () => STOPDashboardAPI.getDashboardChartData(c.cardName).then(data => this.formatFrappeChartData(data, c.chartType))
        });

        this.widgets[`chart_${c.id}`] = widget;
        widget.initialize();
        widget.refresh();
      } catch (err) {
        console.error(`Chart ${c.id} failed to load:`, err);
        if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: `Chart ${c.id} CRASHED: ` + err.message });
      }
    });
  },

  // Helper to parse Frappe dashboard chart structure to standard Chart.js
  formatFrappeChartData: function(frappeData, chartType) {
    if (!frappeData || !frappeData.result) {
      return { labels: [], datasets: [] };
    }
    
    const result = frappeData.result;
    const labels = result.labels || [];
    const datasets = [];

    // Support line & bar colors
    const colors = chartType === 'bar' ? '#3B82F6' : '#2563EB';

    if (result.datasets) {
      result.datasets.forEach(d => {
        datasets.push({
          label: d.name || '',
          data: d.values || [],
          borderColor: '#1E3FAE',
          backgroundColor: chartType === 'doughnut' ? ['#2563EB', '#E2E8F0', '#0EA5E9', '#EF4444'] : colors,
          fill: chartType !== 'doughnut',
          borderWidth: 2,
          tension: 0.4
        });
      });
    }

    return {
      labels: labels,
      datasets: datasets
    };
  },

  // ============================================================
  // PHASE 6: Connect Weather Widget (Configurable Provider)
  // ============================================================
  loadWeatherWidget: function() {
    try {
      // Configurable weather service provider: 'mock' (default), 'openweather', or 'imd'
      const weatherProvider = 'mock'; 
      
      this.widgets.weather = new STOPComponents.WeatherWidget('#weather-card-container', {
        provider: weatherProvider,
        fetchSource: () => {
          return new Promise((resolve) => {
            // TODO: Weather API dynamic calls
            if (weatherProvider === 'mock') {
              setTimeout(() => {
                resolve({
                  temp: 26,
                  desc: 'Light monsoonal showers expected',
                  humidity: 84,
                  wind: 12,
                  rainChance: 75
                });
              }, 500);
            }
          });
        }
      });

      this.widgets.weather.initialize();
      this.widgets.weather.refresh();
    } catch (err) {
      console.error("Weather widget failed:", err);
      if (window.STOP_DEBUG_LOGS) window.STOP_DEBUG_LOGS.push({ time: new Date().toISOString(), msg: "Weather widget CRASHED: " + err.message });
    }
  },

  // ============================================================
  // UI Callbacks and Operations Handlers
  // ============================================================
  updateStatusIndicator: function(text, color) {
    const statusText = $('#system-status-text');
    const statusDot = $('.status-pill .dot');
    if (statusText) statusText.text(text);
    if (statusDot) statusDot.css('background', color);
  },

  triggerAction: function(actionType) {
    // Map actions to native Frappe desk DocType creation forms
    if (actionType === 'attraction_doc') {
      frappe.set_route('List', 'Attraction');
    } else if (actionType === 'business_doc') {
      frappe.set_route('List', 'Business');
    } else if (actionType === 'event_doc') {
      frappe.set_route('List', 'Event');
    } else if (actionType === 'alert_doc') {
      frappe.set_route('List', 'Emergency Alert');
    } else if (actionType === 'maint_doc') {
      frappe.set_route('List', 'Maintenance Request');
    } else if (actionType === 'report_view') {
      frappe.set_route('List', 'Visitor Statistics');
    }
  },

  acknowledgeAlert: function(alertId) {
    // TODO: Connect alert status modification workflow
    this.showToast(`Emergency alert ${alertId} acknowledged.`);
  },

  showToast: function(message) {
    const toast = document.getElementById('action-toast');
    const toastMsg = document.getElementById('toast-message');
    if (toast && toastMsg) {
      toastMsg.textContent = message;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3500);
    }
  }
};
