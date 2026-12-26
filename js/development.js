(function () {
  function getStaffId() {
    return new URLSearchParams(window.location.search).get("id");
  }

  function esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function updateStaff(staffId, updater) {
    const list = StaffStore.getAll();
    const idx = list.findIndex((s) => s.id === staffId);
    if (idx === -1) return null;
    updater(list[idx]);
    StaffStore.saveAll(list);
    return list[idx];
  }

  function getExpiryStatus(expDateStr) {
    if (!expDateStr) return { label: "Unknown", cls: "badge-leave", days: null };
    const exp = new Date(expDateStr + "T00:00:00");
    if (isNaN(exp)) return { label: "Invalid Date", cls: "badge-leave", days: null };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    if (days <= 0) return { label: `Expired (${Math.abs(days)}d ago)`, cls: "badge-expired", days };
    if (days <= 90) return { label: `Expiring Soon (${days}d left)`, cls: "badge-leave", days };
    return { label: `Valid (${days}d left)`, cls: "badge-active", days };
  }

  /* ---------------- TRAINING ---------------- */
  function renderTrainings(staff) {
    const wrap = document.getElementById("trainingList");
    if (!wrap) return;
    const items = Array.isArray(staff.trainings) ? staff.trainings : [];
    if (items.length === 0) {
      wrap.innerHTML = `<p class="empty-note">No training records yet. Use the form above to add one.</p>`;
      return;
    }
    wrap.innerHTML = items
      .slice()
      .sort((a, b) => String(b.startDate || "").localeCompare(String(a.startDate || "")))
      .map(
        (t) => `
        <div class="history-card">
          <div>
            <h4>${esc(t.title)} <span class="badge badge-active">${esc(t.category)}</span></h4>
            <p>
              <strong>${esc(t.id)}</strong> &bull;
              Organizer: ${esc(t.organizer || "—")} &bull;
              ${esc(t.startDate || "—")} to ${esc(t.endDate || "—")} &bull;
              CPD: ${esc(t.cpdPoints || 0)} pts
            </p>
            <p>Location: ${esc(t.location || "—")} &bull; Cert No.: ${esc(t.certNo || "—")}</p>
            ${t.remarks ? `<p class="history-remarks">${esc(t.remarks)}</p>` : ""}
          </div>
          <button type="button" class="btn-del no-print" onclick="window.SRPRH_Dev.del('trainings','${esc(t.id)}')">Delete</button>
        </div>`
      )
      .join("");
  }

  /* ---------------- LICENSES ---------------- */
  function renderLicenses(staff) {
    const wrap = document.getElementById("licenseList");
    if (!wrap) return;
    const items = Array.isArray(staff.licenses) ? staff.licenses : [];
    if (items.length === 0) {
      wrap.innerHTML = `<p class="empty-note">No professional licenses recorded yet. Use the form above to add one.</p>`;
      return;
    }
    wrap.innerHTML = items
      .slice()
      .sort((a, b) => String(a.expiryDate || "").localeCompare(String(b.expiryDate || "")))
      .map((lic) => {
        const st = getExpiryStatus(lic.expiryDate);
        return `
        <div class="history-card">
          <div>
            <h4>${esc(lic.type)} <span class="badge ${st.cls}">${esc(st.label)}</span></h4>
            <p>
              License No.: <strong>${esc(lic.number)}</strong> &bull;
              Authority: ${esc(lic.authority || "—")}
            </p>
            <p>Issued: ${esc(lic.issueDate || "—")} &bull; Expires: <strong>${esc(lic.expiryDate || "—")}</strong></p>
            ${lic.remarks ? `<p class="history-remarks">${esc(lic.remarks)}</p>` : ""}
          </div>
          <button type="button" class="btn-del no-print" onclick="window.SRPRH_Dev.del('licenses','${esc(lic.id)}')">Delete</button>
        </div>`;
      })
      .join("");
  }

  function renderAll() {
    const staff = StaffStore.getAll().find((s) => s.id === getStaffId());
    if (!staff) return;
    renderTrainings(staff);
    renderLicenses(staff);
  }

  function del(collection, itemId) {
    if (!confirm("Delete this record?")) return;
    updateStaff(getStaffId(), (s) => {
      if (Array.isArray(s[collection])) {
        s[collection] = s[collection].filter((x) => x.id !== itemId);
      }
    });
    renderAll();
  }

  function bindForms() {
    const trForm = document.getElementById("trainingForm");
    if (trForm) {
      trForm.addEventListener("submit", (e) => {
        e.preventDefault();
        updateStaff(getStaffId(), (s) => {
          if (!Array.isArray(s.trainings)) s.trainings = [];
          s.trainings.push({
            id: `TR-${String(s.trainings.length + 1).padStart(3, "0")}`,
            title: document.getElementById("trTitle").value.trim(),
            category: document.getElementById("trCategory").value,
            organizer: document.getElementById("trOrg").value.trim(),
            location: document.getElementById("trLoc").value.trim(),
            startDate: document.getElementById("trStart").value,
            endDate: document.getElementById("trEnd").value,
            cpdPoints: document.getElementById("trCpd").value || "0",
            certNo: document.getElementById("trCert").value.trim(),
            remarks: document.getElementById("trRemarks").value.trim(),
          });
        });
        trForm.reset();
        renderAll();
      });
    }

    const licForm = document.getElementById("licenseForm");
    if (licForm) {
      licForm.addEventListener("submit", (e) => {
        e.preventDefault();
        updateStaff(getStaffId(), (s) => {
          if (!Array.isArray(s.licenses)) s.licenses = [];
          s.licenses.push({
            id: `LIC-${Date.now()}`,
            type: document.getElementById("licType").value.trim(),
            number: document.getElementById("licNumber").value.trim(),
            authority: document.getElementById("licAuthority").value.trim(),
            issueDate: document.getElementById("licIssue").value,
            expiryDate: document.getElementById("licExpiry").value,
            remarks: document.getElementById("licRemarks").value.trim(),
          });
        });
        licForm.reset();
        renderAll();
      });
    }
  }

  window.SRPRH_Dev = { renderAll, bindForms, del, getExpiryStatus };
})();