/* ============================================================
   STOP — Smart Tourism Operations Platform
   Centralized Backend API Service Layer (dashboard_api.js)
   ============================================================ */

window.STOPDashboardAPI = {
  
  // 1. Fetch Session User Info & Permissions
  // Uses native Frappe session context
  getUserSession: function() {
    return new Promise((resolve) => {
      var roles = frappe.user_roles || (frappe.boot && frappe.boot.user && frappe.boot.user.roles) || [];
      var username = frappe.session ? frappe.session.user : 'Administrator';
      resolve({
        username: username,
        role: roles.includes('System Manager') ? 'Super Administrator'
            : roles.includes('Tourism Administrator') ? 'Panchayat Administrator'
            : roles.includes('Tourism Officer') ? 'Tourism Officer'
            : roles.includes('Maintenance Officer') ? 'Maintenance Staff'
            : 'Staff',
        permissions: roles
      });
    });
  },

  // 2. Fetch KPI Card values
  // Uses custom whitelisted api function: get_dashboard_kpis
  getKPICardValue: function(cardName) {
    return new Promise((resolve, reject) => {
      // Normalize cardName to match backend dict keys
      let key = cardName;
      if (cardName === 'Visitors Today') key = 'visitors_today';
      else if (cardName === 'open_attractions') key = 'open_attractions';
      else if (cardName === 'registered_businesses') key = 'registered_businesses';
      else if (cardName === 'pending_complaints') key = 'pending_complaints';
      else if (cardName === 'pending_maintenance') key = 'pending_maintenance';
      else if (cardName === 'active_alerts') key = 'active_alerts';
      else if (cardName === 'completed_maintenance') key = 'completed_maintenance';
      else if (cardName === 'critical_maintenance') key = 'critical_maintenance';

      if (window.STOPDashboard && window.STOPDashboard.kpiCache) {
        resolve(window.STOPDashboard.kpiCache[key] || 0);
        return;
      }

      frappe.call({
        method: 'tourism_operations.tourism_operations.api.get_dashboard_kpis',
        callback: function(r) {
          if (r.message) {
            if (window.STOPDashboard) {
              window.STOPDashboard.kpiCache = r.message;
            }
            resolve(r.message[key] || 0);
          } else {
            resolve(0);
          }
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 3. Fetch Dashboard Chart datasets
  // Uses custom whitelisted api function: get_dashboard_chart_data
  getDashboardChartData: function(chartName) {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'tourism_operations.tourism_operations.api.get_dashboard_chart_data',
        args: {
          chart_name: chartName
        },
        callback: function(r) {
          if (r.message) {
            resolve(r.message);
          } else {
            reject(new Error("Failed to fetch dashboard chart data"));
          }
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 4. Fetch Active Emergency Alerts
  // Uses whitelisted api function: get_active_alerts
  getActiveAlerts: function() {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'tourism_operations.tourism_operations.api.get_active_alerts',
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 5. Fetch Recent Complaints List
  // Fetches Complaint DocType records
  getRecentComplaints: function(limit = 5) {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'frappe.client.get_list',
        args: {
          doctype: 'Complaint',
          fields: ['name', 'complaint_title', 'complaint_type', 'priority', 'status', 'assigned_officer', 'ward_or_panchayat'],
          order_by: 'creation desc',
          limit_page_length: limit
        },
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 6. Fetch Today's Timeline Events
  // Fetches Event DocType schedules using start_date/start_time schema
  getTodayEvents: function() {
    return new Promise((resolve, reject) => {
      const todayDate = frappe.datetime.get_today();
      frappe.call({
        method: 'frappe.client.get_list',
        args: {
          doctype: 'Event',
          filters: {
            start_date: ['>=', todayDate]
          },
          fields: ['name', 'event_name', 'start_date', 'start_time', 'end_date', 'end_time', 'category', 'description'],
          order_by: 'start_date asc, start_time asc'
        },
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 7. Fetch GIS Attractions coordinates
  // Fetches Attraction DocType geo markers
  getAttractionsCoordinates: function() {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'frappe.client.get_list',
        args: {
          doctype: 'Attraction',
          fields: ['name', 'attraction_name', 'latitude', 'longitude', 'status', 'category'],
          filters: { status: ['!=', 'Permanently Closed'] },
          limit_page_length: 50
        },
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 8. Fetch GIS Registered Business coordinates
  // Fetches Business DocType geo markers
  getBusinessCoordinates: function() {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'frappe.client.get_list',
        args: {
          doctype: 'Business',
          fields: ['name', 'business_name', 'latitude', 'longitude', 'business_type', 'registration_status'],
          filters: { operational_status: 'Active' },
          limit_page_length: 50
        },
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 9. Fetch Business Registry Category totals
  // Fetches business counts grouped by type
  getBusinessRegistryTotals: function() {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'frappe.client.get_list',
        args: {
          doctype: 'Business',
          fields: ['business_type', 'count(name) as count'],
          filters: { operational_status: 'Active' },
          group_by: 'business_type'
        },
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 10. Fetch Maintenance Requests list
  getMaintenanceRequests: function(limit = 3) {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'frappe.client.get_list',
        args: {
          doctype: 'Maintenance Request',
          fields: ['name', 'maintenance_title', 'category', 'priority', 'status'],
          order_by: 'creation desc',
          limit_page_length: limit
        },
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 11. Fetch Alerts coordinates
  getAlertsCoordinates: function() {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'frappe.client.get_list',
        args: {
          doctype: 'Emergency Alert',
          fields: ['name', 'alert_title', 'latitude', 'longitude', 'severity', 'status'],
          filters: { status: 'Published' },
          limit_page_length: 50
        },
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  },

  // 12. Fetch Maintenance coordinates
  getMaintenanceCoordinates: function() {
    return new Promise((resolve, reject) => {
      frappe.call({
        method: 'frappe.client.get_list',
        args: {
          doctype: 'Maintenance Request',
          fields: ['name', 'maintenance_title', 'latitude', 'longitude', 'priority', 'status'],
          filters: { status: ['!=', 'Completed'] },
          limit_page_length: 50
        },
        callback: function(r) {
          resolve(r.message || []);
        },
        error: function(err) {
          reject(err);
        }
      });
    });
  }
};
