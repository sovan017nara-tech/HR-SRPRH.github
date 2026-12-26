(function () {
  function getStaffId() {
    return new URLSearchParams(window.location.search).get("id");
  }

  function updateStaff(staffId, updater) {
    const list = StaffStore.getAll();
    const idx = list.findIndex((s) => s.id === staffId);
    if (idx === -1) return null;
    updater(list[idx]);
    StaffStore.saveAll(list);
    return list[idx];
  }

  function esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------------- EDUCATION ---------------- */
  function renderEducation(staff) {
    const wrap = document.getElementById("eduList");
    if (!wrap) return;
    const items = Array.isArray(staff.educationHistory) ? staff.educationHistory : [];
    if (items.length === 0) {
      wrap.innerHTML = `<p class="empty-note">No education records yet. Use the form above to add one.</p>`;
      return;
    }
    wrap.innerHTML = items
      .slice()
      .sort((a, b) => (b.year || 0) - (a.year || 0))
      .map(
        (item) => `
        <div class="history-card">
          <div>
            <h4>${esc(item.level)}${item.major ? ` — ${esc(item.major)}` : ""}</h4>
            <p>${esc(item.institution || "—")} &bull; Graduated: ${esc(item.year || "—")}${item.certNo ? ` &bull; Cert: ${esc(item.certNo)}` : ""}</p>
            ${item.remarks ? `<p class="history-remarks">${esc(item.remarks)}</p>` : ""}
          </div>
          <button type="button" class="btn-del no-print" onclick="window.SRPRH_History.del('educationHistory','${esc(item.id)}')">Delete</button>
        </div>`
      )
      .join("");
  }

  /* ---------------- FAMILY ---------------- */
  function renderFamily(staff) {
    const wrap = document.getElementById("famList");
    if (!wrap) return;
    const items = Array.isArray(staff.familyMembers) ? staff.familyMembers : [];
    if (items.length === 0) {
      wrap.innerHTML = `<p class="empty-note">No family records yet. Use the form above to add one.</p>`;
      return;
    }
    wrap.innerHTML = items
      .map(
        (item) => `
        <div class="history-card">
          <div>
            <h4>${esc(item.name)} <span class="badge badge-active">${esc(item.relationship)}</span>${item.emergency === "Yes" ? ` <span class="badge badge-leave">Emergency Contact</span>` : ""}</h4>
            <p>${esc(item.gender || "—")} &bull; Phone: ${esc(item.phone || "—")}${item.dob ? ` &bull; DOB: ${esc(item.dob)}` : ""}</p>
          </div>
          <button type="button" class="btn-del no-print" onclick="window.SRPRH_History.del('familyMembers','${esc(item.id)}')">Delete</button>
        </div>`
      )
      .join("");
  }

  /* ---------------- WORKPLACE HISTORY ---------------- */
  function renderWorkplace(staff) {
    const wrap = document.getElementById("workHistList");
    if (!wrap) return;
    const items = Array.isArray(staff.workplaceHistory) ? staff.workplaceHistory : [];
    if (items.length === 0) {
      wrap.innerHTML = `<p class="empty-note">No workplace history records yet. Use the form above to add one.</p>`;
      return;
    }
    wrap.innerHTML = items
      .slice()
      .sort((a, b) => String(b.startDate || "").localeCompare(String(a.startDate || "")))
      .map(
        (item) => `
        <div class="history-card">
          <div>
            <h4>${esc(item.position)} <span class="badge ${item.endDate ? "badge-leave" : "badge-active"}">${item.endDate ? "Previous" : "Current"}</span></h4>
            <p>${esc(item.department)} &bull; ${esc(item.empType || "—")} &bull; ${esc(item.startDate || "—")} to ${esc(item.endDate || "Present")}</p>
            ${item.remarks ? `<p class="history-remarks">${esc(item.remarks)}</p>` : ""}
          </div>
          <button type="button" class="btn-del no-print" onclick="window.SRPRH_History.del('workplaceHistory','${esc(item.id)}')">Delete</button>
        </div>`
      )
      .join("");
  }

  function renderAll() {
    const staffId = getStaffId();
    const staff = StaffStore.getAll().find((s) => s.id === staffId);
    if (!staff) return;
    renderEducation(staff);
    renderFamily(staff);
    renderWorkplace(staff);
  }

  function del(collection, itemId) {
    if (!confirm("Delete this record?")) return;
    const staffId = getStaffId();
    updateStaff(staffId, (s) => {
      if (Array.isArray(s[collection])) {
        s[collection] = s[collection].filter((x) => x.id !== itemId);
      }
    });
    renderAll();
  }

  function bindForms() {
    const eduForm = document.getElementById("eduForm");
    if (eduForm) {
      eduForm.addEventListener("submit", (e) => {
        e.preventDefault();
        updateStaff(getStaffId(), (s) => {
          if (!Array.isArray(s.educationHistory)) s.educationHistory = [];
          s.educationHistory.push({
            id: `edu-${Date.now()}`,
            level: document.getElementById("eduLevel").value,
            major: document.getElementById("eduMajor").value.trim(),
            institution: document.getElementById("eduInst").value.trim(),
            year: document.getElementById("eduYear").value.trim(),
            certNo: document.getElementById("eduCert").value.trim(),
            remarks: document.getElementById("eduRemarks").value.trim(),
          });
        });
        eduForm.reset();
        renderAll();
      });
    }

    const famForm = document.getElementById("famForm");
    if (famForm) {
      famForm.addEventListener("submit", (e) => {
        e.preventDefault();
        updateStaff(getStaffId(), (s) => {
          if (!Array.isArray(s.familyMembers)) s.familyMembers = [];
          s.familyMembers.push({
            id: `fam-${Date.now()}`,
            name: document.getElementById("famName").value.trim(),
            relationship: document.getElementById("famRel").value,
            gender: document.getElementById("famGender").value,
            dob: document.getElementById("famDob").value,
            phone: document.getElementById("famPhone").value.trim(),
            emergency: document.getElementById("famEmergency").value,
          });
        });
        famForm.reset();
        renderAll();
      });
    }

    const workForm = document.getElementById("workHistForm");
    if (workForm) {
      workForm.addEventListener("submit", (e) => {
        e.preventDefault();
        updateStaff(getStaffId(), (s) => {
          if (!Array.isArray(s.workplaceHistory)) s.workplaceHistory = [];
          s.workplaceHistory.push({
            id: `wrk-${Date.now()}`,
            department: document.getElementById("whDept").value.trim(),
            position: document.getElementById("whPos").value.trim(),
            empType: document.getElementById("whType").value,
            startDate: document.getElementById("whStart").value,
            endDate: document.getElementById("whEnd").value,
            remarks: document.getElementById("whRemarks").value.trim(),
          });
        });
        workForm.reset();
        renderAll();
      });
    }
  }

  window.SRPRH_History = { renderAll, bindForms, del };
})();