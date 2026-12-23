/* ==========================================================================
   SRPRH Staff Cloud Connector (js/staff-cloud.js)
   Reads/writes directly to Google Sheets ("Staff" tab) and caches the
   latest list in localStorage ("srprh_staff_v1") so all existing pages stay in sync.
   ========================================================================== */
(function () {
  function getApiUrl() {
    if (window.GAS_API_URL) return window.GAS_API_URL;
    if (typeof GAS_API_URL !== "undefined") return GAS_API_URL;
    return "";
  }

  async function callApi(action, extra) {
    const url = getApiUrl();
    if (!url) throw new Error("GAS_API_URL is missing in js/rbac.js.");
    const token = sessionStorage.getItem("srprh_session_token_v1") || "";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ action, token }, extra || {}))
    });
    const data = await res.json();
    if (!data || data.ok === false) throw new Error((data && data.error) || "Server error.");
    return data;
  }

  const StaffCloud = {
    async list() {
      const data = await callApi("listStaff");
      if (Array.isArray(data.staff) && data.staff.length > 0) {
       // Mirror latest Google Sheets data into localStorage (never wipe with empty list)
       localStorage.setItem("srprh_staff_v1", JSON.stringify(data.staff));
      }
      return data.staff || [];
    },
    async get(staffId) {
      const data = await callApi("getStaff", { staffId });
      return data.staff;
    },
    async add(staffObj) {
      return callApi("addStaff", { staff: staffObj });
    },
    async update(staffObj) {
      return callApi("updateStaff", { staff: staffObj });
    },
    async deactivate(staffId) {
      return callApi("deactivateStaff", { staffId });
    }
  };

  window.StaffCloud = StaffCloud;

  // Auto-sync on index.html load so every team member sees live Google Sheets staff
  function autoSyncDashboard() {
    const page = (window.location.pathname || "").toLowerCase();
    const isDashboard = page.endsWith("/") || page.endsWith("index.html");
    const token = sessionStorage.getItem("srprh_session_token_v1");
    if (!isDashboard || !token) return;

    StaffCloud.list()
      .then(list => {
        if (window.location.search.includes("synced=1")) return;
        const badge = document.createElement("div");
        badge.style.cssText =
          "position:fixed;bottom:14px;right:14px;background:#0f2942;color:#fff;padding:7px 12px;border-radius:999px;font-size:12px;z-index:999;box-shadow:0 4px 12px rgba(0,0,0,0.18);";
        badge.innerHTML = `<i class="fa-solid fa-cloud-check" style="color:#2dd4bf;margin-right:6px;"></i>Synced ${list.length} staff from Google Sheets`;
        document.body.appendChild(badge);
        setTimeout(() => badge.remove(), 4000);
      })
      .catch(err => {
        console.warn("StaffCloud sync skipped:", err.message);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoSyncDashboard);
  } else {
    autoSyncDashboard();
  }
})();