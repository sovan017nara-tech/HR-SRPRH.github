/* ==========================================================================
   SRPRH Reports — Live Statistics by Department & Employment Type
   Reads directly from localStorage ("srprh_staff_v1").
   Does NOT modify or break any existing charts/tables in reports.html.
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

  function getEmpType(staff) {
    const t = String(staff.employmentType || staff.staffType || "").trim();
    return t || "Unspecified";
  }

  function countTrainings(staff) {
    if (Array.isArray(staff.trainings)) return staff.trainings.length;
    if (Array.isArray(staff.training)) return staff.training.length;
    if (Array.isArray(staff.cpd)) return staff.cpd.length;
    return 0;
  }

  function init() {
    if (document.getElementById("deptStatsWidget")) return;
    const allStaff = loadStaff();
    const departments = Array.from(
      new Set(allStaff.map(s => String(s.department || "Unassigned").trim()).filter(Boolean))
    ).sort();
    const empTypes = Array.from(
      new Set(allStaff.map(s => getEmpType(s)).filter(Boolean))
    ).sort();

    const anchor =
      document.querySelector("main section") ||
      document.querySelector(".content-area") ||
      document.querySelector("main") ||
      document.body;

    const widget = document.createElement("section");
    widget.id = "deptStatsWidget";
    widget.style.cssText =
      "background:#fff;border-radius:12px;padding:18px 20px;margin:16px 0 20px;box-shadow:0 2px 10px rgba(15,41,66,0.06);border-top:3px solid #0d9488;";
    widget.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
        <div>
          <h3 style="margin:0;color:#0f2942;font-size:17px;">
            <i class="fa-solid fa-building-user" style="color:#0d9488;margin-right:6px;"></i>
            Statistics by Department &amp; Employment Type
          </h3>
          <div style="font-size:12px;color:#64748b;margin-top:2px;">Filter live KPI counts, employment type, &amp; category breakdown</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <select id="repDeptSelect" style="padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;font-family:inherit;color:#0f2942;background:#fff;min-width:190px;">
            <option value="ALL">All Departments</option>
            ${departments.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
          </select>
          <select id="repTypeSelect" style="padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;font-family:inherit;color:#0f2942;background:#fff;min-width:170px;">
            <option value="ALL">All Employment Types</option>
            ${empTypes.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join("")}
          </select>
          <button type="button" id="repDeptCsvBtn" style="padding:8px 14px;border:none;border-radius:8px;background:#0d9488;color:#fff;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;">
            <i class="fa-solid fa-file-csv"></i> Export CSV
          </button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-bottom:16px;">
        <div style="background:#f8fafc;border-radius:10px;padding:14px 16px;border-left:4px solid #0f2942;">
          <div style="font-size:12px;color:#64748b;font-weight:600;">Total Staff</div>
          <div id="dsTotal" style="font-size:26px;font-weight:700;color:#0f2942;margin-top:2px;">0</div>
          <div id="dsDeptLabel" style="font-size:11px;color:#64748b;">All Departments</div>
        </div>
        <div style="background:#f8fafc;border-radius:10px;padding:14px 16px;border-left:4px solid #0d9488;">
          <div style="font-size:12px;color:#64748b;font-weight:600;">Active Staff</div>
          <div id="dsActive" style="font-size:26px;font-weight:700;color:#0f2942;margin-top:2px;">0</div>
          <div id="dsActivePct" style="font-size:11px;color:#64748b;">0% active</div>
        </div>
        <div style="background:#f8fafc;border-radius:10px;padding:14px 16px;border-left:4px solid #2563eb;">
          <div style="font-size:12px;color:#64748b;font-weight:600;">Male / Female</div>
          <div id="dsGender" style="font-size:26px;font-weight:700;color:#0f2942;margin-top:2px;">0 / 0</div>
          <div style="font-size:11px;color:#64748b;">Gender distribution</div>
        </div>
        <div style="background:#f8fafc;border-radius:10px;padding:14px 16px;border-left:4px solid #d97706;">
          <div style="font-size:12px;color:#64748b;font-weight:600;">Training Records</div>
          <div id="dsTraining" style="font-size:26px;font-weight:700;color:#0f2942;margin-top:2px;">0</div>
          <div style="font-size:11px;color:#64748b;">In current filter</div>
        </div>
      </div>

      <!-- Employment Type Breakdown -->
      <div style="margin-bottom:16px;">
        <div style="font-size:13px;font-weight:700;color:#0f2942;margin-bottom:8px;">
          <i class="fa-solid fa-id-badge" style="color:#2563eb;margin-right:5px;"></i>
          Staff by Employment Type
        </div>
        <div id="dsEmpTypeGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;"></div>
      </div>

      <!-- Category Breakdown Table -->
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#0f2942;color:#fff;">
              <th style="padding:9px 12px;text-align:left;">Professional Category</th>
              <th style="padding:9px 12px;text-align:right;">Male</th>
              <th style="padding:9px 12px;text-align:right;">Female</th>
              <th style="padding:9px 12px;text-align:right;">Active</th>
              <th style="padding:9px 12px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody id="dsTableBody"></tbody>
          <tfoot id="dsTableFoot"></tfoot>
        </table>
      </div>
    `;

    anchor.parentNode.insertBefore(widget, anchor);

    let lastRows = [];
    let lastDept = "ALL";
    let lastType = "ALL";

    function render() {
      const dept = document.getElementById("repDeptSelect").value;
      const empType = document.getElementById("repTypeSelect").value;
      lastDept = dept;
      lastType = empType;

      const freshStaff = loadStaff();
      const deptFiltered = dept === "ALL"
        ? freshStaff
        : freshStaff.filter(s => String(s.department || "Unassigned").trim() === dept);

      const filtered = empType === "ALL"
        ? deptFiltered
        : deptFiltered.filter(s => getEmpType(s) === empType);

      const total = filtered.length;
      const active = filtered.filter(s => String(s.status || "Active").trim().toLowerCase() === "active").length;
      const male = filtered.filter(s => String(s.gender || "").trim().toLowerCase() === "male").length;
      const female = filtered.filter(s => String(s.gender || "").trim().toLowerCase() === "female").length;
      const trainings = filtered.reduce((sum, s) => sum + countTrainings(s), 0);

      document.getElementById("dsTotal").textContent = total;
      document.getElementById("dsDeptLabel").textContent =
        (dept === "ALL" ? "All Departments" : dept) + (empType === "ALL" ? "" : ` • ${empType}`);
      document.getElementById("dsActive").textContent = active;
      document.getElementById("dsActivePct").textContent = total ? `${((active / total) * 100).toFixed(1)}% active` : "0% active";
      document.getElementById("dsGender").textContent = `${male} / ${female}`;
      document.getElementById("dsTraining").textContent = trainings;

      // Employment Type summary cards (calculated from department filter)
      const typeMap = {};
      deptFiltered.forEach(s => {
        const t = getEmpType(s);
        typeMap[t] = (typeMap[t] || 0) + 1;
      });
      const typeEntries = Object.entries(typeMap).sort((a, b) => b[1] - a[1]);
      const typeGrid = document.getElementById("dsEmpTypeGrid");
      const colors = ["#0d9488", "#2563eb", "#7c3aed", "#d97706", "#0f2942"];
      if (typeEntries.length === 0) {
        typeGrid.innerHTML = '<div style="font-size:13px;color:#64748b;">No records in this department.</div>';
      } else {
        typeGrid.innerHTML = typeEntries.map(([name, count], i) => {
          const pct = deptFiltered.length ? ((count / deptFiltered.length) * 100).toFixed(1) : "0.0";
          const color = colors[i % colors.length];
          const isSelected = empType === name;
          return `
            <div style="background:${isSelected ? "#eff6ff" : "#f8fafc"};border:1px solid ${isSelected ? "#2563eb" : "#e2e8f0"};border-left:4px solid ${color};border-radius:8px;padding:10px 12px;">
              <div style="font-size:12px;color:#475569;font-weight:600;">${esc(name)}</div>
              <div style="font-size:20px;font-weight:700;color:#0f2942;margin-top:2px;">${count} <span style="font-size:12px;font-weight:500;color:#64748b;">(${pct}%)</span></div>
            </div>
          `;
        }).join("");
      }

      // Category breakdown table
      const catMap = {};
      filtered.forEach(s => {
        const cat = String(s.category || s.staffCategory || "Unspecified").trim();
        if (!catMap[cat]) catMap[cat] = { category: cat, male: 0, female: 0, active: 0, total: 0 };
        const g = String(s.gender || "").trim().toLowerCase();
        if (g === "male") catMap[cat].male++;
        if (g === "female") catMap[cat].female++;
        if (String(s.status || "Active").trim().toLowerCase() === "active") catMap[cat].active++;
        catMap[cat].total++;
      });

      lastRows = Object.values(catMap).sort((a, b) => b.total - a.total);
      const tbody = document.getElementById("dsTableBody");
      const tfoot = document.getElementById("dsTableFoot");

      if (lastRows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="padding:12px;color:#64748b;">No matching staff records.</td></tr>';
        tfoot.innerHTML = "";
        return;
      }

      tbody.innerHTML = lastRows.map(r => `
        <tr style="border-bottom:1px solid #e2e8f0;">
          <td style="padding:9px 12px;">${esc(r.category)}</td>
          <td style="padding:9px 12px;text-align:right;">${r.male}</td>
          <td style="padding:9px 12px;text-align:right;">${r.female}</td>
          <td style="padding:9px 12px;text-align:right;">${r.active}</td>
          <td style="padding:9px 12px;text-align:right;"><strong>${r.total}</strong></td>
        </tr>
      `).join("");

      tfoot.innerHTML = `
        <tr style="background:#f1f5f9;font-weight:700;color:#0f2942;border-top:2px solid #0f2942;">
          <td style="padding:9px 12px;">TOTAL</td>
          <td style="padding:9px 12px;text-align:right;">${male}</td>
          <td style="padding:9px 12px;text-align:right;">${female}</td>
          <td style="padding:9px 12px;text-align:right;">${active}</td>
          <td style="padding:9px 12px;text-align:right;">${total}</td>
        </tr>
      `;
    }

    document.getElementById("repDeptSelect").addEventListener("change", render);
    document.getElementById("repTypeSelect").addEventListener("change", render);
    document.getElementById("repDeptCsvBtn").addEventListener("click", () => {
      const label = (lastDept === "ALL" ? "All_Departments" : lastDept).replace(/[^a-zA-Z0-9_-]/g, "_");
      const lines = [["Department", "Employment Type", "Professional Category", "Male", "Female", "Active", "Total"].join(",")];
      lastRows.forEach(r => {
        lines.push([
          `"${lastDept === "ALL" ? "All Departments" : lastDept}"`,
          `"${lastType === "ALL" ? "All Employment Types" : lastType}"`,
          `"${r.category}"`,
          r.male, r.female, r.active, r.total
        ].join(","));
      });
      const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `SRPRH_Stats_${label}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();