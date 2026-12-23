/* ==========================================================================
   SRPRH Direct Edit & Deactivate Staff Buttons (js/staff-actions.js)
   Adds Edit & Deactivate buttons directly to the index.html staff table.
   Saves directly to Google Sheets via StaffCloud (with RBAC role checks).
   ========================================================================== */
(function () {
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getRole() {
    try {
      const raw =
        sessionStorage.getItem("srprh_session_user_v1") ||
        localStorage.getItem("srprh_session_user_v1");
      const u = raw ? JSON.parse(raw) : {};
      return String(u.role || u.Role || u.roleName || u.RoleName || "")
        .trim()
        .toLowerCase();
    } catch (_) {
      return "";
    }
  }

  function canEdit() {
    const r = getRole();
    return (
      r.includes("super admin") ||
      r.includes("hr administrator") ||
      r.includes("hr staff")
    );
  }

  function canDeactivate() {
    const r = getRole();
    return r.includes("super admin") || r.includes("hr administrator");
  }

  function loadLocalStaff() {
    try {
      const raw = localStorage.getItem("srprh_staff_v1");
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function findStaffById(id) {
    const key = String(id || "").trim().toLowerCase();
    return loadLocalStaff().find(
      (s) => String(s.id || s.staffId || "").trim().toLowerCase() === key
    );
  }

  function saveLocalUpdate(updated) {
    const list = loadLocalStaff();
    const key = String(updated.staffId || updated.id || "").trim().toLowerCase();
    const idx = list.findIndex(
      (s) => String(s.id || s.staffId || "").trim().toLowerCase() === key
    );
    if (idx >= 0) {
      list[idx] = Object.assign({}, list[idx], updated);
      localStorage.setItem("srprh_staff_v1", JSON.stringify(list));
    }
  }

  function createEditModal() {
    if (document.getElementById("srprhEditStaffModal")) return;
    const div = document.createElement("div");
    div.innerHTML = `
      <div id="srprhEditStaffModal" style="display:none;position:fixed;inset:0;background:rgba(15,41,66,0.55);z-index:2500;align-items:center;justify-content:center;padding:16px;">
        <div style="background:#fff;border-radius:12px;max-width:520px;width:100%;max-height:90vh;overflow-y:auto;padding:22px;box-shadow:0 12px 32px rgba(0,0,0,0.22);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3 style="margin:0;color:#0f2942;">Edit Staff — <span id="esIdLabel"></span></h3>
            <button type="button" id="esCloseBtn" style="background:none;border:none;font-size:22px;cursor:pointer;color:#64748b;">&times;</button>
          </div>
          <form id="esForm" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <input type="hidden" id="esStaffId" />
            <div style="grid-column:1 / -1;">
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Full Name *</label>
              <input id="esFullName" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;" />
            </div>
            <div style="grid-column:1 / -1;">
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Khmer Name</label>
              <input id="esNameKh" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;" />
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Gender</label>
              <select id="esGender" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Status</label>
              <select id="esStatus" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Department</label>
              <input id="esDepartment" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;" />
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Category</label>
              <input id="esCategory" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;" />
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Employment Type</label>
              <select id="esEmpType" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;">
                <option value="បុគ្គលិករដ្ឋ">បុគ្គលិករដ្ឋ</option>
                <option value="បុគ្គលិកកិច្ចសន្យា">បុគ្គលិកកិច្ចសន្យា</option>
                <option value="Permanent">Permanent</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Salary Grade (កាំប្រាក់)</label>
              <input id="esSalaryGrade" placeholder="e.g. ក.១.១" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;" />
            </div>
            <div style="grid-column:1 / -1;">
              <label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Position</label>
              <input id="esPosition" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;" />
            </div>
            <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" id="esCancelBtn" style="padding:8px 14px;border:1px solid #cbd5e1;background:#fff;border-radius:8px;cursor:pointer;">Cancel</button>
              <button type="submit" id="esSaveBtn" style="padding:8px 16px;border:none;background:#0d9488;color:#fff;border-radius:8px;cursor:pointer;font-weight:600;">Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(div);

    const closeModal = () => {
      document.getElementById("srprhEditStaffModal").style.display = "none";
    };
    document.getElementById("esCloseBtn").addEventListener("click", closeModal);
    document.getElementById("esCancelBtn").addEventListener("click", closeModal);

    document.getElementById("esForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const saveBtn = document.getElementById("esSaveBtn");
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving...";

      const updated = {
        id: document.getElementById("esStaffId").value,
        staffId: document.getElementById("esStaffId").value,
        fullName: document.getElementById("esFullName").value.trim(),
        name: document.getElementById("esFullName").value.trim(),
        nameKh: document.getElementById("esNameKh").value.trim(),
        gender: document.getElementById("esGender").value,
        status: document.getElementById("esStatus").value,
        department: document.getElementById("esDepartment").value.trim(),
        category: document.getElementById("esCategory").value.trim(),
        staffCategory: document.getElementById("esCategory").value.trim(),
        employmentType: document.getElementById("esEmpType").value,
        staffType: document.getElementById("esEmpType").value,
        salaryGrade: document.getElementById("esSalaryGrade").value.trim(),
        position: document.getElementById("esPosition").value.trim(),
      };

      try {
        if (window.StaffCloud) {
          await StaffCloud.update(updated);
        }
        saveLocalUpdate(updated);
        closeModal();
        alert(`Updated ${updated.staffId} successfully!`);
        window.location.reload();
      } catch (err) {
        alert("Update failed: " + err.message);
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Changes";
      }
    });
  }

  function openEditModal(staffId) {
    const s = findStaffById(staffId) || { id: staffId, staffId };
    document.getElementById("esIdLabel").textContent = staffId;
    document.getElementById("esStaffId").value = staffId;
    document.getElementById("esFullName").value = s.fullName || s.name || "";
    document.getElementById("esNameKh").value = s.nameKh || "";
    document.getElementById("esGender").value = s.gender || "Male";
    document.getElementById("esStatus").value = s.status || "Active";
    document.getElementById("esDepartment").value = s.department || "";
    document.getElementById("esCategory").value = s.category || s.staffCategory || "";
    document.getElementById("esEmpType").value = s.employmentType || s.staffType || "បុគ្គលិករដ្ឋ";
    document.getElementById("esSalaryGrade").value = s.salaryGrade || "";
    document.getElementById("esPosition").value = s.position || "";
    document.getElementById("srprhEditStaffModal").style.display = "flex";
  }

  async function deactivateStaff(staffId) {
    if (!confirm(`Deactivate staff ${staffId}? Their status will be changed to Inactive.`)) {
      return;
    }
    try {
      if (window.StaffCloud) {
        await StaffCloud.deactivate(staffId);
      }
      saveLocalUpdate({ id: staffId, staffId, status: "Inactive" });
      alert(`Staff ${staffId} marked Inactive.`);
      window.location.reload();
    } catch (err) {
      alert("Deactivate failed: " + err.message);
    }
  }

  function enhanceTable() {
    if (!canEdit()) return;
    const table = document.querySelector("table");
    if (!table) return;

    const headRow = table.querySelector("thead tr");
    if (headRow && !headRow.querySelector("th.srprh-act-col")) {
      const th = document.createElement("th");
      th.className = "srprh-act-col";
      th.style.textAlign = "right";
      th.textContent = "ACTIONS";
      headRow.appendChild(th);
    }

    const rows = table.querySelectorAll("tbody tr");
    rows.forEach((tr) => {
      if (tr.querySelector("td.srprh-act-cell")) return;
      const firstCell = tr.querySelector("td");
      if (!firstCell) return;
      const staffId = firstCell.textContent.trim();
      if (!staffId) return;

      const td = document.createElement("td");
      td.className = "srprh-act-cell";
      td.style.cssText = "text-align:right;white-space:nowrap;";
      td.innerHTML = `
        <button type="button" data-srprh-edit="${esc(staffId)}" title="Edit" style="padding:5px 9px;margin-right:4px;border:1px solid #0d9488;background:#fff;color:#0d9488;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        ${
          canDeactivate()
            ? `<button type="button" data-srprh-del="${esc(staffId)}" title="Deactivate" style="padding:5px 9px;border:1px solid #dc2626;background:#fff;color:#dc2626;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;">
                <i class="fa-solid fa-user-slash"></i>
              </button>`
            : ""
        }
      `;
      tr.appendChild(td);
    });
  }

  function init() {
    createEditModal();
    enhanceTable();

    document.addEventListener("click", (e) => {
      const editBtn = e.target.closest("button[data-srprh-edit]");
      if (editBtn) {
        e.preventDefault();
        openEditModal(editBtn.getAttribute("data-srprh-edit"));
        return;
      }
      const delBtn = e.target.closest("button[data-srprh-del]");
      if (delBtn) {
        e.preventDefault();
        deactivateStaff(delBtn.getAttribute("data-srprh-del"));
      }
    });

    const tbody = document.querySelector("table tbody");
    if (tbody) {
      new MutationObserver(() => enhanceTable()).observe(tbody, { childList: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();