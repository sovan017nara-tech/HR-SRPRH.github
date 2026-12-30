/* === js/profile-sheets.js (Single Staff Tab + Top Avatar .profile-avatar-lg + Photo Upload + HospitalStaffID + SalaryGradeDate + DropdownLists + 5 List Tabs) === */
(function () {
  "use strict";

  const API_URL =
    window.GAS_API_URL ||
    "https://script.google.com/macros/s/AKfycbyk9hX-_feiembom4DQdB7C8VQdZW_Twt4-7Q_ehxldRJxIl8wihU4I2t3lC8RhZdtgGQ/exec";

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
        "Laboratory Professional",
        "Radiology Technician",
        "Dentist",
        "Physiotherapist",
        "Administration / Finance",
        "IT / Technical",
        "Support Staff",
      ],
    },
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
        { value: "បុគ្គលិករដ្ឋ", text: "បុគ្គលិករដ្ឋ" },
        { value: "បុគ្គលិកកិច្ចសន្យា", text: "បុគ្គលិកកិច្ចសន្យា" },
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

  const LIST_SECTIONS = {
    education: {
      panelIds: ["tab-education"],
      title: "Education Background / ប្រវត្តិការសិក្សា",
      fields: [
        {
          key: "degree",
          label: "Education Level * / កម្រិតវប្បធម៌",
          type: "select",
          options: [
            "High School / មធ្យមសិក្សា",
            "Certificate / Diploma / វិញ្ញាបនបត្រ",
            "Associate Degree (បរិញ្ញាបត្ររង)",
            "Bachelor's Degree (បរិញ្ញាបត្រ)",
            "Master's Degree (បរិញ្ញាបត្រជាន់ខ្ពស់)",
            "Specialist / Residency / ឯកទេស",
            "Doctorate / PhD (បណ្ឌិត)",
            "Other / ផ្សេងៗ",
          ],
        },
        { key: "major", label: "Major / Field / ជំនាញ", type: "text" },
        { key: "institution", label: "Institution * / គ្រឹះស្ថានសិក្សា", type: "text" },
        { key: "year", label: "Grad Year / ឆ្នាំបញ្ចប់", type: "text" },
        { key: "certNo", label: "Certificate No. / លេខសញ្ញាបត្រ", type: "text" },
        { key: "remarks", label: "Remarks / កំណត់សម្គាល់", type: "text" },
      ],
    },
    family: {
      panelIds: ["tab-family"],
      title: "Family Information / ព័ត៌មានគ្រួសារ",
      fields: [
        { key: "name", label: "Full Name / ឈ្មោះពេញ", type: "text" },
        {
          key: "relationship",
          label: "Relationship / ទំនាក់ទំនង",
          type: "select",
          options: [
            { value: "Spouse", text: "Spouse / ប្តី / ប្រពន្ធ" },
            { value: "Child", text: "Child / កូន" },
            { value: "Parent", text: "Parent / ឪពុកម្តាយ" },
            { value: "Sibling", text: "Sibling / បងប្អូន" },
            { value: "Other", text: "Other / ផ្សេងៗ" },
          ],
        },
        { key: "dob", label: "Date of Birth / ថ្ងៃខែឆ្នាំកំណើត", type: "date" },
        { key: "occupation", label: "Occupation / មុខរបរ", type: "text" },
        { key: "phone", label: "Phone / លេខទូរស័ព្ទ", type: "text" },
      ],
    },
    workHistory: {
      panelIds: ["tab-work-history", "tab-workhistory", "tab-history", "tab-workplace-history"],
      headingMatch: "workplace history",
      title: "Work History / ប្រវត្តិការងារ",
      fields: [
        { key: "organization", label: "Organization / ផ្នែក ឬស្ថាប័ន *", type: "text" },
        { key: "position", label: "Position / តួនាទី *", type: "text" },
        { key: "from", label: "From / ចាប់ពីថ្ងៃ", type: "date" },
        { key: "to", label: "To / ដល់ថ្ងៃ", type: "date" },
      ],
    },
    training: {
      panelIds: ["tab-training"],
      title: "Training & CPD / វគ្គបណ្តុះបណ្តាល",
      fields: [
        { key: "course", label: "Course / វគ្គសិក្សា", type: "text" },
        { key: "provider", label: "Provider / ស្ថាប័នរៀបចំ", type: "text" },
        { key: "date", label: "Completion Date / ថ្ងៃបញ្ចប់", type: "date" },
        { key: "credits", label: "CPD Credits / ពិន្ទុ ឬម៉ោង", type: "text" },
      ],
    },
    licenses: {
      panelIds: ["tab-licenses"],
      title: "Professional Licenses / អាជ្ញាប័ណ្ណវិជ្ជាជីវៈ",
      fields: [
        { key: "licenseNo", label: "License No. / លេខអាជ្ញាប័ណ្ណ", type: "text" },
        { key: "authority", label: "Authority / ស្ថាប័នចេញ", type: "text" },
        { key: "issueDate", label: "Issue Date / ថ្ងៃចេញ", type: "date" },
        { key: "expiryDate", label: "Expiry Date / ថ្ងៃផុតកំណត់", type: "date" },
      ],
    },
  };

  function getStaffId() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id") || params.get("staffId") || "";
  }

  function getToken() {
    try { return sessionStorage.getItem("srprh_session_token_v1") || ""; } catch (e) { return ""; }
  }

  function esc(val) {
    return String(val == null ? "" : val).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getLocalStaff(staffId) {
    try {
      const all = JSON.parse(localStorage.getItem("srprh_staff_v1") || "[]");
      return all.find(function (s) { return String(s.staffId || s.id || "").trim() === String(staffId).trim(); }) || {};
    } catch (e) {
      return {};
    }
  }

  function updateTopAvatar(photoUrl) {
    if (!photoUrl) return;
    const avatar = document.querySelector(".profile-avatar-lg, .profile-avatar, .avatar-lg, .avatar, #profileAvatar");
    if (avatar) {
      avatar.innerHTML = '<img src="' + esc(photoUrl) + '" alt="Profile" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />';
      avatar.style.overflow = "hidden";
      avatar.style.padding = "0";
    }
  }

  function hidePersonalAndWorkplaceTabs() {
    document.querySelectorAll("button, a").forEach(function (el) {
      const txt = el.textContent.trim().toLowerCase();
      const dt = (el.getAttribute("data-tab") || el.getAttribute("data-target") || "").toLowerCase();
      if (txt === "personal" || txt === "workplace" || dt === "personal" || dt === "workplace" || dt === "tab-personal" || dt === "tab-workplace") {
        if (el.closest(".tabs, .tab-bar, .tab-buttons, .profile-tabs, [role='tablist']") || dt) el.style.display = "none";
      }
    });
  }

  function findPanel(panelIds, headingMatch) {
    for (let i = 0; i < panelIds.length; i++) {
      const el = document.getElementById(panelIds[i]);
      if (el) return el;
    }
    if (headingMatch) {
      const headings = document.querySelectorAll("h2, h3, h4");
      for (let i = 0; i < headings.length; i++) {
        if (headings[i].textContent.toLowerCase().includes(headingMatch)) {
          return headings[i].closest("[id^='tab-'], .tab-pane, .tab-content, .card, section") || headings[i].parentElement;
        }
      }
    }
    return null;
  }

  function buildFieldHtml(f, val, groupPrefix) {
    const v = val == null ? "" : String(val).trim();
    const attr = 'data-group="' + (groupPrefix || "list") + '" data-key="' + f.key + '"';
    if (f.type === "select" && Array.isArray(f.options)) {
      const optList = f.options.slice();
      if (v && !optList.some(function (o) { return (typeof o === "object" ? o.value : o) === v; })) optList.unshift(v);
      const opts = ['<option value="">-- Select / ជ្រើសរើស --</option>']
        .concat(optList.map(function (opt) {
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

  async function callApi(action, payload) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ action: action, token: getToken() }, payload || {})),
    });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error("Invalid server response / ការឆ្លើយតបមិនត្រឹមត្រូវ"); }
    if (!data.ok) throw new Error(data.error || "Request failed / បរាជ័យ");
    return data;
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
      ".ps-btn-cancel{background:#64748b;color:#fff;border:none;padding:9px 14px;border-radius:6px;cursor:pointer;font-weight:600;font-size:13px;display:none;}",
      ".ps-btn-edit{background:#2563eb;color:#fff;border:none;padding:4px 10px;border-radius:5px;cursor:pointer;font-size:12px;margin-right:4px;}",
      ".ps-btn-del{background:#dc2626;color:#fff;border:none;padding:4px 10px;border-radius:5px;cursor:pointer;font-size:12px;}",
      ".ps-table{width:100%;border-collapse:collapse;margin-top:14px;background:#fff;font-size:13px;}",
      ".ps-table th,.ps-table td{border:1px solid #e2e8f0;padding:8px;text-align:left;}",
      ".ps-table th{background:#0f2942;color:#fff;}",
      ".ps-status{font-size:12px;margin-top:8px;color:#0f766e;}",
      ".ps-hidden-legacy{display:none !important;}",
      ".ps-photo-row{display:flex;align-items:center;gap:16px;margin-bottom:16px;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;flex-wrap:wrap;}",
      ".ps-photo-preview{width:76px;height:76px;border-radius:50%;overflow:hidden;background:#e2e8f0;display:flex;align-items:center;justify-content:center;font-size:28px;color:#64748b;flex-shrink:0;}",
      ".ps-photo-preview img{width:100%;height:100%;object-fit:cover;}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function renderCombinedOverview(staffId) {
    const panel = findPanel(["tab-overview"], "profile overview");
    if (!panel) return;

    Array.from(panel.children).forEach(function (child) {
      if (!child.classList.contains("ps-mount")) child.classList.add("ps-hidden-legacy");
    });

    let holder = panel.querySelector(".ps-mount");
    if (!holder) {
      holder = document.createElement("div");
      holder.className = "ps-mount";
      panel.appendChild(holder);
    }

    const s = getLocalStaff(staffId);
    const fullName = String(s.nameEn || s.fullName || s.name || "").trim();
    const parts = fullName ? fullName.split(/\s+/) : [];
    const currentPhotoUrl = s.PhotoURL || s.photoUrl || s.photoData || "";
    updateTopAvatar(currentPhotoUrl);

    const pData = {
      staffId: staffId,
      gender: s.gender || s.Gender || "",
      firstNameEn: s.firstNameEn || s.firstName || parts[0] || "",
      lastNameEn: s.lastNameEn || s.lastName || parts.slice(1).join(" ") || "",
      nameKh: s.nameKh || s.fullNameKh || s.NameKh || "",
      dob: s.dob || s.dateOfBirth || s.DateOfBirth || "",
      nationalId: s.nationalId || s.idNumber || s.NationalID || "",
      phone: s.phone || s.phoneNumber || s.Phone || "",
      email: s.email || s.Email || "",
      placeOfBirth: s.placeOfBirth || s.PlaceOfBirth || "",
      address: s.address || s.currentAddress || s.CurrentAddress || "",
      maritalStatus: s.maritalStatus || s.MaritalStatus || "",
    };

    const wData = {
      category: s.category || s.profession || s.StaffCategory || "",
      department: s.department || s.Department || "",
      position: s.position || s.Position || "",
      employmentType: s.employmentType || s.staffType || s.StaffType || "",
      salaryGrade: s.salaryGrade || s.SalaryGrade || "",
      salaryGradeDate: s.salaryGradeDate || s.SalaryGradeDate || "",
      startDate: s.startDate || s.employmentStartDate || s.StartDate || "",
      status: s.status || s.Status || "Active",
      workPhone: s.workPhone || s.extension || s.WorkPhone || "",
      supervisor: s.supervisor || s.Supervisor || "",
      HospitalStaffID: s.HospitalStaffID || s.hospitalStaffId || "",
    };

    const personalHtml = OVERVIEW_PERSONAL_FIELDS.map(function (f) { return buildFieldHtml(f, pData[f.key] || "", "personal"); }).join("");
    const workplaceHtml = OVERVIEW_WORKPLACE_FIELDS.map(function (f) { return buildFieldHtml(f, wData[f.key] || "", "workplace"); }).join("");

    holder.innerHTML =
      '<div class="ps-box">' +
      '<h4 class="ps-title"><i class="fa-solid fa-id-card"></i> Section 1: Basic & Personal Information / ព័ត៌មានផ្ទាល់ខ្លួន</h4>' +
      '<div class="ps-photo-row">' +
      '<div class="ps-photo-preview" id="psPhotoPreview">' +
      (currentPhotoUrl ? '<img src="' + esc(currentPhotoUrl) + '" alt="Profile Photo" />' : '<i class="fa-regular fa-user"></i>') +
      "</div>" +
      "<div>" +
      '<label style="display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;">Profile Photo / រូបថតផ្ទាល់ខ្លួន (Google Drive)</label>' +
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

    photoInput.addEventListener("change", function () {
      const file = photoInput.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        photoStatus.textContent = "Image must be smaller than 2 MB.";
        return;
      }
      const reader = new FileReader();
      reader.onload = async function (ev) {
        const dataUrl = ev.target.result;
        photoPreview.innerHTML = '<img src="' + dataUrl + '" alt="Preview" />';
        const base64 = dataUrl.split(",")[1];
        photoStatus.textContent = "Uploading to Google Drive... / កំពុងបញ្ចូល...";
        try {
          const res = await callApi("uploadProfilePhoto", {
            staffId: staffId,
            mimeType: file.type || "image/jpeg",
            data: base64,
          });
          const allLocal = JSON.parse(localStorage.getItem("srprh_staff_v1") || "[]");
          const li = allLocal.findIndex(function (x) { return String(x.staffId || x.id || "").trim() === String(staffId).trim(); });
          if (li >= 0) {
            allLocal[li].PhotoURL = res.photoUrl;
            allLocal[li].photoUrl = res.photoUrl;
            localStorage.setItem("srprh_staff_v1", JSON.stringify(allLocal));
          }
          updateTopAvatar(res.photoUrl);
          photoStatus.textContent = "Photo saved to Google Drive! / រក្សាទុករូបថតបានជោគជ័យ!";
        } catch (err) {
          photoStatus.textContent = "Upload error: " + err.message;
        }
      };
      reader.readAsDataURL(file);
    });

    const form = document.getElementById("psOverviewForm");
    const statusEl = document.getElementById("psOverviewStatus");

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const personalPayload = {};
      const workplacePayload = {};
      form.querySelectorAll("[data-group='personal']").forEach(function (el) { personalPayload[el.getAttribute("data-key")] = el.value.trim(); });
      form.querySelectorAll("[data-group='workplace']").forEach(function (el) { workplacePayload[el.getAttribute("data-key")] = el.value.trim(); });

      const fullEn = [personalPayload.firstNameEn, personalPayload.lastNameEn].filter(Boolean).join(" ").trim();
      const existingLocal = getLocalStaff(staffId);

      const staffRow = Object.assign({}, existingLocal, personalPayload, workplacePayload, {
        staffId: staffId,
        id: staffId,
        nameEn: fullEn,
        fullName: fullEn,
        name: fullEn,
        nameKh: personalPayload.nameKh || "",
        fullNameKh: personalPayload.nameKh || "",
        profession: workplacePayload.category || "",
        staffType: workplacePayload.employmentType || "",
        salaryGradeDate: workplacePayload.salaryGradeDate || "",
        SalaryGradeDate: workplacePayload.salaryGradeDate || "",
        HospitalStaffID: workplacePayload.HospitalStaffID || "",
        hospitalStaffId: workplacePayload.HospitalStaffID || "",
        PhotoURL: existingLocal.PhotoURL || existingLocal.photoUrl || "",
        photoUrl: existingLocal.PhotoURL || existingLocal.photoUrl || "",
        status: workplacePayload.status || "Active",
      });

      statusEl.textContent = "Saving... / កំពុងរក្សាទុក...";
      try {
        try {
          await callApi("updateStaff", { staff: staffRow });
        } catch (cloudErr) {
          if (String(cloudErr.message || "").toLowerCase().includes("not found")) {
            await callApi("addStaff", { staff: staffRow });
          } else {
            throw cloudErr;
          }
        }

        const allLocal = JSON.parse(localStorage.getItem("srprh_staff_v1") || "[]");
        const li = allLocal.findIndex(function (x) { return String(x.staffId || x.id || "").trim() === String(staffId).trim(); });
        if (li >= 0) allLocal[li] = staffRow;
        else allLocal.push(staffRow);
        localStorage.setItem("srprh_staff_v1", JSON.stringify(allLocal));

        statusEl.textContent = "Saved to Staff table! / រក្សាទុកបានជោគជ័យ!";
      } catch (err) {
        statusEl.textContent = "Error: " + err.message;
      }
    });
  }

  function renderList(container, staffId, sectionKey, cfg, records) {
    let editingRecordId = null;
    const inputsHtml = cfg.fields.map(function (f) { return buildFieldHtml(f, "", "list"); }).join("");
    const headerHtml = cfg.fields.map(function (f) { return "<th>" + esc(f.label) + "</th>"; }).join("");
    const rowsHtml = records.length
      ? records.map(function (rec, idx) {
          const cells = cfg.fields.map(function (f) { return "<td>" + esc((rec.data && rec.data[f.key]) || "—") + "</td>"; }).join("");
          return (
            "<tr>" + cells +
            '<td style="white-space:nowrap;">' +
            '<button type="button" class="ps-btn-edit" data-idx="' + idx + '">Edit / កែ</button>' +
            '<button type="button" class="ps-btn-del" data-rid="' + esc(rec.recordId) + '">Delete / លុប</button>' +
            "</td></tr>"
          );
        }).join("")
      : '<tr><td colspan="' + (cfg.fields.length + 1) + '">No records yet. / មិនទាន់មានទិន្នន័យទេ។</td></tr>';

    container.innerHTML =
      '<div class="ps-box">' +
      '<h4 class="ps-title"><i class="fa-solid fa-table"></i> ' + esc(cfg.title) + "</h4>" +
      '<form class="ps-list-form">' +
      '<div class="ps-grid">' + inputsHtml + "</div>" +
      '<div class="ps-actions">' +
      '<button type="submit" class="ps-btn ps-submit-btn">+ Save / រក្សាទុក</button>' +
      '<button type="button" class="ps-btn-cancel">Cancel / បោះបង់</button>' +
      "</div>" +
      '<div class="ps-status"></div>' +
      "</form>" +
      '<table class="ps-table"><thead><tr>' + headerHtml + "<th>Action / សកម្មភាព</th></tr></thead>" +
      "<tbody>" + rowsHtml + "</tbody></table></div>";

    const form = container.querySelector(".ps-list-form");
    const statusEl = container.querySelector(".ps-status");
    const submitBtn = container.querySelector(".ps-submit-btn");
    const cancelBtn = container.querySelector(".ps-btn-cancel");

    cancelBtn.addEventListener("click", function () {
      editingRecordId = null;
      form.reset();
      submitBtn.textContent = "+ Save / រក្សាទុក";
      cancelBtn.style.display = "none";
    });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const payload = {};
      form.querySelectorAll("[data-key]").forEach(function (el) { payload[el.getAttribute("data-key")] = el.value.trim(); });
      statusEl.textContent = editingRecordId ? "Updating... / កំពុងកែប្រែ..." : "Saving... / កំពុងរក្សាទុក...";
      try {
        await callApi("saveProfileRecord", { staffId: staffId, section: sectionKey, recordId: editingRecordId || ("REC-" + Date.now()), data: payload });
        await loadAndRender(staffId);
      } catch (err) {
        statusEl.textContent = "Error: " + err.message;
      }
    });

    container.querySelectorAll(".ps-btn-edit").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const rec = records[Number(btn.getAttribute("data-idx"))];
        if (!rec) return;
        editingRecordId = rec.recordId;
        form.querySelectorAll("[data-key]").forEach(function (el) { el.value = (rec.data && rec.data[el.getAttribute("data-key")]) || ""; });
        submitBtn.textContent = "Update / កែប្រែ";
        cancelBtn.style.display = "inline-block";
        statusEl.textContent = "Editing... / កំពុងកែប្រែទិន្នន័យ";
        form.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });

    container.querySelectorAll(".ps-btn-del").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        if (!confirm("Delete this record? / តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ?")) return;
        statusEl.textContent = "Deleting... / កំពុងលុប...";
        try {
          await callApi("deleteProfileRecord", { staffId: staffId, section: sectionKey, recordId: btn.getAttribute("data-rid") });
          await loadAndRender(staffId);
        } catch (err) {
          statusEl.textContent = "Error: " + err.message;
        }
      });
    });
  }

  function renderAll(staffId, grouped) {
    hidePersonalAndWorkplaceTabs();
    renderCombinedOverview(staffId);

    Object.keys(LIST_SECTIONS).forEach(function (sectionKey) {
      const cfg = LIST_SECTIONS[sectionKey];
      const panel = findPanel(cfg.panelIds, cfg.headingMatch);
      if (!panel) return;
      Array.from(panel.children).forEach(function (child) {
        if (!child.classList.contains("ps-mount")) child.classList.add("ps-hidden-legacy");
      });
      let holder = panel.querySelector(".ps-mount");
      if (!holder) {
        holder = document.createElement("div");
        holder.className = "ps-mount";
        panel.appendChild(holder);
      }
      renderList(holder, staffId, sectionKey, cfg, grouped && Array.isArray(grouped[sectionKey]) ? grouped[sectionKey] : []);
    });
  }

  async function loadAndRender(staffId) {
    renderAll(staffId, {});
    try {
      const dd = await callApi("getDropdownLists", {});
      if (dd && Array.isArray(dd.categories) && dd.categories.length) {
        const catField = OVERVIEW_WORKPLACE_FIELDS.find(function (f) { return f.key === "category"; });
        if (catField) catField.options = dd.categories;
      }
      if (dd && Array.isArray(dd.departments) && dd.departments.length) {
        const deptField = OVERVIEW_WORKPLACE_FIELDS.find(function (f) { return f.key === "department"; });
        if (deptField) deptField.options = dd.departments;
      }
    } catch (ddErr) {
      console.warn("DropdownLists load error:", ddErr.message);
    }
    try {
      const res = await callApi("getProfileRecords", { staffId: staffId });
      renderAll(staffId, res.records || {});
    } catch (err) {
      console.warn("ProfileSheets load error:", err.message);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const staffId = getStaffId();
    if (!staffId) return;
    injectStyles();
    hidePersonalAndWorkplaceTabs();
    loadAndRender(staffId);
  });
})();
