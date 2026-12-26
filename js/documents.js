/* ==========================================================================
   SRPRH Staff Document Management UI (js/documents.js)
   Automatically adds a "Staff Documents" tab inside staff-profile.html.
   ========================================================================== */
(function () {
  const ALLOWED_EXT = ["pdf", "jpg", "jpeg", "png"];
  const MAX_BYTES = 10 * 1024 * 1024;
  let docCategories = [];
  let docRows = [];
  let docPerms = { canUpload: false, canDelete: false, isSuperAdmin: false };
  let activeStaffId = "";

  function getApiUrl() {
    if (window.GAS_API_URL) return window.GAS_API_URL;
    if (typeof GAS_API_URL !== "undefined") return GAS_API_URL;
    return "";
  }

  async function callDocApi(action, extra) {
    const url = getApiUrl();
    if (!url) throw new Error("GAS_API_URL is missing in js/rbac.js.");
    const token = sessionStorage.getItem("srprh_session_token_v1") || "";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ action, token }, extra || {}))
    });
    const data = await res.json();
    if (!data || data.ok === false) throw new Error((data && data.error) || "Request failed.");
    return data;
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBytes(b) {
    if (!b) return "-";
    if (b < 1024) return b + " B";
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
    return (b / (1024 * 1024)).toFixed(2) + " MB";
  }

  function expiryBadge(status) {
    if (status === "Expired") return '<span style="background:#fee2e2;color:#991b1b;padding:3px 8px;border-radius:12px;font-size:12px;font-weight:600;">Expired</span>';
    if (status === "Expiring Soon") return '<span style="background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:12px;font-size:12px;font-weight:600;">Expiring Soon</span>';
    if (status === "Valid") return '<span style="background:#d1fae5;color:#065f46;padding:3px 8px;border-radius:12px;font-size:12px;font-weight:600;">Valid</span>';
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
    panel.style.cssText = "background:#fff;border-radius:12px;padding:20px;margin:20px 0;box-shadow:0 2px 10px rgba(15,41,66,0.06);";
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <h3 style="margin:0;color:#0f2942;font-size:18px;"><i class="fa-solid fa-folder-open" style="color:#0d9488;"></i> Staff Documents — ${escapeHtml(activeStaffId)}</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="docCatMgrBtn" style="display:none;padding:8px 12px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f2942;border-radius:8px;cursor:pointer;font-weight:600;"><i class="fa-solid fa-tags"></i> Categories</button>
          <button type="button" id="docUploadBtn" style="display:none;padding:8px 14px;border:none;background:#0d9488;color:#fff;border-radius:8px;cursor:pointer;font-weight:600;"><i class="fa-solid fa-upload"></i> Upload Document</button>
        </div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;align-items:center;">
        <select id="docFilterCat" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;"><option value="ALL">All Categories</option></select>
        <select id="docFilterExp" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;">
          <option value="ALL">All Expiry Statuses</option>
          <option value="Expired">Expired</option>
          <option value="Expiring Soon">Expiring Soon (≤90 days)</option>
          <option value="Valid">Valid</option>
          <option value="No Expiry">No Expiry</option>
        </select>
        <input type="text" id="docSearch" placeholder="Search document name..." style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;min-width:190px;" />
        <label style="font-size:13px;color:#475569;display:flex;align-items:center;gap:6px;">
          <input type="checkbox" id="docShowHistory" /> Show replaced versions
        </label>
      </div>

      <div id="docAlert" style="display:none;padding:10px 14px;border-radius:8px;margin-bottom:12px;font-size:13px;"></div>

      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#0f2942;color:#fff;">
              <th style="padding:10px;text-align:left;">Document Name</th>
              <th style="padding:10px;text-align:left;">Category</th>
              <th style="padding:10px;text-align:left;">Upload Date</th>
              <th style="padding:10px;text-align:left;">Expiry Date</th>
              <th style="padding:10px;text-align:left;">Uploaded By</th>
              <th style="padding:10px;text-align:left;">Status</th>
              <th style="padding:10px;text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody id="docTableBody"><tr><td colspan="7" style="padding:14px;">Loading documents...</td></tr></tbody>
        </table>
      </div>
    `;
    container.appendChild(panel);

    createModals();
    bindEvents();
    loadCategoriesAndDocs();
  }

  function createModals() {
    if (document.getElementById("docUploadModal")) return;
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <!-- Upload / Replace Modal -->
      <div id="docUploadModal" style="display:none;position:fixed;inset:0;background:rgba(15,41,66,0.55);z-index:2000;align-items:center;justify-content:center;padding:16px;">
        <div style="background:#fff;border-radius:12px;max-width:480px;width:100%;padding:22px;box-shadow:0 10px 30px rgba(0,0,0,0.2);">
          <h3 id="docModalTitle" style="margin:0 0 14px;color:#0f2942;">Upload Staff Document</h3>
          <form id="docUploadForm">
            <input type="hidden" id="docPrevId" />
            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Document Category *</label>
            <select id="docCatInput" required style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;"></select>

            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">File (PDF, JPG, JPEG, PNG — max 10 MB) *</label>
            <input type="file" id="docFileInput" accept=".pdf,.jpg,.jpeg,.png" required style="width:100%;margin-bottom:12px;" />

            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Expiry Date (optional)</label>
            <input type="date" id="docExpiryInput" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;" />

            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Description / Remarks</label>
            <textarea id="docRemarksInput" rows="2" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:14px;"></textarea>

            <div style="display:flex;justify-content:flex-end;gap:8px;">
              <button type="button" id="docModalCancel" style="padding:8px 14px;border:1px solid #cbd5e1;background:#fff;border-radius:8px;cursor:pointer;">Cancel</button>
              <button type="submit" id="docModalSubmit" style="padding:8px 16px;border:none;background:#0d9488;color:#fff;border-radius:8px;cursor:pointer;font-weight:600;">Save Document</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Preview Modal -->
      <div id="docPreviewModal" style="display:none;position:fixed;inset:0;background:rgba(15,41,66,0.7);z-index:2100;align-items:center;justify-content:center;padding:16px;">
        <div style="background:#fff;border-radius:12px;max-width:900px;width:100%;height:85vh;display:flex;flex-direction:column;overflow:hidden;">
          <div style="padding:12px 16px;background:#0f2942;color:#fff;display:flex;justify-content:space-between;align-items:center;">
            <strong id="docPreviewTitle">Preview</strong>
            <button type="button" id="docPreviewClose" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;">&times;</button>
          </div>
          <div id="docPreviewBody" style="flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;background:#f1f5f9;"></div>
        </div>
      </div>

      <!-- Category Manager Modal (Super Admin) -->
      <div id="docCatModal" style="display:none;position:fixed;inset:0;background:rgba(15,41,66,0.55);z-index:2050;align-items:center;justify-content:center;padding:16px;">
        <div style="background:#fff;border-radius:12px;max-width:440px;width:100%;padding:20px;">
          <h3 style="margin:0 0 12px;color:#0f2942;">Manage Document Categories</h3>
          <div style="display:flex;gap:8px;margin-bottom:12px;">
            <input type="text" id="newDocCatName" placeholder="New category name..." style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:8px;" />
            <button type="button" id="addDocCatBtn" style="padding:8px 14px;border:none;background:#0d9488;color:#fff;border-radius:8px;cursor:pointer;font-weight:600;">Add</button>
          </div>
          <div id="docCatList" style="max-height:260px;overflow-y:auto;font-size:13px;"></div>
          <div style="text-align:right;margin-top:12px;">
            <button type="button" id="docCatClose" style="padding:8px 14px;border:1px solid #cbd5e1;background:#fff;border-radius:8px;cursor:pointer;">Close</button>
          </div>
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

  async function loadCategoriesAndDocs() {
    try {
      const catRes = await callDocApi("listDocumentCategories");
      docCategories = catRes.categories || [];
      fillCategoryDropdowns();
      await loadDocs();
    } catch (err) {
      showAlert("Error loading documents: " + err.message, true);
      document.getElementById("docTableBody").innerHTML = '<tr><td colspan="7" style="padding:14px;color:#991b1b;">Unable to load documents.</td></tr>';
    }
  }

  function fillCategoryDropdowns() {
    const activeCats = docCategories.filter(c => c.status !== "Inactive");
    const filterEl = document.getElementById("docFilterCat");
    const inputEl = document.getElementById("docCatInput");
    filterEl.innerHTML = '<option value="ALL">All Categories</option>' +
      activeCats.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");
    inputEl.innerHTML = activeCats.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");

    const listEl = document.getElementById("docCatList");
    if (listEl) {
      listEl.innerHTML = docCategories.map(c => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #e2e8f0;">
          <span>${escapeHtml(c.name)} <small style="color:#64748b;">(${escapeHtml(c.status)})</small></span>
          <button type="button" data-toggle-cat="${escapeHtml(c.name)}" data-next-status="${c.status === "Active" ? "Inactive" : "Active"}" style="padding:4px 8px;font-size:12px;border:1px solid #cbd5e1;background:#fff;border-radius:6px;cursor:pointer;">
            ${c.status === "Active" ? "Disable" : "Enable"}
          </button>
        </div>
      `).join("");
    }
  }

  async function loadDocs() {
    const includeHistory = document.getElementById("docShowHistory").checked;
    const res = await callDocApi("listStaffDocuments", { staffId: activeStaffId, includeHistory });
    docRows = res.documents || [];
    docPerms = { canUpload: !!res.canUpload, canDelete: !!res.canDelete, isSuperAdmin: !!res.isSuperAdmin };

    document.getElementById("docUploadBtn").style.display = docPerms.canUpload ? "inline-flex" : "none";
    document.getElementById("docCatMgrBtn").style.display = docPerms.isSuperAdmin ? "inline-flex" : "none";

    const expiredCount = docRows.filter(d => d.status === "Active" && d.expiryStatus === "Expired").length;
    const soonCount = docRows.filter(d => d.status === "Active" && d.expiryStatus === "Expiring Soon").length;
    if (expiredCount > 0 || soonCount > 0) {
      showAlert(`Expiry Alert: ${expiredCount} expired document(s) and ${soonCount} expiring within 90 days.`, false);
    } else {
      showAlert("", false);
    }
    renderTable();
  }

  function renderTable() {
    const cat = document.getElementById("docFilterCat").value;
    const exp = document.getElementById("docFilterExp").value;
    const q = document.getElementById("docSearch").value.trim().toLowerCase();

    const filtered = docRows.filter(d => {
      if (cat !== "ALL" && d.category !== cat) return false;
      if (exp !== "ALL" && d.expiryStatus !== exp) return false;
      if (q && !d.name.toLowerCase().includes(q) && !d.remarks.toLowerCase().includes(q)) return false;
      return true;
    });

    const tbody = document.getElementById("docTableBody");
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="padding:14px;color:#64748b;">No documents found.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(d => `
      <tr style="border-bottom:1px solid #e2e8f0;${d.status === "Replaced" ? "opacity:0.65;background:#f8fafc;" : ""}">
        <td style="padding:10px;">
          <strong>${escapeHtml(d.name)}</strong> <small style="color:#64748b;">v${d.version}</small>
          ${d.remarks ? `<div style="font-size:11px;color:#64748b;">${escapeHtml(d.remarks)}</div>` : ""}
          <div style="font-size:11px;color:#94a3b8;">${formatBytes(d.fileSize)}</div>
        </td>
        <td style="padding:10px;">${escapeHtml(d.category)}</td>
        <td style="padding:10px;">${escapeHtml((d.uploadDate || "").slice(0, 10))}</td>
        <td style="padding:10px;">${escapeHtml(d.expiryDate || "-")}<br/>${expiryBadge(d.expiryStatus)}</td>
        <td style="padding:10px;">${escapeHtml(d.uploadedBy)}</td>
        <td style="padding:10px;">${escapeHtml(d.status)}</td>
        <td style="padding:10px;text-align:right;white-space:nowrap;">
          <button type="button" data-act="view" data-id="${escapeHtml(d.documentId)}" title="Preview" style="padding:5px 8px;border:1px solid #cbd5e1;background:#fff;border-radius:6px;cursor:pointer;"><i class="fa-solid fa-eye"></i></button>
          <button type="button" data-act="download" data-id="${escapeHtml(d.documentId)}" title="Download" style="padding:5px 8px;border:1px solid #cbd5e1;background:#fff;border-radius:6px;cursor:pointer;"><i class="fa-solid fa-download"></i></button>
          ${docPerms.canUpload && d.status === "Active" ? `<button type="button" data-act="replace" data-id="${escapeHtml(d.documentId)}" data-cat="${escapeHtml(d.category)}" title="Replace (new version)" style="padding:5px 8px;border:1px solid #0d9488;color:#0d9488;background:#fff;border-radius:6px;cursor:pointer;"><i class="fa-solid fa-rotate"></i></button>` : ""}
          ${docPerms.canDelete ? `<button type="button" data-act="delete" data-id="${escapeHtml(d.documentId)}" title="Delete" style="padding:5px 8px;border:1px solid #dc2626;color:#dc2626;background:#fff;border-radius:6px;cursor:pointer;"><i class="fa-solid fa-trash"></i></button>` : ""}
        </td>
      </tr>
    `).join("");
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function openUploadModal(prevId, presetCat) {
    document.getElementById("docUploadForm").reset();
    document.getElementById("docPrevId").value = prevId || "";
    document.getElementById("docModalTitle").textContent = prevId ? "Replace Document (New Version)" : "Upload Staff Document";
    if (presetCat) document.getElementById("docCatInput").value = presetCat;
    document.getElementById("docUploadModal").style.display = "flex";
  }

  function bindEvents() {
    document.getElementById("docFilterCat").addEventListener("change", renderTable);
    document.getElementById("docFilterExp").addEventListener("change", renderTable);
    document.getElementById("docSearch").addEventListener("input", renderTable);
    document.getElementById("docShowHistory").addEventListener("change", loadDocs);

    document.getElementById("docUploadBtn").addEventListener("click", () => openUploadModal("", ""));
    document.getElementById("docModalCancel").addEventListener("click", () => {
      document.getElementById("docUploadModal").style.display = "none";
    });
    document.getElementById("docPreviewClose").addEventListener("click", () => {
      document.getElementById("docPreviewModal").style.display = "none";
      document.getElementById("docPreviewBody").innerHTML = "";
    });

    document.getElementById("docCatMgrBtn").addEventListener("click", () => {
      document.getElementById("docCatModal").style.display = "flex";
    });
    document.getElementById("docCatClose").addEventListener("click", () => {
      document.getElementById("docCatModal").style.display = "none";
    });
    document.getElementById("addDocCatBtn").addEventListener("click", async () => {
      const name = document.getElementById("newDocCatName").value.trim();
      if (!name) return;
      try {
        const res = await callDocApi("saveDocumentCategory", { name, status: "Active" });
        docCategories = res.categories || [];
        document.getElementById("newDocCatName").value = "";
        fillCategoryDropdowns();
      } catch (err) {
        alert(err.message);
      }
    });
    document.getElementById("docCatList").addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-toggle-cat]");
      if (!btn) return;
      try {
        const res = await callDocApi("saveDocumentCategory", {
          name: btn.getAttribute("data-toggle-cat"),
          status: btn.getAttribute("data-next-status")
        });
        docCategories = res.categories || [];
        fillCategoryDropdowns();
      } catch (err) {
        alert(err.message);
      }
    });

    document.getElementById("docUploadForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const file = document.getElementById("docFileInput").files[0];
      if (!file) return;
      const ext = file.name.split(".").pop().toLowerCase();
      if (ALLOWED_EXT.indexOf(ext) === -1) {
        alert("Only PDF, JPG, JPEG, and PNG files are allowed.");
        return;
      }
      if (file.size > MAX_BYTES) {
        alert("File exceeds the 10 MB limit.");
        return;
      }
      const btn = document.getElementById("docModalSubmit");
      btn.disabled = true;
      btn.textContent = "Uploading...";
      try {
        const base64Data = await fileToBase64(file);
        const prevId = document.getElementById("docPrevId").value;
        const payload = {
          staffId: activeStaffId,
          category: document.getElementById("docCatInput").value,
          fileName: file.name,
          mimeType: file.type || (ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : "image/jpeg"),
          base64Data,
          expiryDate: document.getElementById("docExpiryInput").value,
          remarks: document.getElementById("docRemarksInput").value.trim()
        };
        if (prevId) {
          payload.previousDocumentId = prevId;
          await callDocApi("replaceStaffDocument", payload);
        } else {
          await callDocApi("uploadStaffDocument", payload);
        }
        document.getElementById("docUploadModal").style.display = "none";
        await loadDocs();
      } catch (err) {
        alert("Upload failed: " + err.message);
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

      if (act === "replace") {
        openUploadModal(id, btn.getAttribute("data-cat"));
        return;
      }
      if (act === "delete") {
        if (!confirm("Delete this document? It will be removed from view and moved to Drive Trash.")) return;
        try {
          await callDocApi("deleteStaffDocument", { documentId: id });
          await loadDocs();
        } catch (err) {
          alert(err.message);
        }
        return;
      }

      try {
        const res = await callDocApi("getDocumentContent", { documentId: id, mode: act });
        const dataUrl = `data:${res.mimeType};base64,${res.base64Data}`;
        if (act === "download") {
          const a = document.createElement("a");
          a.href = dataUrl;
          a.download = res.fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
        } else {
          document.getElementById("docPreviewTitle").textContent = res.fileName;
          const body = document.getElementById("docPreviewBody");
          if (res.mimeType === "application/pdf") {
            body.innerHTML = `<iframe src="${dataUrl}" style="width:100%;height:100%;border:none;"></iframe>`;
          } else {
            body.innerHTML = `<img src="${dataUrl}" alt="${escapeHtml(res.fileName)}" style="max-width:100%;max-height:100%;object-fit:contain;" />`;
          }
          document.getElementById("docPreviewModal").style.display = "flex";
        }
      } catch (err) {
        alert(err.message);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectTabWhenReady);
  } else {
    injectTabWhenReady();
  }
})();