/* === js/profile-sheets.js (Supabase Edition — Zero-Flash Photo Loading) === */
(function () {
  "use strict";

  const OVERVIEW_PERSONAL_FIELDS = [
    { key: "staffId", label: "Staff ID / អត្តលេខ", type: "text", readonly: true },
    {
      key: "gender",
      label: "Gender / ភេទ",
      type: "select",
      options: [
        { value: "Male", text: "Male / ប្រុស" },
        { value: "Female", text: "Female / ស្រី" },
      ],
    },
    { key: "firstNameEn", label: "First Name (EN) / នាមខ្លួន", type: "text" },
    { key: "lastNameEn", label: "Last Name (EN) / នាមត្រកូល", type: "text" },
    { key: "nameKh", label: "Full Name (Khmer) / ឈ្មោះពេញខ្មែរ", type: "text" },
    { key: "dob", label: "Date of Birth / ថ្ងៃខែឆ្នាំកំណើត", type: "date" },
    { key: "nationalId", label: "National ID / អត្តសញ្ញាណប័ណ្ណ", type: "text" },
    { key: "phone", label: "Phone Number / លេខទូរស័ព្ទ", type: "text" },
    { key: "email", label: "Email Address / អ៊ីមែល", type: "email" },
    { key: "placeOfBirth", label: "Place of Birth / ទីកន្លែងកំណើត", type: "text" },
    { key: "address", label: "Current Address / អាសយដ្ឋានបច្ចុប្បន្ន", type: "text" },
    {
      key: "maritalStatus",
      label: "Marital Status / ស្ថានភាពគ្រួសារ",
      type: "select",
      options: [
        { value: "Single", text: "Single / នៅលីវ" },
        { value: "Married", text: "Married / រៀបការហើយ" },
        { value: "Divorced", text: "Divorced / លែងលះ" },
        { value: "Widowed", text: "Widowed / មេម៉ាយ / ពោះម៉ាយ" },
      ],
    },
  ];

  const OVERVIEW_WORKPLACE_FIELDS = [
    {
      key: "category",
      label: "Professional Category / ប្រភេទវិជ្ជាជីវៈ",
      type: "select",
      options: [
        "Medical Doctor",
        "Specialist Doctor",
        "Nurse",
        "Midwife",
        "Pharmacist",
        "Medical Laboratory Professional",
        "Medical Imaging Professional",
        "Dentist",
        "Physiotherapist",
        "Administration",
        "Finance",
        "Technical Staff",
        "Support Staff",
      ],
    },
    { key: "specialty", label: "Specialty / ជំនាញឯកទេស", type: "text" },
    {
      key: "department",
      label: "Department / ផ្នែក",
      type: "select",
      options: [
        "Administration",
        "Administration & HR",
        "HR",
        "Finance",
        "Emergency Department",
        "Intensive Care Unit",
        "Internal Medicine",
        "Surgery",
        "Pediatrics",
        "Obstetrics and Gynecology",
        "Dialysis Unit",
        "Laboratory",
        "Medical Imaging",
        "Pharmacy",
        "Outpatient Department",
        "Operating Theatre",
        "Hearth Center",
      ],
    },
    { key: "position", label: "Current Position / តួនាទីបច្ចុប្បន្ន", type: "text" },
    {
      key: "employmentType",
      label: "Employment Type / ប្រភេទបុគ្គលិក",
      type: "select",
      options: [
        { value: "Permanent", text: "Permanent / បុគ្គលិកអចិន្ត្រៃយ៍" },
        { value: "Contract", text: "Contract / បុគ្គលិកកិច្ចសន្យា" },
        { value: "Civil Servant", text: "Civil Servant / បុគ្គលិករដ្ឋ" },
        { value: "Temporary", text: "Temporary / បណ្ដោះអាសន្ន" },
        { value: "Part-time", text: "Part-time / ក្រៅម៉ោង" },
        { value: "Volunteer", text: "Volunteer / ស្ម័គ្រចិត្ត" },
      ],
    },
    { key: "salaryGrade", label: "Salary Grade / កាំប្រាក់", type: "text" },
    { key: "salaryGradeDate", label: "Salary Grade Date / កាលបរិច្ឆេទទទួលកាំប្រាក់", type: "date" },
    { key: "startDate", label: "Start Date / ថ្ងៃចូលបម្រើការងារ", type: "date" },
    {
      key: "status",
      label: "Employment Status / ស្ថានភាពការងារ",
      type: "select",
      options: [
        { value: "Active", text: "Active / កំពុងបម្រើការងារ" },
        { value: "On Leave", text: "On Leave / សម្រាក" },
        { value: "Inactive", text: "Inactive / ផ្អាក" },
        { value: "Resigned", text: "Resigned / លាឈប់" },
        { value: "Retired", text: "Retired / ចូលនិវត្តន៍" },
      ],
    },
    { key: "workPhone", label: "Workplace Phone / ទូរស័ព្ទកន្លែងធ្វើការ", type: "text" },
    { key: "supervisor", label: "Supervisor / ប្រធានផ្នែក", type: "text" },
    { key: "HospitalStaffID", label: "Hospital Staff ID / អត្តលេខមន្ត្រី", type: "text" },
  ];

  function getStaffId() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id") || params.get("staffId") || "";
  }

  function esc(val) {
    return String(val == null ? "" : val).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getLocalStaff(staffId) {
    try {
      const all = JSON.parse(localStorage.getItem("srprh_staff_v1") || "[]");
      return all.find((s) => String(s.staffId || s.id || "").trim() === String(staffId).trim()) || {};
    } catch (e) { return {}; }
  }

  function withCacheBust(url) {
    if (!url) return "";
    const base = url.split("?")[0];
    return base + "?v=" + Date.now();
  }

  function updateLocalPhotoCache(staffId, photoUrl) {
    try {
      const all = JSON.parse(localStorage.getItem("srprh_staff_v1") || "[]");
      let changed = false;
      all.forEach((s) => {
        if (String(s.staffId || s.id || "").trim() === String(staffId).trim()) {
          s.photoUrl = photoUrl;
          s.photo_url = photoUrl;
          s.PhotoURL = photoUrl;
          changed = true;
        }
      });
      if (changed) localStorage.setItem("srprh_staff_v1", JSON.stringify(all));
    } catch (e) {}
  }

  function updateTopAvatar(photoUrl) {
    if (!photoUrl) return;
    const avatar = document.querySelector(".profile-avatar-lg, .profile-avatar, .avatar-lg, .avatar, #profileAvatar");
    if (!avatar) return;
    const existingImg = avatar.querySelector("img");
    if (existingImg && existingImg.getAttribute("src") === photoUrl) return;
    avatar.innerHTML = '<img src="' + esc(photoUrl) + '" alt="Profile" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;" />';
    avatar.style.overflow = "hidden";
    avatar.style.padding = "0";
  }

  function hidePersonalAndWorkplaceTabs() {
    document.querySelectorAll("button, a").forEach((el) => {
      const txt = el.textContent.trim().toLowerCase();
      const dt = (el.getAttribute("data-tab") || el.getAttribute("data-target") || "").toLowerCase();
      if (txt === "personal" || txt === "workplace" || dt === "personal" || dt === "workplace" || dt === "tab-personal" || dt === "tab-workplace") {
        if (el.closest(".tabs, .tab-bar, .tab-buttons, .profile-tabs, [role='tablist']") || dt) el.style.display = "none";
      }
    });
  }

  function buildFieldHtml(f, val, groupPrefix) {
    const v = val == null ? "" : String(val).trim();
    const attr = 'data-group="' + (groupPrefix || "list") + '" data-key="' + f.key + '"';
    if (f.type === "select" && Array.isArray(f.options)) {
      const optList = f.options.slice();
      if (v && !optList.some((o) => (typeof o === "object" ? o.value : o) === v)) optList.unshift(v);
      const opts = ['<option value="">-- Select / ជ្រើសរើស --</option>']
        .concat(optList.map((opt) => {
          const ov = typeof opt === "object" ? opt.value : opt;
          const ot = typeof opt === "object" ? opt.text : opt;
          return '<option value="' + esc(ov) + '"' + (ov === v ? " selected" : "") + ">" + esc(ot) + "</option>";
        }))
        .join("");
      return '<div class="ps-field"><label>' + esc(f.label) + "</label><select " + attr + ">" + opts + "</select></div>";
    }
    const ro = f.readonly ? " readonly style='background:#f1f5f9;'" : "";
    return '<div class="ps-field"><label>' + esc(f.label) + '</label><input type="' + f.type + '" ' + attr + ' value="' + esc(v) + '"' + ro + "></div>";
  }

  function injectStyles() {
    if (document.getElementById("ps-inline-styles")) return;
    const style = document.createElement("style");
    style.id = "ps-inline-styles";
    style.textContent = [
      ".ps-box{margin-top:8px;padding:18px;border:1px solid #e2e8f0;border-radius:10px;background:#fff;font-family:'Inter','Noto Sans Khmer',sans-serif;}",
      ".ps-title{font-size:16px;font-weight:700;color:#0f2942;margin:0 0 12px 0;display:flex;align-items:center;gap:8px;}",
      ".ps-subtitle{font-size:14px;font-weight:700;color:#0d9488;margin:16px 0 10px 0;padding-top:12px;border-top:1px solid #e2e8f0;}",
      ".ps-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;}",
      ".ps-field label{display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;}",
      ".ps-field input,.ps-field select{width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;font-size:14px;box-sizing:border-box;background:#fff;font-family:'Inter','Noto Sans Khmer',sans-serif;}",
      ".ps-actions{margin-top:16px;display:flex;gap:8px;justify-content:flex-start;flex-wrap:wrap;}",
      ".ps-btn{background:#0d9488;color:#fff;border:none;padding:9px 18px;border-radius:6px;cursor:pointer;font-weight:600;font-size:13px;}",
      ".ps-btn:hover{background:#0f766e;}",
      ".ps-status{font-size:12px;margin-top:8px;color:#0f766e;}",
      ".ps-hidden-legacy{display:none !important;}",
      ".ps-photo-row{display:flex;align-items:center;gap:16px;margin-bottom:16px;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;flex-wrap:wrap;}",
      ".ps-photo-preview{width:76px;height:76px;border-radius:50%;overflow:hidden;background:#e2e8f0;display:flex;align-items:center;justify-content:center;font-size:28px;color:#64748b;flex-shrink:0;}",
      ".ps-photo-preview img{width:100%;height:100%;object-fit:cover;}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function renderCombinedOverview(staffId, dbRow) {
    const panel = document.getElementById("tab-overview");
    if (!panel) return;

    Array.from(panel.children).forEach((child) => {
      if (!child.classList.contains("ps-mount")) child.classList.add("ps-hidden-legacy");
    });

    let holder = panel.querySelector(".ps-mount");
    if (!holder) {
      holder = document.createElement("div");
      holder.className = "ps-mount";
      panel.appendChild(holder);
    }

    const s = dbRow || getLocalStaff(staffId);
    const fullName = String(s.full_name_en || s.nameEn || s.fullName || "").trim();
    const parts = fullName ? fullName.split(/\s+/) : [];
    let currentPhotoUrl = s.photo_url || s.PhotoURL || s.photoUrl || "";
    if (dbRow && currentPhotoUrl) {
      updateLocalPhotoCache(staffId, currentPhotoUrl);
    }
    updateTopAvatar(currentPhotoUrl);

    const pData = {
      staffId: staffId,
      gender: s.gender || s.Gender || "",
      firstNameEn: s.first_name_en || s.firstNameEn || parts[0] || "",
      lastNameEn: s.last_name_en || s.lastNameEn || parts.slice(1).join(" ") || "",
      nameKh: s.full_name_kh || s.nameKh || s.NameKh || "",
      dob: s.date_of_birth || s.dob || s.DateOfBirth || "",
      nationalId: s.national_id || s.nationalId || s.NationalID || "",
      phone: s.phone || s.Phone || "",
      email: s.email || s.Email || "",
      placeOfBirth: s.place_of_birth || s.placeOfBirth || s.PlaceOfBirth || "",
      address: s.current_address || s.address || s.CurrentAddress || "",
      maritalStatus: s.marital_status || s.maritalStatus || s.MaritalStatus || "",
    };

    const wData = {
      category: s.staff_category || s.category || s.StaffCategory || "",
      specialty: s.specialty || s.Specialty || "",
      department: s.department || s.Department || "",
      position: s.position || s.Position || "",
      employmentType: s.staff_type || s.employmentType || s.StaffType || "",
      salaryGrade: s.salary_grade || s.salaryGrade || s.SalaryGrade || "",
      salaryGradeDate: s.salary_grade_date || s.salaryGradeDate || s.SalaryGradeDate || "",
      startDate: s.start_date || s.startDate || s.StartDate || "",
      status: s.status || s.Status || "Active",
      workPhone: s.work_phone || s.workPhone || s.WorkPhone || "",
      supervisor: s.supervisor || s.Supervisor || "",
      HospitalStaffID: s.hospital_staff_id || s.HospitalStaffID || s.hospitalStaffId || "",
    };

    const personalHtml = OVERVIEW_PERSONAL_FIELDS.map((f) => buildFieldHtml(f, pData[f.key] || "", "personal")).join("");
    const workplaceHtml = OVERVIEW_WORKPLACE_FIELDS.map((f) => buildFieldHtml(f, wData[f.key] || "", "workplace")).join("");

    holder.innerHTML =
      '<div class="ps-box">' +
      '<h4 class="ps-title"><i class="fa-solid fa-id-card"></i> Section 1: Basic & Personal Information / ព័ត៌មានផ្ទាល់ខ្លួន</h4>' +
      '<div class="ps-photo-row">' +
      '<div class="ps-photo-preview" id="psPhotoPreview">' +
      (currentPhotoUrl ? '<img src="' + esc(currentPhotoUrl) + '" alt="Profile Photo" />' : '<i class="fa-regular fa-user"></i>') +
      "</div>" +
      "<div>" +
      '<label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Profile Photo / រូបថតផ្ទាល់ខ្លួន (Supabase Storage)</label>' +
      '<input type="file" id="psPhotoInput" accept="image/*" style="font-size:13px;" />' +
      '<div class="ps-status" id="psPhotoStatus"></div>' +
      "</div></div>" +
      '<form id="psOverviewForm">' +
      '<div class="ps-grid">' + personalHtml + "</div>" +
      '<h4 class="ps-subtitle"><i class="fa-solid fa-briefcase-medical"></i> Section 2: Workplace Information / ព័ត៌មានកន្លែងធ្វើការ</h4>' +
      '<div class="ps-grid">' + workplaceHtml + "</div>" +
      '<div class="ps-actions"><button type="submit" class="ps-btn">Save / រក្សាទុក</button></div>' +
      '<div class="ps-status" id="psOverviewStatus"></div>' +
      "</form></div>";

    const photoInput = document.getElementById("psPhotoInput");
    const photoPreview = document.getElementById("psPhotoPreview");
    const photoStatus = document.getElementById("psPhotoStatus");

    photoInput.addEventListener("change", async () => {
      const file = photoInput.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        photoStatus.textContent = "Image must be smaller than 2 MB.";
        return;
      }
      photoStatus.textContent = "Uploading to Supabase... / កំពុងបញ្ចូល...";
      try {
        const photoUrl = await window.SRPRH_DB.uploadPhoto(staffId, file);
        const freshUrl = withCacheBust(photoUrl);
        currentPhotoUrl = freshUrl;
        updateLocalPhotoCache(staffId, freshUrl);
        await window.sb.from("staff").update({ photo_url: freshUrl, updated_at: new Date().toISOString() }).eq("staff_id", staffId);
        photoPreview.innerHTML = '<img src="' + esc(freshUrl) + '" alt="Profile Photo" />';
        updateTopAvatar(freshUrl);
        photoStatus.textContent = "Photo saved to Supabase! / រក្សាទុករូបថតបានជោគជ័យ!";
      } catch (err) {
        photoStatus.textContent = "Upload error: " + (err.message || err);
      }
    });

    const form = document.getElementById("psOverviewForm");
    const statusEl = document.getElementById("psOverviewStatus");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const p = {};
      const w = {};
      form.querySelectorAll("[data-group='personal']").forEach((el) => { p[el.getAttribute("data-key")] = el.value.trim(); });
      form.querySelectorAll("[data-group='workplace']").forEach((el) => { w[el.getAttribute("data-key")] = el.value.trim(); });

      const fullEn = [p.firstNameEn, p.lastNameEn].filter(Boolean).join(" ").trim();
      const row = {
        staff_id: staffId,
        first_name_en: p.firstNameEn || null,
        last_name_en: p.lastNameEn || null,
        full_name_en: fullEn || null,
        full_name_kh: p.nameKh || null,
        gender: p.gender || null,
        date_of_birth: p.dob || null,
        national_id: p.nationalId || null,
        phone: p.phone || null,
        email: p.email || null,
        place_of_birth: p.placeOfBirth || null,
        current_address: p.address || null,
        marital_status: p.maritalStatus || null,
        staff_category: w.category || null,
        specialty: w.specialty || null,
        department: w.department || null,
        position: w.position || null,
        staff_type: w.employmentType || null,
        salary_grade: w.salaryGrade || null,
        salary_grade_date: w.salaryGradeDate || null,
        start_date: w.startDate || null,
        status: w.status || "Active",
        work_phone: w.workPhone || null,
        supervisor: w.supervisor || null,
        hospital_staff_id: w.HospitalStaffID || null,
        photo_url: currentPhotoUrl || null,
        updated_at: new Date().toISOString(),
      };

      statusEl.textContent = "Saving to Supabase... / កំពុងរក្សាទុក...";
      try {
        await window.SRPRH_DB.saveStaff(row);
        if (currentPhotoUrl) updateLocalPhotoCache(staffId, currentPhotoUrl);
        statusEl.textContent = "Saved to Supabase! / រក្សាទុកបានជោគជ័យ!";
      } catch (err) {
        statusEl.textContent = "Error: " + (err.message || err);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const staffId = getStaffId();
    if (!staffId) return;
    injectStyles();
    hidePersonalAndWorkplaceTabs();
    renderCombinedOverview(staffId, null);

    if (window.SRPRH_DB) {
      try {
        const dd = await window.SRPRH_DB.getDropdowns();
        if (dd.categories.length) {
          const cf = OVERVIEW_WORKPLACE_FIELDS.find((f) => f.key === "category");
          if (cf) cf.options = dd.categories;
        }
        if (dd.departments.length) {
          const df = OVERVIEW_WORKPLACE_FIELDS.find((f) => f.key === "department");
          if (df) df.options = dd.departments;
        }
        const { data } = await window.sb.from("staff").select("*").eq("staff_id", staffId).maybeSingle();
        if (data) renderCombinedOverview(staffId, data);
      } catch (err) {
        console.warn("Supabase profile load error:", err.message);
      }
    }
  });
})();
