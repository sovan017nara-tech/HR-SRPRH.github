/* ==========================================================================
   SRPRH Staff Document Management UI (js/documents.js)
   Supabase + Google Drive Links Edition
   ========================================================================== */
(function () {
  "use strict";

  const DEFAULT_CATEGORIES = [
    "National ID Card / អត្តសញ្ញាណប័ណ្ណ",
    "Birth Certificate / សំបុត្រកំណើត",
    "Diploma / Certificate / សញ្ញាបត្រ",
    "Professional License / អាជ្ញាប័ណ្ណវិជ្ជាជីវៈ",
    "Employment Contract / កិច្ចសន្យាការងារ",
    "Appointment Letter / លិខិតតែងតាំង",
    "Training / CPD Certificate / វិញ្ញាបនបត្របណ្តុះបណ្តាល",
    "CV / Resume / ប្រវត្តិរូបសង្ខេប",
    "Medical Checkup / លិខិតពិនិត្យសុខភាព",
    "Other / ផ្សេងៗ"
  ];

  let docRows = [];
  let activeStaffId = "";

  function getSb() {
    return window.sb || null;
  }

  function getCurrentUserEmail() {
    return (
      sessionStorage.getItem("srprh_user_email_v1") ||
      localStorage.getItem("srprh_user_email_v1") ||
      "HR User"
    );
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getExpiryStatus(expiryDate) {
    if (!expiryDate) return "No Expiry";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryDate + "T00:00:00");
    if (isNaN(exp.getTime())) return "No Expiry";
    const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return "Expired";
    if (diffDays <= 90) return "Expiring Soon";
    return "Valid";
  }

  function expiryBadge(status) {
    if (status === "Expired")
      return '<span style="background:#fee2e2;color:#991b1b;padding:3px 8px;border-radius:12px;font-size:12px;font-weight:600;">Expired</span>';
    if (status === "Expiring Soon")
      return '<span style="background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:12px;font-size:12px;font-weight:600;">Expiring Soon</span>';
    if (status === "Valid")
      return '<span style="background:#d1fae5;color:#065f46;padding:3px 8px;border-radius:12px;font-size:12px;font-weight:600;">Valid</span>';
    return '<span style="background:#f1f5f9;color:#475569;padding:3px 8px;border-radius:12px;font-size:12px;">No Expiry</span>';
  }

  function getStaffIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return (params.get("id") || "").trim();
  }

  function injectTabWhenReady() {
    activeStaffId = getStaffIdFromUrl();
    if (!activeStaffId) return;

    const container =
      document.getElementById("profileContent") ||
      document.querySelector(".content-area") ||
      document.querySelector("main");
    if (!container || document.getElementById("srprhDocsPanel")) return;

    const panel = document.createElement("section");
    panel.id = "srprhDocsPanel";
    panel.style.cssText =
      "background:#fff;border-radius:12px;padding:20px;margin:20px 0;box-shadow:0 2px 10px rgba(15,41,66,0.06);";
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <h3 style="margin:0;color:#0f2942;font-size:18px;">
          <i class="fa-solid fa-folder-open" style="color:#0d9488;"></i>
          Staff Documents (Google Drive) — ${escapeHtml(activeStaffId)}
        </h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="docAddLinkBtn" style="padding:8px 14px;border:none;background:#0d9488;color:#fff;border-radius:8px;cursor:pointer;font-weight:600;">
            <i class="fa-solid fa-plus"></i> Add Google Drive Document
          </button>
        </div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;align-items:center;">
        <select id="docFilterCat" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;">
          <option value="ALL">All Categories</option>
          ${DEFAULT_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
        </select>
        <select id="docFilterExp" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;">
          <option value="ALL">All Expiry Statuses</option>
          <option value="Expired">Expired</option>
          <option value="Expiring Soon">Expiring Soon (≤90 days)</option>
          <option value="Valid">Valid</option>
          <option value="No Expiry">No Expiry</option>
        </select>
        <input type="text" id="docSearch" placeholder="Search document name..." style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;min-width:190px;" />
      </div>

      <div id="docAlert" style="display:none;padding:10px 14px;border-radius:8px;margin-bottom:12px;font-size:13px;"></div>

      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#0f2942;color:#fff;">
              <th style="padding:10px;text-align:left;">Document Name</th>
              <th style="padding:10px;text-align:left;">Category</th>
              <th style="padding:10px;text-align:left;">Added Date</th>
              <th style="padding:10px;text-align:left;">Expiry Date</th>
              <th style="padding:10px;text-align:left;">Added By</th>
              <th style="padding:10px;text-align:left;">Status</th>
              <th style="padding:10px;text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody id="docTableBody">
            <tr><td colspan="7" style="padding:14px;">Loading documents...</td></tr>
          </tbody>
        </table>
      </div>
    `;
    container.appendChild(panel);

    createModal();
    bindEvents();
    loadDocs();
  }

  function createModal() {
    if (document.getElementById("docLinkModal")) return;
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <div id="docLinkModal" style="display:none;position:fixed;inset:0;background:rgba(15,41,66,0.55);z-index:2000;align-items:center;justify-content:center;padding:16px;">
        <div style="background:#fff;border-radius:12px;max-width:500px;width:100%;padding:22px;box-shadow:0 10px 30px rgba(0,0,0,0.2);">
          <h3 id="docModalTitle" style="margin:0 0 14px;color:#0f2942;">Add Google Drive Document</h3>
          <form id="docLinkForm">
            <input type="hidden" id="docEditId" />

            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Document Name *</label>
            <input type="text" id="docNameInput" required placeholder="e.g. Medical License 2027" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;box-sizing:border-box;" />

            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Category *</label>
            <select id="docCatInput" required style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;box-sizing:border-box;">
              ${DEFAULT_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
            </select>

            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Google Drive Link (URL) *</label>
            <input type="url" id="docUrlInput" required placeholder="https://drive.google.com/file/d/..." style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:4px;box-sizing:border-box;" />
            <div style="font-size:11px;color:#64748b;margin-bottom:12px;">
              Tip: In Google Drive, right-click file → Share → copy link.
            </div>

            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Expiry Date (optional)</label>
            <input type="date" id="docExpiryInput" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;box-sizing:border-box;" />

            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Remarks / Notes</label>
            <textarea id="docNotesInput" rows="2" placeholder="Optional notes..." style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:14px;box-sizing:border-box;"></textarea>

            <div style="display:flex;justify-content:flex-end;gap:8px;">
              <button type="button" id="docModalCancel" style="padding:8px 14px;border:1px solid #cbd5e1;background:#fff;border-radius:8px;cursor:pointer;">Cancel</button>
              <button type="submit" id="docModalSubmit" style="padding:8px 16px;border:none;background:#0d9488;color:#fff;border-radius:8px;cursor:pointer;font-weight:600;">Save Document</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
  }

  function showAlert(msg, isError) {
    const el = document.getElementById("docAlert");
    if (!el) return;
    el.style.display = msg ? "block" : "none";
    el.style.background = isError ? "#fee2e2" : "#fffbeb";
    el.style.color = isError ? "#991b1b" : "#92400e";
    el.style.border = isError ? "1px solid #fca5a5" : "1px solid #fcd34d";
    el.textContent = msg;
  }

  async function loadDocs() {
    const sb = getSb();
    const tbody = document.getElementById("docTableBody");
    if (!sb) {
      showAlert("Supabase client (window.sb) is not loaded.", true);
      tbody.innerHTML = '<tr><td colspan="7" style="padding:14px;color:#991b1b;">Unable to connect to Supabase.</td></tr>';
      return;
    }

    try {
      const { data, error } = await sb
        .from("staff_documents")
        .select("*")
        .eq("staff_id", activeStaffId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      docRows = (data || []).map((d) => ({
        docId: d.doc_id,
        name: d.doc_name || "",
        category: d.category || "Other",
        driveUrl: d.drive_url || "",
        expiryDate: d.expiry_date || "",
        expiryStatus: getExpiryStatus(d.expiry_date),
        uploadedBy: d.uploaded_by || "-",
        status: d.status || "Active",
        notes: d.notes || "",
        createdAt: d.created_at || ""
      }));

      const expiredCount = docRows.filter((d) => d.expiryStatus === "Expired").length;
      const soonCount = docRows.filter((d) => d.expiryStatus === "Expiring Soon").length;
      if (expiredCount > 0 || soonCount > 0) {
        showAlert(`Expiry Alert: ${expiredCount} expired document(s) and ${soonCount} expiring within 90 days.`, false);
      } else {
        showAlert("", false);
      }
      renderTable();
    } catch (err) {
      showAlert("Error loading documents: " + err.message, true);
      tbody.innerHTML = '<tr><td colspan="7" style="padding:14px;color:#991b1b;">Unable to load documents.</td></tr>';
    }
  }

  function renderTable() {
    const cat = document.getElementById("docFilterCat").value;
    const exp = document.getElementById("docFilterExp").value;
    const q = document.getElementById("docSearch").value.trim().toLowerCase();

    const filtered = docRows.filter((d) => {
      if (cat !== "ALL" && d.category !== cat) return false;
      if (exp !== "ALL" && d.expiryStatus !== exp) return false;
      if (q && !d.name.toLowerCase().includes(q) && !d.notes.toLowerCase().includes(q)) return false;
      return true;
    });

    const tbody = document.getElementById("docTableBody");
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="padding:14px;color:#64748b;">No documents added yet. Click "Add Google Drive Document" to add a link.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (d) => `
      <tr style="border-bottom:1px solid #e2e8f0;">
        <td style="padding:10px;">
          <strong>${escapeHtml(d.name)}</strong>
          ${d.notes ? `<div style="font-size:11px;color:#64748b;">${escapeHtml(d.notes)}</div>` : ""}
        </td>
        <td style="padding:10px;">${escapeHtml(d.category)}</td>
        <td style="padding:10px;">${escapeHtml((d.createdAt || "").slice(0, 10) || "-")}</td>
        <td style="padding:10px;">${escapeHtml(d.expiryDate || "-")}<br/>${expiryBadge(d.expiryStatus)}</td>
        <td style="padding:10px;">${escapeHtml(d.uploadedBy)}</td>
        <td style="padding:10px;">${escapeHtml(d.status)}</td>
        <td style="padding:10px;text-align:right;white-space:nowrap;">
          <a href="${escapeHtml(d.driveUrl)}" target="_blank" rel="noopener noreferrer" title="Open in Google Drive" style="display:inline-block;padding:5px 10px;border:1px solid #0d9488;color:#0d9488;background:#fff;border-radius:6px;text-decoration:none;font-weight:600;margin-right:4px;">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Open
          </a>
          <button type="button" data-act="edit" data-id="${escapeHtml(d.docId)}" title="Edit" style="padding:5px 8px;border:1px solid #cbd5e1;background:#fff;border-radius:6px;cursor:pointer;margin-right:4px;">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button type="button" data-act="delete" data-id="${escapeHtml(d.docId)}" title="Delete" style="padding:5px 8px;border:1px solid #dc2626;color:#dc2626;background:#fff;border-radius:6px;cursor:pointer;">
            <i class="fa-solid fa-trash"></i>
          </button>
        </td>
      </tr>`
      )
      .join("");
  }

  function openModal(doc) {
    document.getElementById("docLinkForm").reset();
    if (doc) {
      document.getElementById("docEditId").value = doc.docId;
      document.getElementById("docModalTitle").textContent = "Edit Document Link";
      document.getElementById("docNameInput").value = doc.name;
      document.getElementById("docCatInput").value = doc.category;
      document.getElementById("docUrlInput").value = doc.driveUrl;
      document.getElementById("docExpiryInput").value = doc.expiryDate || "";
      document.getElementById("docNotesInput").value = doc.notes || "";
    } else {
      document.getElementById("docEditId").value = "";
      document.getElementById("docModalTitle").textContent = "Add Google Drive Document";
    }
    document.getElementById("docLinkModal").style.display = "flex";
  }

  function bindEvents() {
    document.getElementById("docFilterCat").addEventListener("change", renderTable);
    document.getElementById("docFilterExp").addEventListener("change", renderTable);
    document.getElementById("docSearch").addEventListener("input", renderTable);

    document.getElementById("docAddLinkBtn").addEventListener("click", () => openModal(null));
    document.getElementById("docModalCancel").addEventListener("click", () => {
      document.getElementById("docLinkModal").style.display = "none";
    });

    document.getElementById("docLinkForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const sb = getSb();
      if (!sb) {
        alert("Supabase client not ready.");
        return;
      }

      const btn = document.getElementById("docModalSubmit");
      btn.disabled = true;
      btn.textContent = "Saving...";

      const editId = document.getElementById("docEditId").value;
      const payload = {
        staff_id: activeStaffId,
        doc_name: document.getElementById("docNameInput").value.trim(),
        category: document.getElementById("docCatInput").value,
        drive_url: document.getElementById("docUrlInput").value.trim(),
        expiry_date: document.getElementById("docExpiryInput").value || null,
        notes: document.getElementById("docNotesInput").value.trim() || null,
        uploaded_by: getCurrentUserEmail(),
        status: "Active"
      };

      try {
        if (editId) {
          const { error } = await sb
            .from("staff_documents")
            .update(payload)
            .eq("doc_id", editId);
          if (error) throw error;
        } else {
          const { error } = await sb.from("staff_documents").insert([payload]);
          if (error) throw error;
        }
        document.getElementById("docLinkModal").style.display = "none";
        await loadDocs();
      } catch (err) {
        alert("Save failed: " + err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = "Save Document";
      }
    });

    document.getElementById("docTableBody").addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-act]");
      if (!btn) return;
      const act = btn.getAttribute("data-act");
      const id = btn.getAttribute("data-id");

      if (act === "edit") {
        const found = docRows.find((d) => String(d.docId) === String(id));
        if (found) openModal(found);
        return;
      }

      if (act === "delete") {
        if (!confirm("Remove this document link from the staff profile? (The original file in Google Drive will not be deleted.)")) return;
        const sb = getSb();
        try {
          const { error } = await sb.from("staff_documents").delete().eq("doc_id", id);
          if (error) throw error;
          await loadDocs();
        } catch (err) {
          alert("Delete failed: " + err.message);
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectTabWhenReady);
  } else {
    injectTabWhenReady();
  }
})();
