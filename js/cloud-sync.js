/* ==========================================================================
   SRPRH Safe Universal Cloud Sync (js/cloud-sync.js)
   Syncs Education, Family, Training, Licenses, Performance, Leave, Planning,
   and Settings to the "AppData" sheet WITHOUT overwriting with empty data
   and WITHOUT conflicting with srprh_staff_v1.
   ========================================================================== */
(function () {
  const ORIG_SET_ITEM = Storage.prototype.setItem;
  let applyingRemote = false;
  const timers = {};

  function getApiUrl() {
    if (window.GAS_API_URL) return window.GAS_API_URL;
    if (typeof GAS_API_URL !== "undefined") return GAS_API_URL;
    return "";
  }

  function getToken() {
    return sessionStorage.getItem("srprh_session_token_v1") || "";
  }

  function isSyncKey(key) {
    const k = String(key || "");
    if (!k.startsWith("srprh_")) return false;
    if (k.startsWith("srprh_session_")) return false;
    if (k === "srprh_lang_v1") return false;
    if (k === "srprh_staff_v1") return false; // Managed separately; prevents wipe conflicts
    return true;
  }

  function isEmptyValue(val) {
    const v = String(val ?? "").trim();
    return v === "" || v === "[]" || v === "{}";
  }

  function showStatus(text, isErr) {
    let el = document.getElementById("srprhSyncPill");
    if (!el) {
      el = document.createElement("div");
      el.id = "srprhSyncPill";
      el.style.cssText =
        "position:fixed;bottom:14px;left:14px;padding:6px 12px;border-radius:999px;font-size:12px;z-index:9999;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,0.18);transition:opacity 0.25s;";
      document.body.appendChild(el);
    }
    el.style.background = isErr ? "#dc2626" : "#0f2942";
    el.style.opacity = "1";
    el.textContent = text;
    if (!isErr) {
      clearTimeout(el._hideTimer);
      el._hideTimer = setTimeout(() => { el.style.opacity = "0"; }, 3000);
    }
  }

  async function callSync(action, extra) {
    const url = getApiUrl();
    const token = getToken();
    if (!url || !token) return null;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ action, token }, extra || {}))
    });
    const data = await res.json();
    if (!data || data.ok === false) throw new Error((data && data.error) || "Sync failed");
    return data;
  }

  function pushKeyDebounced(key, value) {
    if (isEmptyValue(value)) return; // Never overwrite cloud data with empty
    clearTimeout(timers[key]);
    timers[key] = setTimeout(async () => {
      try {
        showStatus("Saving to Google Sheets...", false);
        await callSync("pushAppData", { key, value });
        showStatus("Saved to Google Sheets", false);
      } catch (err) {
        console.warn("CloudSync push skipped:", key, err.message);
      }
    }, 600);
  }

  Storage.prototype.setItem = function (key, value) {
    ORIG_SET_ITEM.call(this, key, value);
    if (this === window.localStorage && !applyingRemote && isSyncKey(key) && getToken()) {
      pushKeyDebounced(key, String(value));
    }
  };

  async function pullAllOnLoad() {
    if (!getToken() || !getApiUrl()) return;
    try {
      const res = await callSync("pullAppData");
      if (!res || !res.data) return;
      applyingRemote = true;
      Object.keys(res.data).forEach(k => {
        if (isSyncKey(k) && !isEmptyValue(res.data[k])) {
          ORIG_SET_ITEM.call(window.localStorage, k, res.data[k]);
        }
      });
      applyingRemote = false;
    } catch (err) {
      applyingRemote = false;
      console.warn("CloudSync pull skipped:", err.message);
    }
  }

  window.CloudSync = {
    pull: pullAllOnLoad,
    async pushAllLocal() {
      let count = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = localStorage.getItem(k) || "";
        if (isSyncKey(k) && !isEmptyValue(v)) {
          await callSync("pushAppData", { key: k, value: v });
          count++;
        }
      }
      showStatus(`Uploaded ${count} module(s) to Google Sheets`, false);
      return count;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", pullAllOnLoad);
  } else {
    pullAllOnLoad();
  }
})();