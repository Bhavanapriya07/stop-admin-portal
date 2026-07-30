// STOP Panchayat Coordinate Configuration
const STOP_CONFIG = {
  latitude: 11.5861,
  longitude: 75.9264
};

// Weather Code description helper (WMO weather codes)
function getWeatherDescription(code) {
  const codes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
  };
  return codes[code] || "Unknown weather";
}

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

  // Initialize the Mapbox GL JS map with Carto/Positron style to bypass Mapbox billing/deactivation issues
  init() {
    if (!document.getElementById(this.containerId)) {
      console.warn("Map container element not found:", this.containerId);
      return;
    }
    
    mapboxgl.accessToken = 'pk.placeholder';
    
    this.map = new mapboxgl.Map({
      container: this.containerId,
      style: {
        version: 8,
        sources: {
          'carto-positron': {
            type: 'raster',
            tiles: [
              'https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png'
            ],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors, © CARTO'
          }
        },
        layers: [
          {
            id: 'carto-layer',
            type: 'raster',
            source: 'carto-positron',
            minzoom: 0,
            maxzoom: 19
          }
        ]
      },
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
      this.map.resize();
      this.refreshMap();
    });

    this.bindLayerToggles();
  }

  resize() {
    if (this.map) {
      this.map.resize();
    }
  }

  // Bind toggle chips to layers
  bindLayerToggles() {
    const self = this;
    const layerKeys = ['attractions', 'gems', 'businesses', 'alerts', 'maintenance'];
    layerKeys.forEach(layer => {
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
    
    if (this.activeLayers.attractions) {
      await this.loadAttractions();
    }
    if (this.activeLayers.gems) {
      await this.loadHiddenGems();
    }
    if (this.activeLayers.businesses) {
      await this.loadBusinesses();
    }
    if (this.activeLayers.alerts) {
      await this.loadAlerts();
    }
    if (this.activeLayers.maintenance) {
      await this.loadMaintenance();
    }
  }

  clearMarkers() {
    this.markers.forEach(marker => marker.remove());
    this.markers = [];
  }

  async loadAttractions() {
    try {
      const records = await frappe.db.get_list('Attraction', {
        filters: { is_hidden_gem: 0 },
        fields: ['name', 'attraction_name', 'latitude', 'longitude', 'status', 'category']
      });
      this.addMarkers(records, 'attraction');
    } catch (err) {
      console.error("MapManager: failed to fetch attractions:", err);
    }
  }

  async loadHiddenGems() {
    try {
      const records = await frappe.db.get_list('Attraction', {
        filters: { is_hidden_gem: 1 },
        fields: ['name', 'attraction_name', 'latitude', 'longitude', 'status', 'category']
      });
      this.addMarkers(records, 'gem');
    } catch (err) {
      console.error("MapManager: failed to fetch hidden gems:", err);
    }
  }

  async loadBusinesses() {
    try {
      const records = await STOPDashboardAPI.getBusinessCoordinates();
      this.addMarkers(records, 'business');
    } catch (err) {
      console.error("MapManager: failed to fetch businesses:", err);
    }
  }

  async loadAlerts() {
    try {
      const records = await STOPDashboardAPI.getAlertsCoordinates();
      this.addMarkers(records, 'alert');
    } catch (err) {
      console.error("MapManager: failed to fetch alerts:", err);
    }
  }

  async loadMaintenance() {
    try {
      const records = await STOPDashboardAPI.getMaintenanceCoordinates();
      this.addMarkers(records, 'maintenance');
    } catch (err) {
      console.error("MapManager: failed to fetch maintenance:", err);
    }
  }

  addMarkers(records, type) {
    if (!this.map) return;
    
    records.forEach(a => {
      if (!a.latitude || !a.longitude) return;

      const lat = parseFloat(a.latitude);
      const lng = parseFloat(a.longitude);
      if (isNaN(lat) || isNaN(lng)) return;

      let color = '#22C55E';
      let title = '';
      let desc = '';
      
      if (type === 'attraction') {
        title = a.attraction_name;
        desc = `Category: ${a.category || 'N/A'}<br>Status: ${a.status || 'N/A'}`;
        if (a.status === 'Closed') {
          color = '#EF4444';
        } else if (a.status === 'Maintenance') {
          color = '#F97316';
        } else if (a.status === 'Seasonal Closure') {
          color = '#EAB308';
        }
      } else if (type === 'gem') {
        title = `✨ ${a.attraction_name}`;
        desc = `Hidden Gem<br>Category: ${a.category || 'N/A'}<br>Status: ${a.status || 'N/A'}`;
        color = '#A855F7';
      } else if (type === 'business') {
        title = a.business_name;
        desc = `Business: ${a.business_type || 'N/A'}<br>Status: ${a.registration_status || 'N/A'}`;
        color = '#0EA5E9';
      } else if (type === 'alert') {
        title = `⚠️ ${a.alert_title}`;
        desc = `Emergency Alert (${a.severity})<br>Status: ${a.status || 'N/A'}`;
        color = '#DC2626';
      } else if (type === 'maintenance') {
        title = `🛠️ ${a.maintenance_title}`;
        desc = `Maintenance Request (${a.priority})<br>Status: ${a.status || 'N/A'}`;
        color = '#F59E0B';
      }

      const el = document.createElement('div');
      el.className = `stop-mapbox-marker marker-${type}`;
      el.style.width = '18px';
      el.style.height = '18px';
      el.style.borderRadius = '50%';
      el.style.background = color;
      el.style.border = '2px solid #ffffff';
      el.style.boxShadow = '0 2px 5px rgba(0,0,0,0.3)';
      el.style.cursor = 'pointer';

      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
        <div style="font-family: var(--font-family); padding: 5px;">
          <h4 style="margin: 0 0 5px 0; font-size: 13px; font-weight: 700; color: var(--navy);">${title}</h4>
          <p style="margin: 0; font-size: 11px; color: var(--text-secondary); line-height: 1.4;">${desc}</p>
        </div>
      `);

      const marker = new mapboxgl.Marker(el)
        .setLngLat([lng, lat])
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
    // Left Sidebar Navigation Links
    $('.stop-sidebar .stop-nav-item').off('click').on('click', function(e) {
      e.preventDefault();
      const btn = $(this);
      const route = btn.data('route');
      
      // Update UI active state
      $('.stop-sidebar .stop-nav-item').removeClass('active');
      btn.addClass('active');
      
      if (route === 'stop-dashboard') {
        frappe.set_route('stop-dashboard');
      } else if (route === 'List/Attraction/HiddenGems') {
        frappe.set_route('List', 'Attraction', { 'is_hidden_gem': 1 });
      } else if (route.startsWith('List/')) {
        const doctype = route.substring(5);
        frappe.set_route('List', doctype);
      }
    });

    // Bind new modern header actions
    $('#btn-add-tourist-place').off('click').on('click', () => {
      frappe.new_doc('Attraction');
    });
    $('#btn-generate-report').off('click').on('click', () => {
      frappe.set_route('List', 'Visitor Statistics');
    });
    $('#btn-refresh-dashboard').off('click').on('click', () => {
      this.showToast("Refreshing command center data...");
      this.loadPipeline();
    });

    // Nav Links / Policy Dialogs (scoped in new footer)
    $('#policy-privacy').off('click').on('click', (e) => {
      e.preventDefault();
      this.showToast("Data privacy complies with Kerala IT Mission rules.");
    });
    $('#portal-panchayat').off('click').on('click', (e) => {
      e.preventDefault();
      this.showToast("Panchayat public portal gateway standalone node.");
    });
  },

  // ============================================================
  // PHASE 2: Connect KPI Cards Asynchronously
  // ============================================================
  loadKPICards: function() {
    if (window.STOPDashboard) {
      window.STOPDashboard.kpiCache = null;
    }
    const kpis = [
      { id: 'total_attractions', label: 'Total Tourist Places', subtext: 'Registered attractions', fetchSource: () => frappe.db.count('Attraction') },
      { id: 'visitors', label: 'Visitors Today', subtext: 'Recorded today', fetchSource: () => STOPDashboardAPI.getKPICardValue('visitors_today') },
      { id: 'attractions', label: 'Open Attractions', subtext: 'Operational now', fetchSource: () => STOPDashboardAPI.getKPICardValue('open_attractions') },
      { id: 'alerts', label: 'Active Risk Alerts', subtext: 'Currently active', fetchSource: () => STOPDashboardAPI.getKPICardValue('active_alerts') },
      { id: 'complaints', label: 'Pending Complaints', subtext: 'Awaiting resolution', fetchSource: () => STOPDashboardAPI.getKPICardValue('pending_complaints') },
      { id: 'businesses', label: 'Registered Businesses', subtext: 'Commercial licenses', fetchSource: () => STOPDashboardAPI.getKPICardValue('registered_businesses') }
    ];

    const container = $('#kpi-cards-container').empty();
    
    kpis.forEach(k => {
      try {
        const cardContainerId = `kpi-container-${k.id}`;
        container.append(`<div id="${cardContainerId}"></div>`);
        
        const card = new STOPComponents.KPICard(`#${cardContainerId}`, {
          id: k.id,
          label: k.label,
          subtext: k.subtext,
          fetchSource: k.fetchSource
        });
        
        this.widgets[`kpi_${k.id}`] = card;
        card.initialize();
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
          STOPDashboardAPI.getKPICardValue('progress_maintenance'),
          STOPDashboardAPI.getKPICardValue('completed_maintenance'),
          STOPDashboardAPI.getKPICardValue('critical_maintenance'),
          STOPDashboardAPI.getMaintenanceRequests(3)
        ]).then(([pending, progress, completed, critical, requests]) => ({
          pending: pending,
          progress: progress,
          completed: completed,
          critical: critical,
          requests: requests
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
      { id: 'daily', title: 'Daily Visitor Trend', subtitle: 'Visitor Statistics', chartType: 'line', cardName: 'Daily Visitor Trend', container: '#chart-parent-daily' },
      // { id: 'monthly', title: 'Monthly Visitor Trend', subtitle: 'Visitor Statistics', chartType: 'bar', cardName: 'Monthly Visitor Trend', container: '#charts-row-1' },
      // { id: 'revenue', title: 'Revenue Trend', subtitle: 'Revenue generated (Lakhs)', chartType: 'line', cardName: 'revenue_trend', container: '#charts-row-1' },
      { id: 'capacity', title: 'Visitor Distribution by Attraction', subtitle: 'Total visitor counts', chartType: 'bar', cardName: 'Visitor Distribution by Attraction', container: '#chart-parent-capacity' }
      // { id: 'origin', title: 'Domestic vs International', subtitle: 'Visitors Origin Ratio', chartType: 'doughnut', cardName: 'Domestic vs International Visitors', container: '#charts-row-2' },
      // { id: 'complaints', title: 'Complaints Status', subtitle: 'Incident desk reports', chartType: 'bar', cardName: 'Complaint Status', container: '#charts-row-2' },
      // { id: 'maintenance', title: 'Maintenance Progression', subtitle: 'Work order statistics', chartType: 'doughnut', cardName: 'Maintenance Status', container: '#charts-row-2' },
      // { id: 'alerts', title: 'Alert Distribution', subtitle: 'Warning severity index', chartType: 'bar', cardName: 'Severity Distribution', container: '#charts-row-2' }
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
    const colors = chartType === 'bar' ? '#2563EB' : '#2563EB';

    if (result.datasets) {
      result.datasets.forEach(d => {
        datasets.push({
          label: d.name || '',
          data: d.values || [],
          borderColor: '#2563EB',
          backgroundColor: chartType === 'doughnut' ? ['#2563EB', '#16A34A', '#F59E0B', '#DC2626'] : colors,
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
      const weatherProvider = 'open-meteo'; 
      
      this.widgets.weather = new STOPComponents.WeatherWidget('#weather-card-container', {
        provider: weatherProvider,
        fetchSource: () => {
          if (weatherProvider === 'mock') {
            return Promise.resolve({
              temp: 26,
              desc: 'Light monsoonal showers expected',
              humidity: 84,
              wind: 12,
              rainChance: 75
            });
          }
          
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${STOP_CONFIG.latitude}&longitude=${STOP_CONFIG.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=precipitation_probability&timezone=auto&forecast_days=1`;
          
          return fetch(url)
            .then(res => {
              if (!res.ok) throw new Error("HTTP error " + res.status);
              return res.json();
            })
            .then(data => {
              const currentHour = data.current && data.current.time 
                ? parseInt(data.current.time.split('T')[1].split(':')[0], 10) 
                : new Date().getHours();
              const rainChance = (data.hourly && data.hourly.precipitation_probability) 
                ? data.hourly.precipitation_probability[currentHour] || 0 
                : 0;
                
              return {
                temp: Math.round(data.current.temperature_2m),
                desc: getWeatherDescription(data.current.weather_code),
                humidity: data.current.relative_humidity_2m,
                wind: Math.round(data.current.wind_speed_10m),
                rainChance: rainChance
              };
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
