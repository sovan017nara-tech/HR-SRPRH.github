/* ==========================================================================
   SRPRH RBAC + Full Khmer/English Translator (js/rbac.js)
   Automatically translates sidebar, topbar, tabs, headings, and buttons.
   ========================================================================== */
(function () {
  const GAS_API_URL = "https://script.google.com/macros/s/AKfycbx4htBiTue6MjfFDWCHLv867hxQNbTNCIXYSZ38lOTavVOCUbR9_maQ0ScbAK8KCGLbcg/exec";
  window.GAS_API_URL = GAS_API_URL;
  const TOKEN_KEY = "srprh_session_token_v1";
  const USER_KEY = "srprh_session_user_v1";
  const LANG_KEY = "srprh_lang_v1";

  const I18N = {
    en: {
      loginTitle: "Sign In — SRPRH Staff HR",
      username: "Username",
      password: "Password",
      signIn: "Sign In",
      logout: "Logout",
      users: "User Management",
      permissions: "Roles & Permissions",
      activityLog: "Activity Log",
    },
    kh: {
      loginTitle: "ចូលប្រើប្រព័ន្ធ — ធនធានមនុស្ស SRPRH",
      username: "ឈ្មោះអ្នកប្រើប្រាស់",
      password: "ពាក្យសម្ងាត់",
      signIn: "ចូលប្រើ",
      logout: "ចាកចេញ",
      users: "គ្រប់គ្រងអ្នកប្រើប្រាស់",
      permissions: "តួនាទី និងសិទ្ធិ",
      activityLog: "កំណត់ហេតុសកម្មភាព",
    },
  };

  // Exact text phrases translated automatically when switching to Khmer
  const PHRASES_KH = {
    "Staff Management": "គ្រប់គ្រងបុគ្គលិក",
    "Main Menu": "ម៉ឺនុយមេ",
    "Employee Records": "កំណត់ត្រាបុគ្គលិក",
    "Administration": "រដ្ឋបាល",
    "Dashboard": "ផ្ទាំងគ្រប់គ្រង",
    "Staff Directory": "បញ្ជីបុគ្គលិក",
    "Add New Staff": "បន្ថែមបុគ្គលិកថ្មី",
    "Education Background": "ប្រវត្តិការសិក្សា",
    "Family Information": "ព័ត៌មានគ្រួសារ",
    "Professional Development": "ការអភិវឌ្ឍវិជ្ជាជីវៈ",
    "Professional License": "អាជ្ញាប័ណ្ណវិជ្ជាជីវៈ",
    "Reports": "របាយការណ៍",
    "Staff Planning": "ផែនការបុគ្គលិក",
    "Performance": "ការវាយតម្លៃសមត្ថភាព",
    "Leave & Duty": "ច្បាប់ឈប់សម្រាក និងវេន",
    "User Management": "គ្រប់គ្រងអ្នកប្រើប្រាស់",
    "Roles & Permissions": "តួនាទី និងសិទ្ធិ",
    "Activity Log": "កំណត់ហេតុសកម្មភាព",
    "System Settings": "ការកំណត់ប្រព័ន្ធ",
    "Workforce Overview": "ទិដ្ឋភាពទូទៅនៃបុគ្គលិក",
    "Staff Directory Preview": "បញ្ជីបុគ្គលិកសង្ខេប",
    "Total Staff": "បុគ្គលិកសរុប",
    "Active Staff": "បុគ្គលិកកំពុងបម្រើការ",
    "Total Departments": "ផ្នែកសរុប",
    "Expiring Licenses": "អាជ្ញាប័ណ្ណជិតផុតកំណត់",
    "Individual Staff Profile": "ប្រវត្តិរូបបុគ្គលិក",
    "Print Profile": "បោះពុម្ពប្រវត្តិរូប",
    "Back to Dashboard": "ត្រឡប់ទៅផ្ទាំងគ្រប់គ្រង",
    "Save Staff Record": "រក្សាទុកព័ត៌មានបុគ្គលិក",
    "Reset Form": "កំណត់ឡើងវិញ",
    "Export CSV": "ទាញយក CSV",
    "Print": "បោះពុម្ព",
    "Logout": "ចាកចេញ",
    "Overview": "ទិដ្ឋភាពទូទៅ",
    "Personal": "ព័ត៌មានផ្ទាល់ខ្លួន",
    "Personal Information": "ព័ត៌មានផ្ទាល់ខ្លួន",
    "Workplace": "ព័ត៌មានការងារ",
    "Workplace Information": "ព័ត៌មានការងារ",
    "Education": "ការសិក្សា",
    "Family": "គ្រួសារ",
    "Work History": "ប្រវត្តិការងារ",
    "Workplace History": "ប្រវត្តិការងារ",
    "Training & CPD": "ការបណ្តុះបណ្តាល",
    "Licenses": "អាជ្ញាប័ណ្ណ",
    "Staff ID": "អត្តលេខបុគ្គលិក",
    "Name": "ឈ្មោះ",
    "Gender": "ភេទ",
    "Category": "ប្រភេទវិជ្ជាជីវៈ",
    "Department": "ផ្នែក",
    "Position": "តួនាទី",
    "Status": "ស្ថានភាព",
    "Active": "កំពុងបម្រើការ",
    "On Leave": "កំពុងសុំច្បាប់",
    "Inactive": "អសកម្ម",
    "Hospital Admin": "អ្នកគ្រប់គ្រងមន្ទីរពេទ្យ",
    "HR Administrator": "អ្នកគ្រប់គ្រងធនធានមនុស្ស",
    "Super Admin": "អ្នកគ្រប់គ្រងជាន់ខ្ពស់",
    "HR Staff": "បុគ្គលិកធនធានមនុស្ស",
    "Department Head": "ប្រធានផ្នែក",
    "Data Viewer": "អ្នកមើលទិន្នន័យ",
    "HR Reports & Analytics": "របាយការណ៍ និងការវិភាគ",
    "Staff Planning & Workforce Management": "ផែនការ និងការគ្រប់គ្រងបុគ្គលិក",
    "Staff Performance & Evaluation": "ការវាយតម្លៃសមត្ថភាពបុគ្គលិក",
    "Leave, Absence & Duty Management": "ច្បាប់ឈប់សម្រាក អវត្តមាន និងវេន",
    "User Account Management": "គ្រប់គ្រងគណនីអ្នកប្រើប្រាស់",
    "Role & Permission Matrix": "តារាងតួនាទី និងសិទ្ធិ",
    "System Activity Log": "កំណត់ហេតុសកម្មភាពប្រព័ន្ធ",
    "System Settings & Backup": "ការកំណត់ និងបម្រុងទុកទិន្នន័យ",
    "Siem Reap Provincial Referral Hospital": "មន្ទីរពេទ្យបង្អែកខេត្តសៀមរាប",
  };

  function getLang() { return localStorage.getItem(LANG_KEY) || "en"; }
  function setLang(l) { localStorage.setItem(LANG_KEY, l); window.location.reload(); }
  function t(key) { return (I18N[getLang()] && I18N[getLang()][key]) || key; }

  function getToken() { return sessionStorage.getItem(TOKEN_KEY) || ""; }
  function getUser() {
    try { return JSON.parse(sessionStorage.getItem(USER_KEY) || "null"); } catch { return null; }
  }

  function hasPermission(moduleName, action = "view") {
    const u = getUser();
    if (!u) return false;
    if (u.role === "Super Admin") return true;
    return !!(u.permissions && u.permissions[moduleName] && u.permissions[moduleName][action]);
  }

  function canViewDepartment(dept) {
    const u = getUser();
    if (!u) return false;
    if (u.role !== "Department Head") return true;
    return !u.department || u.department === "All Departments" || u.department === dept;
  }

  async function api(payload) {
    if (!GAS_API_URL.startsWith("https://")) {
      throw new Error("Configure GAS_API_URL in js/rbac.js with your deployed Apps Script Web App URL.");
    }
    const res = await fetch(GAS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...payload, token: getToken() }),
    });
    const data = await res.json();
    if (data.code === 401) {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
      window.location.href = "login.html";
    }
    return data;
  }

  async function login(username, password) {
    const data = await api({ action: "login", username, password });
    if (data.ok) {
      sessionStorage.setItem(TOKEN_KEY, data.token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
    }
    return data;
  }

  async function logout() {
    try { if (getToken()) await api({ action: "logout" }); } catch {}
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    window.location.href = "login.html";
  }

  function ensureKhmerFont() {
    if (document.getElementById("khmerFontLink")) return;
    const link = document.createElement("link");
    link.id = "khmerFontLink";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
    document.body.style.fontFamily = '"Noto Sans Khmer", "Inter", sans-serif';
  }

  function translateTextNodes(root) {
    if (getLang() !== "kh" || !root) return;
    ensureKhmerFont();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const raw = node.nodeValue;
      const trimmed = raw.trim();
      if (trimmed && PHRASES_KH[trimmed]) {
        node.nodeValue = raw.replace(trimmed, PHRASES_KH[trimmed]);
      }
    }
  }

  function mountHeaderWidgets() {
    const right = document.querySelector(".topbar-right");
    const u = getUser();
    if (right && !document.getElementById("srprhLangToggle")) {
      const langBtn = document.createElement("button");
      langBtn.id = "srprhLangToggle";
      langBtn.type = "button";
      langBtn.className = "btn btn-outline no-print";
      langBtn.textContent = getLang() === "en" ? "ខ្មែរ" : "EN";
      langBtn.onclick = () => setLang(getLang() === "en" ? "kh" : "en");
      right.appendChild(langBtn);

      if (u) {
        const badge = document.createElement("span");
        badge.style.cssText = "font-size:0.8rem;color:var(--navy);font-weight:600;";
        badge.textContent = `${u.fullName} (${u.role})`;
        right.appendChild(badge);

        const out = document.createElement("button");
        out.type = "button";
        out.className = "btn btn-outline no-print";
        out.textContent = t("logout");
        out.onclick = logout;
        right.appendChild(out);
      }
    }

    if (getLang() === "kh") {
      translateTextNodes(document.body);
      // Re-translate dynamic cards/tables rendered after DOMContentLoaded
      const observer = new MutationObserver((muts) => {
        muts.forEach((m) => m.addedNodes.forEach((n) => {
          if (n.nodeType === 1) translateTextNodes(n);
        }));
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  document.addEventListener("DOMContentLoaded", mountHeaderWidgets);

  window.SRPRH_RBAC = {
    api, login, logout, getToken, getUser, getLang, setLang, t,
    hasPermission, canViewDepartment, translateTextNodes,
  };
})();