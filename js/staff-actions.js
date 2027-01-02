/* === js/staff-actions.js (Supabase Delete + Photo Cleanup + Bilingual EN / ខ្មែរ) === */
(function () {
  "use strict";

  const STAFF_KEY = "srprh_staff_v1";
  const LISTS_KEY = "srprh_lists_v1";

  const DEFAULT_DEPARTMENTS = [
    "Administration",
    "HR",
    "Finance",
    "Emergency Department",
    "ICU",
    "Internal Medicine",
    "Surgery",
    "Pediatrics",
    "Obstetrics and Gynecology",
    "Maternity",
    "Laboratory",
    "Radiology / Imaging",
    "Pharmacy",
    "Outpatient (OPD)",
    "Dentistry",
    "Ophthalmology",
    "ENT",
    "Anesthesiology",
  ];

  const DEFAULT_CATEGORIES = [
    "Medical Doctor",
    "Specialist Doctor",
    "Nurse",
    "Midwife",
    "Pharmacist",
    "Laboratory Professional",
    "Radiology Technician",
    "Dentist",
    "Physiotherapist",
    "Administration / Finance",
    "IT / Technical",
    "Support Staff",
  ];

  const GENDER_OPTIONS = [
    { value: "Male", text: "Male / ប្រុស" },
    { value: "Female", text: "Female / ស្រី" },
  ];

  const STATUS_OPTIONS = [
    { value: "Active", text: "Active / កំពុងបម្រើការងារ" },
    { value: "On Leave", text: "On Leave / សម្រាក" },
    { value: "Inactive", text: "Inactive / ផ្អាក" },
    { value: "Resigned", text: "Resigned / លាឈប់" },
    { value: "Retired", text: "Retired / ចូលនិវត្តន៍" },
  ];

  const EMP_TYPE_OPTIONS = [
    { value: "Permanent", text: "Permanent / បុគ្គលិកអចិន្ត្រៃយ៍" },
    { value: "Contract", text: "Contract / បុគ្គលិកកិច្ចសន្យា" },
    { value: "Civil Servant", text: "Civil Servant / បុគ្គលិករដ្ឋ" },
    { value: "Part-time", text: "Part-time / ក្រៅម៉ោង" },
    { value: "Volunteer", text: "Volunteer / ស្ម័គ្រចិត្ត" },
    { value: "បុគ្គលិករដ្ឋ", text: "បុគ្គលិករដ្ឋ" },
    { value: "បុគ្គលិកកិច្ចសន្យា", text: "បុគ្គលិកកិច្ចសន្យា" },
  ];

  function getLists() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(LISTS_KEY) || "{}") || {};
    } catch (e) {}
    return {
      departments: Array.from(new Set(DEFAULT_DEPARTMENTS.concat(saved.departments || []))),
      categories: Array.from(new Set(DEFAULT_CATEGORIES.concat(saved.categories || saved.professions || []))),
      empTypes: EMP_TYPE_OPTIONS.concat(
        (saved.employmentTypes || saved.empTypes || [])
          .filter(function (v) { return !EMP_TYPE_OPTIONS.some(function (o) { return o.value === v; }); })
          .map(function (v) { return { value: v, text: v }; })
      ),
    };
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function readAllStaff() {
    try {
      const raw = JSON.parse(localStorage.getItem(STAFF_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function writeAllStaff(list) {
    localStorage.setItem(STAFF_KEY, JSON.stringify(list));
  }

  function findStaffById(id) {
    return readAllStaff().find(function (s) {
      return String(s.staffId || s.id || "").trim() === String(id).trim();
    });
  }

  function fillSelect(selectEl, options, currentVal) {
    const cur = String(currentVal || "").trim();
    const norm = options.map(function (opt) {
      return typeof opt === "object" ? opt : { value: opt, text: opt };
    });
    if (cur && !norm.some(function (o) { return o.value === cur; })) {
      norm.unshift({ value: cur, text: cur });
    }
    selectEl.innerHTML =
      '<option value="">-- Select / ជ្រើសរើស --</option>' +
      norm
        .map(function (opt) {
          return '<option value="' + esc(opt.value) + '"' + (opt.value === cur ? " selected" : "") + ">" + esc(opt.text) + "</option>";
        })
        .join("");
  }

  function injectStyles() {
    if (document.getElementById("sa-modal-styles")) return;
    const style = document.createElement("style");
    style.id = "sa-modal-styles";
    style.textContent = [
      ".sa-btn-edit{background:#e6f4f1;color:#0f766e;border:1px solid #0d9488;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;margin-right:4px;}",
      ".sa-btn-del{background:#fef2f2;color:#dc2626;border:1px solid #fca5a5;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;}",
      "#esOverlay{position:fixed;inset:0;background:rgba(15,41,66,0.55);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px;font-family:'Inter','Noto Sans Khmer',sans-serif;}",
      "#esBox{background:#fff;border-radius:12px;width:100%;max-width:580px;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,0.25);max-height:92vh;overflow:auto;}",
      ".es-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;}",
      ".es-head h3{margin:0;color:#0f2942;font-size:18px;}",
      ".es-close{background:none;border:none;font-size:22px;cursor:pointer;color:#64748b;}",
      ".es-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}",
      ".es-full{grid-column:1 / -1;}",
      ".es-field label{display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;}",
      ".es-field input,.es-field select{width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;font-size:14px;box-sizing:border-box;background:#fff;font-family:'Inter','Noto Sans Khmer',sans-serif;}",
      ".es-foot{margin-top:16px;display:flex;justify-content:flex-end;gap:8px;}",
      ".es-cancel{background:#fff;border:1px solid #cbd5e1;padding:8px 14px;border-radius:6px;cursor:pointer;font-weight:600;}",
      ".es-save{background:#0d9488;color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-weight:600;}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function createEditModal() {
    if (document.getElementById("esOverlay")) return;
    const div = document.createElement("div");
    div.id = "esOverlay";
    div.innerHTML =
      '<div id="esBox">' +
      '<div class="es-head"><h3 id="esTitle">Edit Staff / កែប្រែព័ត៌មានបុគ្គលិក</h3><button type="button" class="es-close" id="esClose">&times;</button></div>' +
      '<form id="esForm">' +
      '<input type="hidden" id="esStaffId">' +
      '<div class="es-grid">' +
      '<div class="es-field es-full"><label>Full Name (EN) / ឈ្មោះពេញអង់គ្លេស *</label><input type="text" id="esNameEn" required></div>' +
      '<div class="es-field es-full"><label>Full Name (Khmer) / ឈ្មោះពេញខ្មែរ</label><input type="text" id="esNameKh"></div>' +
      '<div class="es-field"><label>Gender / ភេទ</label><select id="esGender"></select></div>' +
      '<div class="es-field"><label>Employment Status / ស្ថានភាពការងារ</label><select id="esStatus"></select></div>' +
      '<div class="es-field"><label>Department / ផ្នែក</label><select id="esDept"></select></div>' +
      '<div class="es-field"><label>Professional Category / ប្រភេទវិជ្ជាជីវៈ</label><select id="esCategory"></select></div>' +
      '<div class="es-field"><label>Employment Type / ប្រភេទបុគ្គលិក</label><select id="esEmpType"></select></div>' +
      '<div class="es-field"><label>Salary Grade / កាំប្រាក់</label><input type="text" id="esSalaryGrade" placeholder="e.g. ក.១.១"></div>' +
      '<div class="es-field es-full"><label>Current Position / តួនាទីបច្ចុប្បន្ន</label><input type="text" id="esPosition"></div>' +
      "</div>" +
      '<div class="es-foot">' +
      '<button type="button" class="es-cancel" id="esCancel">Cancel / បោះបង់</button>' +
      '<button type="submit" class="es-save" id="esSaveBtn">Save Changes / រក្សាទុក</button>' +
      "</div></form></div>";
    document.body.appendChild(div);

    function closeModal() {
      div.style.display = "none";
    }
    document.getElementById("esClose").addEventListener("click", closeModal);
    document.getElementById("esCancel").addEventListener("click", closeModal);
    div.addEventListener("click", function (e) {
      if (e.target === div) closeModal();
    });

    document.getElementById("esForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      const saveBtn = document.getElementById("esSaveBtn");
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving... / កំពុងរក្សាទុក...";

      const id = document.getElementById("esStaffId").value;
      const existing = findStaffById(id) || {};
      const updated = Object.assign({}, existing, {
        staffId: id,
        id: id,
        nameEn: document.getElementById("esNameEn").value.trim(),
        fullName: document.getElementById("esNameEn").value.trim(),
        name: document.getElementById("esNameEn").value.trim(),
        nameKh: document.getElementById("esNameKh").value.trim(),
        fullNameKh: document.getElementById("esNameKh").value.trim(),
        gender: document.getElementById("esGender").value,
        status: document.getElementById("esStatus").value,
        department: document.getElementById("esDept").value,
        category: document.getElementById("esCategory").value,
        profession: document.getElementById("esCategory").value,
        employmentType: document.getElementById("esEmpType").value,
        staffType: document.getElementById("esEmpType").value,
        salaryGrade: document.getElementById("esSalaryGrade").value.trim(),
        position: document.getElementById("esPosition").value.trim(),
      });

      try {
        if (window.SRPRH_DB) {
          await window.SRPRH_DB.saveStaff({
            staff_id: id,
            full_name_en: updated.nameEn || null,
            full_name_kh: updated.nameKh || null,
            gender: updated.gender || null,
            status: updated.status || "Active",
            department: updated.department || null,
            staff_category: updated.category || null,
            staff_type: updated.employmentType || null,
            salary_grade: updated.salaryGrade || null,
            position: updated.position || null,
            updated_at: new Date().toISOString(),
          });
        }
        const all = readAllStaff();
        const idx = all.findIndex(function (s) {
          return String(s.staffId || s.id || "").trim() === String(id).trim();
        });
        if (idx >= 0) all[idx] = updated;
        else all.push(updated);
        writeAllStaff(all);
        closeModal();
        alert("Saved " + id + " successfully! / រក្សាទុកបានជោគជ័យ!");
        window.location.reload();
      } catch (err) {
        alert("Update failed: " + err.message);
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Changes / រក្សាទុក";
      }
    });
  }

  function openEditModal(staffId) {
    const s = findStaffById(staffId);
    if (!s) {
      alert("Staff record not found in local storage.");
      return;
    }
    const lists = getLists();
    document.getElementById("esTitle").textContent = "Edit Staff / កែប្រែបុគ្គលិក — " + staffId;
    document.getElementById("esStaffId").value = staffId;
    document.getElementById("esNameEn").value = s.nameEn || s.fullName || s.name || "";
    document.getElementById("esNameKh").value = s.nameKh || s.fullNameKh || "";
    fillSelect(document.getElementById("esGender"), GENDER_OPTIONS, s.gender || "Male");
    fillSelect(document.getElementById("esStatus"), STATUS_OPTIONS, s.status || "Active");
    fillSelect(document.getElementById("esDept"), lists.departments, s.department || "");
    fillSelect(document.getElementById("esCategory"), lists.categories, s.category || s.profession || "");
    fillSelect(document.getElementById("esEmpType"), lists.empTypes, s.employmentType || s.staffType || "");
    document.getElementById("esSalaryGrade").value = s.salaryGrade || "";
    document.getElementById("esPosition").value = s.position || "";
    document.getElementById("esOverlay").style.display = "flex";
  }

  async function deleteStaff(staffId) {
    if (!confirm("Delete staff " + staffId + "? / តើអ្នកពិតជាចង់លុបបុគ្គលិក " + staffId + " មែនទេ?")) return;
    try {
      if (!window.sb) {
        alert("Supabase is not loaded yet. Please press Ctrl + Shift + R and try again.");
        return;
      }
      // Also remove profile photo from Supabase Storage
      const s = findStaffById(staffId);
      const url = (s && (s.photoUrl || s.PhotoURL || s.photo_url)) || "";
      const fileName = url.split("/profile-photos/")[1]?.split("?")[0];
      if (fileName) await window.sb.storage.from("profile-photos").remove([fileName]);

      const { error } = await window.sb.from("staff").delete().eq("staff_id", staffId);
      if (error) {
        alert("Supabase delete error: " + error.message);
        return;
      }
      const next = readAllStaff().filter(function (x) {
        return String(x.staffId || x.id || "").trim() !== String(staffId).trim();
      });
      writeAllStaff(next);
      window.location.reload();
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  }

  function attachRowButtons() {
    const tables = document.querySelectorAll("table");
    tables.forEach(function (table) {
      const ths = Array.from(table.querySelectorAll("thead th"));
      if (!ths.length) return;
      const hasStatus = ths.some(function (th) { return th.textContent.trim().toUpperCase() === "STATUS"; });
      if (!hasStatus) return;

      const headerRow = table.querySelector("thead tr");
      if (headerRow && !headerRow.querySelector(".sa-th-actions")) {
        const th = document.createElement("th");
        th.className = "sa-th-actions";
        th.textContent = "ACTIONS";
        headerRow.appendChild(th);
      }

      table.querySelectorAll("tbody tr").forEach(function (tr) {
        if (tr.querySelector(".sa-td-actions")) return;
        const firstCell = tr.querySelector("td");
        if (!firstCell) return;
        const staffId = firstCell.textContent.trim();
        if (!staffId) return;

        const td = document.createElement("td");
        td.className = "sa-td-actions";
        td.style.whiteSpace = "nowrap";
        td.innerHTML =
          '<button type="button" class="sa-btn-edit" data-id="' + esc(staffId) + '">Edit / កែ</button>' +
          '<button type="button" class="sa-btn-del" data-id="' + esc(staffId) + '">Delete / លុប</button>';
        tr.appendChild(td);

        td.querySelector(".sa-btn-edit").addEventListener("click", function () {
          window.location.href = "staff-profile.html?id=" + encodeURIComponent(staffId);
        });
        td.querySelector(".sa-btn-del").addEventListener("click", function () {
          deleteStaff(staffId);
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    injectStyles();
    createEditModal();
    setTimeout(attachRowButtons, 300);
    setTimeout(attachRowButtons, 1000);
  });
})();
