/* ==========================================================================
   SRPRH Dashboard Extras — Sex & Employment Type Summary (js/dashboard-extras.js)
   Reads live from localStorage ("srprh_staff_v1").
   Does NOT modify or break any existing cards, filters, or table in index.html.
   ========================================================================== */
(function () {
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadStaff() {
    try {
      const raw = localStorage.getItem("srprh_staff_v1");
      const arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      const map = new Map();
      arr.forEach((s, idx) => {
        const id = String(s.id || s.staffId || ("ROW-" + idx)).trim();
        map.set(id.toLowerCase(), s);
      });
      return Array.from(map.values());
    } catch (_) {
      return [];
    }
  }

  function renderWidget() {
    const staff = loadStaff();
    const total = staff.length;

    const male = staff.filter(s => String(s.gender || "").trim().toLowerCase() === "male").length;
    const female = staff.filter(s => String(s.gender || "").trim().toLowerCase() === "female").length;
    const malePct = total ? ((male / total) * 100).toFixed(1) : "0.0";
    const femalePct = total ? ((female / total) * 100).toFixed(1) : "0.0";

    const typeMap = {};
    staff.forEach(s => {
      const t = String(s.employmentType || s.staffType || "Unspecified").trim() || "Unspecified";
      typeMap[t] = (typeMap[t] || 0) + 1;
    });
    const types = Object.entries(typeMap).sort((a, b) => b[1] - a[1]);
    const colors = ["#0d9488", "#2563eb", "#7c3aed", "#d97706", "#0f2942"];

    let box = document.getElementById("dashExtrasRow");
    if (!box) {
      box = document.createElement("div");
      box.id = "dashExtrasRow";
      box.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin:16px 0 20px;";

      const tableCard = document.querySelector(".table-card") || document.querySelector(".card:has(table)");
      const kpiGrid = document.querySelector(".stats-grid, .kpi-grid");
      if (kpiGrid && kpiGrid.parentNode) {
        kpiGrid.parentNode.insertBefore(box, kpiGrid.nextSibling);
      } else if (tableCard && tableCard.parentNode) {
        tableCard.parentNode.insertBefore(box, tableCard);
      } else {
        const main = document.querySelector(".content-area") || document.querySelector("main") || document.body;
        main.appendChild(box);
      }
    }

    const typeHtml = types.length === 0
      ? '<span style="font-size:13px;color:#64748b;">No staff records yet.</span>'
      : types.map(([name, count], i) => {
          const pct = total ? ((count / total) * 100).toFixed(1) : "0.0";
          const color = colors[i % colors.length];
          return `
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid ${color};border-radius:8px;padding:10px 12px;">
              <div style="font-size:12px;color:#475569;font-weight:600;">${esc(name)}</div>
              <div style="font-size:20px;font-weight:700;color:#0f2942;margin-top:2px;">${count} <span style="font-size:12px;font-weight:500;color:#64748b;">(${pct}%)</span></div>
            </div>
          `;
        }).join("");

    box.innerHTML = `
      <!-- Sex (Male / Female) Card -->
      <div style="background:#fff;border-radius:12px;padding:18px 20px;box-shadow:0 2px 10px rgba(15,41,66,0.06);border-top:3px solid #2563eb;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div style="font-size:13px;color:#64748b;font-weight:600;">Staff by Sex (Male / Female)</div>
            <div style="font-size:24px;font-weight:700;color:#0f2942;margin-top:2px;">${male} / ${female}</div>
          </div>
          <div style="width:42px;height:42px;border-radius:10px;background:#dbeafe;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:18px;">
            <i class="fa-solid fa-venus-mars"></i>
          </div>
        </div>
        <div style="height:10px;border-radius:999px;background:#e2e8f0;overflow:hidden;display:flex;margin-bottom:10px;">
          <div style="width:${malePct}%;background:#2563eb;" title="Male: ${malePct}%"></div>
          <div style="width:${femalePct}%;background:#ec4899;" title="Female: ${femalePct}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#475569;font-weight:600;">
          <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#2563eb;margin-right:5px;"></span>Male: ${male} (${malePct}%)</span>
          <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#ec4899;margin-right:5px;"></span>Female: ${female} (${femalePct}%)</span>
        </div>
      </div>

      <!-- Employment Type Card -->
      <div style="background:#fff;border-radius:12px;padding:18px 20px;box-shadow:0 2px 10px rgba(15,41,66,0.06);border-top:3px solid #0d9488;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div style="font-size:13px;color:#64748b;font-weight:600;">Staff by Employment Type</div>
            <div style="font-size:12px;color:#94a3b8;margin-top:2px;">Total across ${total} unique staff</div>
          </div>
          <div style="width:42px;height:42px;border-radius:10px;background:#ccfbf1;color:#0d9488;display:flex;align-items:center;justify-content:center;font-size:18px;">
            <i class="fa-solid fa-id-badge"></i>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;">
          ${typeHtml}
        </div>
      </div>
    `;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderWidget);
  } else {
    renderWidget();
  }
  window.addEventListener("storage", renderWidget);
})();