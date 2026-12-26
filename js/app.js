const STAFF_DATA = StaffStore.getAll();

const summaryGrid = document.getElementById("summaryGrid");
const tableBody = document.getElementById("staffTableBody");
const resultCount = document.getElementById("resultCount");
const searchInput = document.getElementById("searchInput");
const deptFilter = document.getElementById("deptFilter");
const statusFilter = document.getElementById("statusFilter");
const toastEl = document.getElementById("toast");

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { toastEl.hidden = true; }, 2800);
}

function renderSummary() {
  const total = STAFF_DATA.length;
  const active = STAFF_DATA.filter((s) => s.status === "Active").length;
  const departments = new Set(STAFF_DATA.map((s) => s.department)).size;
  const expiring = STAFF_DATA.filter((s) => s.licenseDaysLeft <= 90).length;

  const cards = [
    { label: "Total Staff", value: total, meta: "Registered employees", icon: "fa-solid fa-users", cls: "" },
    { label: "Active Staff", value: active, meta: `${((active / total) * 100).toFixed(0)}% on active duty`, icon: "fa-solid fa-user-check", cls: "teal" },
    { label: "Total Departments", value: departments, meta: "Departments with staff", icon: "fa-solid fa-hospital", cls: "blue" },
    { label: "Expiring Licenses", value: expiring, meta: "Due within 90 days", icon: "fa-solid fa-id-card-clip", cls: "amber" },
  ];

  summaryGrid.innerHTML = cards
    .map(
      (c) => `
      <article class="summary-card ${c.cls}">
        <div>
          <p class="summary-label">${c.label}</p>
          <p class="summary-value">${c.value}</p>
          <p class="summary-meta">${c.meta}</p>
        </div>
        <div class="summary-icon"><i class="${c.icon}"></i></div>
      </article>`
    )
    .join("");
}

function populateDepartments() {
  const depts = [...new Set(STAFF_DATA.map((s) => s.department))].sort();
  depts.forEach((dept) => {
    const opt = document.createElement("option");
    opt.value = dept;
    opt.textContent = dept;
    deptFilter.appendChild(opt);
  });
}

function renderTable() {
  const q = searchInput.value.trim().toLowerCase();
  const dept = deptFilter.value;
  const status = statusFilter.value;

  const filtered = STAFF_DATA.filter((s) => {
    const matchQ = !q || `${s.id} ${s.nameEn} ${s.nameKh}`.toLowerCase().includes(q);
    const matchD = !dept || s.department === dept;
    const matchS = !status || s.status === status;
    return matchQ && matchD && matchS;
  });

  resultCount.textContent = `Showing ${filtered.length} of ${STAFF_DATA.length} staff records`;

  if (filtered.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:1.5rem;">No matching staff found.</td></tr>`;
    return;
  }

  tableBody.innerHTML = filtered
    .map(
      (s) => `
      <tr>
        <td><strong>${s.id}</strong></td>
        <td><a href="staff-profile.html?id=${encodeURIComponent(s.id)}" class="staff-link">${s.nameEn}</a><span class="staff-name-kh">${s.nameKh || ""}</span></td>
        <td>${s.gender}</td>
        <td>${s.category}</td>
        <td>${s.department}</td>
        <td>${s.position}</td>
        <td><span class="badge ${s.status === "Active" ? "badge-active" : "badge-leave"}">${s.status}</span></td>
      </tr>`
    )
    .join("");
}

function bindEvents() {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  const toggleMenu = (open) => {
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("show", open);
  };

  document.getElementById("sidebarToggle").addEventListener("click", () => toggleMenu(true));
  document.getElementById("sidebarClose").addEventListener("click", () => toggleMenu(false));
  backdrop.addEventListener("click", () => toggleMenu(false));

  document.getElementById("topbarSearchBtn").addEventListener("click", () => searchInput.focus());
  document.getElementById("notifBtn").addEventListener("click", () => {
    const count = STAFF_DATA.filter((s) => s.licenseDaysLeft <= 90).length;
    showToast(`${count} professional license(s) expiring within 90 days.`);
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (link.getAttribute("href").startsWith("#") && link.getAttribute("href") !== "#") {
        e.preventDefault();
        showToast(`${link.textContent.trim()} will be built in the next step.`);
      }
      toggleMenu(false);
    });
  });

  searchInput.addEventListener("input", renderTable);
  deptFilter.addEventListener("change", renderTable);
  statusFilter.addEventListener("change", renderTable);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("currentDateLabel").textContent =
    `Siem Reap Provincial Referral Hospital, Cambodia • ${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`;
  renderSummary();
  populateDepartments();
  renderTable();
  bindEvents();
});