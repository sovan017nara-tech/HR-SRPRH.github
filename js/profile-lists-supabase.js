/* === js/profile-lists-supabase.js — 5 Profile List Tabs (Supabase PostgreSQL) === */
(function () {
  "use strict";

  const SECTIONS = [
    {
      table: "education",
      panelId: "tab-education",
      title: "Education Background / ប្រវត្តិការសិក្សា",
      orderCol: "grad_year",
      fields: [
        { key: "degree", label: "Level / កម្រិតវប្បធម៌", type: "select", options: ["High School", "Certificate / Diploma", "Associate Degree", "Bachelor's Degree", "Master's Degree", "Specialist / Residency", "Doctorate / PhD", "Other"] },
        { key: "major", label: "Major / ជំនាញ", type: "text" },
        { key: "institution", label: "Institution / គ្រឹះស្ថាន", type: "text" },
        { key: "grad_year", label: "Grad Year / ឆ្នាំបញ្ចប់", type: "text" },
        { key: "cert_no", label: "Cert No. / លេខសញ្ញាបត្រ", type: "text" },
        { key: "remarks", label: "Remarks / កំណត់សម្គាល់", type: "text" },
      ],
    },
    {
      table: "family",
      panelId: "tab-family",
      title: "Family Information / ព័ត៌មានគ្រួសារ",
      orderCol: "created_at",
      fields: [
        { key: "full_name", label: "Full Name / ឈ្មោះពេញ", type: "text" },
        { key: "relationship", label: "Relationship / ទំនាក់ទំនង", type: "select", options: ["Spouse", "Child", "Parent", "Sibling", "Other"] },
        { key: "dob", label: "Date of Birth / ថ្ងៃកំណើត", type: "date" },
        { key: "occupation", label: "Occupation / មុខរបរ", type: "text" },
        { key: "phone", label: "Phone / លេខទូរស័ព្ទ", type: "text" },
      ],
    },
    {
      table: "work_history",
      panelId: "tab-history",
      title: "Work History / ប្រវត្តិការងារ",
      orderCol: "date_from",
      fields: [
        { key: "organization", label: "Organization / ផ្នែក ឬស្ថាប័ន", type: "text" },
        { key: "position", label: "Position / តួនាទី", type: "text" },
        { key: "date_from", label: "From / ចាប់ពីថ្ងៃ", type: "date" },
        { key: "date_to", label: "To / ដល់ថ្ងៃ", type: "date" },
      ],
    },
    {
      table: "training_cpd",
      panelId: "tab-training",
      title: "Training & CPD / វគ្គបណ្តុះបណ្តាល",
      orderCol: "completion_date",
      fields: [
        { key: "course", label: "Course / វគ្គសិក្សា", type: "text" },
        { key: "provider", label: "Provider / ស្ថាប័នរៀបចំ", type: "text" },
        { key: "completion_date", label: "Date / ថ្ងៃបញ្ចប់", type: "date" },
        { key: "credits", label: "CPD Credits / ពិន្ទុ", type: "text" },
      ],
    },
    {
      table: "licenses",
      panelId: "tab-licenses",
      title: "Professional Licenses / អាជ្ញាប័ណ្ណវិជ្ជាជីវៈ",
      orderCol: "expiry_date",
      fields: [
        { key: "license_no", label: "License No. / លេខអាជ្ញាប័ណ្ណ", type: "text" },
        { key: "authority", label: "Authority / ស្ថាប័នចេញ", type: "text" },
        { key: "issue_date", label: "Issue Date / ថ្ងៃចេញ", type: "date" },
        { key: "expiry_date", label: "Expiry Date / ថ្ងៃផុតកំណត់", type: "date" },
      ],
    },
  ];

  function getStaffId() {
    const p = new URLSearchParams(window.location.search);
    return p.get("id") || p.get("staffId") || "";
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fieldHtml(f) {
    if (f.type === "select") {
      const opts = ['<option value="">-- Select --</option>']
        .concat(f.options.map((o) => '<option value="' + esc(o) + '">' + esc(o) + "</option>"))
        .join("");
      return '<div class="ps-field"><label>' + esc(f.label) + '</label><select data-key="' + f.key + '">' + opts + "</select></div>";
    }
    return '<div class="ps-field"><label>' + esc(f.label) + '</label><input type="' + f.type + '" data-key="' + f.key + '"></div>';
  }

  async function renderSection(staffId, sec) {
    const panel = document.getElementById(sec.panelId);
    if (!panel || !window.sb) return;

    Array.from(panel.children).forEach((ch) => {
      if (!ch.classList.contains("ps-list-mount")) ch.style.display = "none";
    });

    let holder = panel.querySelector(".ps-list-mount");
    if (!holder) {
      holder = document.createElement("div");
      holder.className = "ps-list-mount";
      panel.appendChild(holder);
    }

    let rows = [];
    try {
      const { data, error } = await window.sb
        .from(sec.table)
        .select("*")
        .eq("staff_id", staffId)
        .order(sec.orderCol, { ascending: false });
      if (error) throw error;
      rows = data || [];
    } catch (err) {
      holder.innerHTML = '<div class="ps-box"><p style="color:#dc2626;">Error loading ' + esc(sec.table) + ": " + esc(err.message) + "</p></div>";
      return;
    }

    let editingId = null;
    const thead = sec.fields.map((f) => "<th>" + esc(f.label) + "</th>").join("");
    const tbody = rows.length
      ? rows.map((r, i) => {
          const tds = sec.fields.map((f) => "<td>" + esc(r[f.key] || "—") + "</td>").join("");
          return (
            "<tr>" + tds +
            '<td style="white-space:nowrap;">' +
            '<button type="button" class="ps-btn-edit" data-i="' + i + '" style="background:#dbeafe;color:#1d4ed8;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;margin-right:4px;">Edit</button>' +
            '<button type="button" class="ps-btn-del" data-id="' + esc(r.id) + '" style="background:#fee2e2;color:#991b1b;border:none;padding:4px 8px;border-radius:5px;cursor:pointer;">Delete</button>' +
            "</td></tr>"
          );
        }).join("")
      : '<tr><td colspan="' + (sec.fields.length + 1) + '">No records yet. / មិនទាន់មានទិន្នន័យទេ។</td></tr>';

    holder.innerHTML =
      '<div class="ps-box">' +
      '<h4 class="ps-title">' + esc(sec.title) + "</h4>" +
      '<form class="sb-list-form">' +
      '<div class="ps-grid">' + sec.fields.map(fieldHtml).join("") + "</div>" +
      '<div class="ps-actions">' +
      '<button type="submit" class="ps-btn sb-save-btn">+ Save / រក្សាទុក</button>' +
      '<button type="button" class="ps-btn sb-cancel-btn" style="background:#64748b;display:none;">Cancel</button>' +
      "</div>" +
      '<div class="ps-status sb-status"></div>' +
      "</form>" +
      '<table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:13px;">' +
      '<thead><tr style="background:#0f2942;color:#fff;">' + thead + "<th>Actions</th></tr></thead>" +
      "<tbody>" + tbody + "</tbody></table></div>";

    holder.querySelectorAll("th, td").forEach((c) => {
      c.style.border = "1px solid #e2e8f0";
      c.style.padding = "8px";
      c.style.textAlign = "left";
    });

    const form = holder.querySelector(".sb-list-form");
    const status = holder.querySelector(".sb-status");
    const saveBtn = holder.querySelector(".sb-save-btn");
    const cancelBtn = holder.querySelector(".sb-cancel-btn");

    cancelBtn.addEventListener("click", () => {
      editingId = null;
      form.reset();
      saveBtn.textContent = "+ Save / រក្សាទុក";
      cancelBtn.style.display = "none";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = { staff_id: staffId };
      form.querySelectorAll("[data-key]").forEach((el) => {
        payload[el.getAttribute("data-key")] = el.value.trim() || null;
      });
      status.textContent = editingId ? "Updating..." : "Saving...";
      try {
        if (editingId) {
          const { error } = await window.sb.from(sec.table).update(payload).eq("id", editingId);
          if (error) throw error;
        } else {
          const { error } = await window.sb.from(sec.table).insert(payload);
          if (error) throw error;
        }
        await renderSection(staffId, sec);
      } catch (err) {
        status.textContent = "Error: " + err.message;
      }
    });

    holder.querySelectorAll(".ps-btn-edit").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = rows[Number(btn.getAttribute("data-i"))];
        if (!rec) return;
        editingId = rec.id;
        form.querySelectorAll("[data-key]").forEach((el) => {
          el.value = rec[el.getAttribute("data-key")] || "";
        });
        saveBtn.textContent = "Update / កែប្រែ";
        cancelBtn.style.display = "inline-block";
      });
    });

    holder.querySelectorAll(".ps-btn-del").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("Delete this record?")) return;
        status.textContent = "Deleting...";
        try {
          const { error } = await window.sb.from(sec.table).delete().eq("id", btn.getAttribute("data-id"));
          if (error) throw error;
          await renderSection(staffId, sec);
        } catch (err) {
          status.textContent = "Error: " + err.message;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const staffId = getStaffId();
    if (!staffId) return;
    SECTIONS.forEach((sec) => renderSection(staffId, sec));
  });
})();
