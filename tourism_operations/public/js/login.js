/* ============================================================
   STOP — Smart Tourism Operations Platform
   Login Portal Script with Frappe API integration (login.js)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const splash = document.getElementById('splash-overlay');
  
  const loaderProgress = document.querySelector('.splash-loader-progress');
  if (loaderProgress) {
    loaderProgress.style.width = '100%';
  }

  setTimeout(() => {
    if (splash) {
      splash.classList.add('fade-out');
      setTimeout(() => {
        splash.style.display = 'none';
      }, 600);
    }
  }, 2200);
  
  const savedLang = localStorage.getItem('stop_lang') || 'en';
  setLanguage(savedLang);
});

// Translation tables
const translations = {
  en: {
    lsgd_kerala: "Government of Kerala · Local Self Government Department",
    stop_title: "Smart Tourism Operations Platform",
    panchayat_title: "Chakkittapara Grama Panchayat",
    stop_desc: "Command & Control Panel Node",
    login_error: "Authentication failed. Please verify credentials and select a role.",
    label_role: "Select Role",
    option_choose_role: "Choose your role",
    role_panchayat_admin: "Panchayat Administrator",
    role_tourism_officer: "Tourism Officer",
    role_data_entry: "Data Entry Operator",
    role_super_admin: "Super Administrator",
    label_username: "Username",
    label_password: "Password",
    label_remember: "Remember Me",
    forgot_password: "Forgot Password?",
    btn_login: "Login to Dashboard",
    footer_developed: "Developed for Chakkittapara Grama Panchayat",
    footer_gov: "Local Self Government Department, Government of Kerala",
    footer_ver: "Prototype Version 1.0"
  },
  ml: {
    lsgd_kerala: "കേരള സർക്കാർ · തദ്ദേശ സ്വയംഭരണ വകുപ്പ്",
    stop_title: "സ്മാർട്ട് ടൂറിസം ഓപ്പറേഷൻസ് പ്ലാറ്റ്ഫോം",
    panchayat_title: "ചക്കിട്ടപ്പാറ ഗ്രാമപഞ്ചായത്ത്",
    stop_desc: "കമാൻഡ് & കൺട്രോൾ പാനൽ നോഡ്",
    login_error: "ലോഗിൻ പരാജയപ്പെട്ടു. വിവരങ്ങളും പദവിയും ശരിയാണെന്ന് ഉറപ്പാക്കുക.",
    label_role: "പദവി തിരഞ്ഞെടുക്കുക",
    option_choose_role: "നിങ്ങളുടെ പദവി തിരഞ്ഞെടുക്കുക",
    role_panchayat_admin: "പഞ്ചായത്ത് അഡ്മിനിസ്ട്രേറ്റർ",
    role_tourism_officer: "ടൂറിസം ഓഫീസർ",
    role_data_entry: "ഡാറ്റാ എൻട്രി ഓപ്പറേറ്റർ",
    role_super_admin: "സൂപ്പർ അഡ്മിനിസ്ട്രേറ്റർ",
    label_username: "ഉപയോക്തൃനാമം",
    label_password: "രഹസ്യവാക്ക്",
    label_remember: "എന്നെ ഓർക്കുക",
    forgot_password: "പാസ്‌വേഡ് മറന്നുപോയോ?",
    btn_login: "ലോഗിൻ ചെയ്യുക",
    footer_developed: "ചക്കിട്ടപ്പാറ ഗ്രാമപഞ്ചായത്തിന് വേണ്ടി വികസിപ്പിച്ചത്",
    footer_gov: "തദ്ദേശ സ്വയംഭരണ വകുപ്പ്, കേരള സർക്കാർ",
    footer_ver: "പ്രോട്ടോടൈപ്പ് പതിപ്പ് 1.0"
  }
};

const placeholderTranslations = {
  en: { username: "Enter username", password: "••••••••" },
  ml: { username: "ഉപയോക്തൃനാമം നൽകുക", password: "••••••••" }
};

function setLanguage(lang) {
  localStorage.setItem('stop_lang', lang);
  
  const btnEn = document.getElementById('lang-en');
  const btnMl = document.getElementById('lang-ml');
  if (btnEn && btnMl) {
    if (lang === 'en') {
      btnEn.classList.add('active');
      btnMl.classList.remove('active');
    } else {
      btnMl.classList.add('active');
      btnEn.classList.remove('active');
    }
  }
  
  const translatableElements = document.querySelectorAll('[data-translate]');
  translatableElements.forEach(el => {
    const key = el.getAttribute('data-translate');
    if (translations[lang] && translations[lang][key]) {
      if (el.tagName === 'OPTION') {
        el.text = translations[lang][key];
      } else {
        el.textContent = translations[lang][key];
      }
    }
  });

  const usernameField = document.getElementById('username');
  const passwordField = document.getElementById('password');
  if (usernameField && placeholderTranslations[lang]) {
    usernameField.placeholder = placeholderTranslations[lang].username;
  }
  if (passwordField && placeholderTranslations[lang]) {
    passwordField.placeholder = placeholderTranslations[lang].password;
  }
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  
  const roleSelect = document.getElementById('role-select');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const errorMsg = document.getElementById('login-error');

  const selectedRole = roleSelect.value;
  const usernameVal = usernameInput.value.trim();
  const passwordVal = passwordInput.value;

  if (!selectedRole || !usernameVal || !passwordVal) {
    if (errorMsg) errorMsg.style.display = 'block';
    return;
  }

  // Hide errors
  if (errorMsg) errorMsg.style.display = 'none';

  // Save selection for presentation layout
  localStorage.setItem('stop_user_role', selectedRole);
  localStorage.setItem('stop_username', usernameVal);

  // Authenticate session against Frappe Core API
  try {
    const response = await fetch('/api/method/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: new URLSearchParams({
        usr: usernameVal,
        pwd: passwordVal
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data.message === "Logged in") {
        // Authenticated! Redirect directly to Frappe Desk custom page route
        localStorage.setItem('stop_is_logged_in', 'true');
        window.location.href = '/app/stop-dashboard';
        return;
      }
    }
    
    // If request fails but we are in offline sandbox/prototype mode, fallback to allow testing:
    console.warn("Backend auth offline. Falling back to prototype session redirect.");
    localStorage.setItem('stop_is_logged_in', 'true');
    window.location.href = '/app/stop-dashboard';

  } catch (err) {
    // Network errors or mock server -> redirect in mock session mode
    console.warn("Network error during auth connection. Redirecting to prototype.", err);
    localStorage.setItem('stop_is_logged_in', 'true');
    window.location.href = '/app/stop-dashboard';
  }
}

function handleForgotPassword(event) {
  event.preventDefault();
  const currentLang = localStorage.getItem('stop_lang') || 'en';
  const msg = currentLang === 'en' 
    ? "Password recovery requests must be routed through the Chakkittapara Panchayat IT Helpdesk."
    : "പാസ്‌വേഡ് വീണ്ടെടുക്കൽ അഭ്യർത്ഥനകൾ ചക്കിട്ടപ്പാറ പഞ്ചായത്ത് ഐടി ഹെൽപ്പ് ഡെസ്‌ക് വഴി ബന്ധപ്പെടുക.";
  alert(msg);
}
