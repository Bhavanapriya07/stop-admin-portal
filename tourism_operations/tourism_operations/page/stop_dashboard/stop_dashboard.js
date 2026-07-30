console.log("STOP dashboard controller loaded");

/* ============================================================
   STOP — Smart Tourism Operations Platform
   Frappe Page JavaScript Controller (stop_dashboard.js)
   ============================================================ */

window.STOP_DEBUG_LOGS = window.STOP_DEBUG_LOGS || [];
function logDebug(msg) {
  var t = new Date().toISOString();
  console.log("[STOP DEBUG] " + msg);
  window.STOP_DEBUG_LOGS.push({ time: t, msg: msg });
}

// Custom Dynamic Asset Loader to guarantee external CDN loading
function loadExternalAssets(assets, callback) {
  var jsAssets = [];
  var cssAssets = [];

  assets.forEach(function(url) {
    if (url.indexOf('.css') !== -1) {
      cssAssets.push(url);
    } else if (url.indexOf('.js') !== -1) {
      jsAssets.push(url);
    }
  });

  // Inject CSS Stylesheets
  cssAssets.forEach(function(url) {
    if ($('link[href="' + url + '"]').length === 0) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      document.head.appendChild(link);
      console.log("CSS injected:", url);
    }
  });

  if (jsAssets.length === 0) {
    callback();
    return;
  }

  // Inject JS Scripts
  var remaining = jsAssets.length;
  jsAssets.forEach(function(url) {
    if ($('script[src="' + url + '"]').length > 0) {
      console.log("Custom Loader: JS already loaded ->", url);
      remaining--;
      if (remaining === 0) {
        callback();
      }
      return;
    }

    var script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = url;
    
    script.onload = function() {
      console.log("Loaded:", script.src);
      if (url.indexOf('mapbox-gl') !== -1) {
        console.log("Typeof window.mapboxgl immediately after onload:", typeof window.mapboxgl);
      }
      remaining--;
      if (remaining === 0) {
        callback();
      }
    };
    
    script.onerror = function(e) {
      console.error("Failed:", script.src, e);
      remaining--;
      if (remaining === 0) {
        callback();
      }
    };
    
    console.log("Injecting script tag for:", script.src);
    document.head.appendChild(script);
  });
}

logDebug("stop_dashboard.js script evaluated");

frappe.pages['stop-dashboard'].on_page_load = function(wrapper) {
  console.log("Loading external assets...");
  logDebug("on_page_load triggered");
  try {
    var page = frappe.ui.make_app_page({
      parent: wrapper,
      title: 'STOP Dashboard',
      single_column: true
    });
    logDebug("make_app_page completed successfully");
  } catch (e) {
    logDebug("make_app_page CRASHED: " + e.message);
    console.error(e);
  }

  var cdnAssets = [
    'https://api.mapbox.com/mapbox-gl-js/v3.4.0/mapbox-gl.css',
    'https://api.mapbox.com/mapbox-gl-js/v3.4.0/mapbox-gl.js',
    'https://cdn.jsdelivr.net/npm/chart.js'
  ];

  var localAssets = [
    '/assets/tourism_operations/css/common.css',
    '/assets/tourism_operations/css/dashboard.css',
    '/assets/tourism_operations/js/dashboard_api.js',
    '/assets/tourism_operations/js/dashboard_components.js',
    '/assets/tourism_operations/js/dashboard.js'
  ];

  logDebug("Calling Custom Loader for external CDN assets...");
  loadExternalAssets(cdnAssets, function() {
    var mapboxCheck = typeof window.mapboxgl;
    logDebug("Custom Loader callback. typeof window.mapboxgl: " + mapboxCheck);
    
    logDebug("Calling frappe.require for local app assets...");
    frappe.require(localAssets, function() {
      logDebug("frappe.require local assets callback triggered");
      
      try {
        var html = frappe.render_template('stop_dashboard', {});
        logDebug("frappe.render_template returned HTML length: " + (html ? html.length : 0));
        
        var mountPoint = page.main || page.body || $(wrapper).find('.layout-main-section');
        $(mountPoint).html(html);
        logDebug("Appended HTML to page.main layout container successfully");
        
      } catch (e) {
        logDebug("Template rendering/mounting CRASHED: " + e.message);
        console.error(e);
      }

      logDebug("Checking window.STOPDashboard...");
      if (window.STOPDashboard) {
        logDebug("window.STOPDashboard is defined. Type of init: " + typeof window.STOPDashboard.init);
        if (typeof window.STOPDashboard.init === 'function') {
          try {
            logDebug("Calling window.STOPDashboard.init(wrapper)...");
            window.STOPDashboard.init(wrapper);
            logDebug("window.STOPDashboard.init(wrapper) call completed");
          } catch (e) {
            logDebug("window.STOPDashboard.init(wrapper) CRASHED: " + e.message);
            console.error(e);
          }
        } else {
          logDebug("STOPDashboard.init is not a function!");
        }
      } else {
        logDebug("window.STOPDashboard is not defined!");
      }
    });
  });
};

frappe.pages['stop-dashboard'].on_page_show = function(wrapper) {
  console.log("STOP dashboard page shown");
  if (window.STOPDashboard && window.STOPDashboard.widgets && window.STOPDashboard.widgets.map) {
    if (typeof window.STOPDashboard.widgets.map.resize === 'function') {
      window.STOPDashboard.widgets.map.resize();
    }
  }
};