(function () {
  const KEYS = {
    leaves: "srprh_leaves_v1",
    balances: "srprh_leave_balances_v1",
    duties: "srprh_duties_v1",
    absences: "srprh_absences_v1",
    policies: "srprh_leave_policies_v1",
    audit: "srprh_leave_audit_v1",
    role: "srprh_leave_role_v1",
  };

  const LEAVE_TYPES = [
    "Annual Leave",
    "Sick Leave",
    "Special Leave",
    "Maternity Leave",
    "Paternity Leave",
    "Personal Leave",
    "Unpaid Leave",
    "Other Authorized Leave",
  ];

  // Cross-midnight aware shift intervals (minutes from 00:00 of shift date)
  const SHIFT_DEFS = {
    "Regular Day Duty": { label: "07:30–11:30 & 14:00–17:00", segments: [[450, 690], [840, 1020]] },
    "24-Hour Duty": { label: "08:00–08:00 (+1 day)", segments: [[480, 1920]] },
    "12-Hour Day Duty": { label: "08:00–18:00", segments: [[480, 1080]] },
    "12-Hour Night Duty": { label: "17:30–08:30 (+1 day)", segments: [[1050, 1950]] },
  };

  const DEFAULT_POLICIES = {
    "Annual Leave": { entitlement: 18, deductFromAnnual: false },
    "Sick Leave": { entitlement: 15, deductFromAnnual: false },
    "Special Leave": { entitlement: 7, deductFromAnnual: false },
    "Maternity Leave": { entitlement: 90, deductFromAnnual: false },
    "Paternity Leave": { entitlement: 7, deductFromAnnual: false },
    "Personal Leave": { entitlement: 5, deductFromAnnual: false },
    "Unpaid Leave": { entitlement: 0, deductFromAnnual: false },
    "Other Authorized Leave": { entitlement: 0, deductFromAnnual: false },
  };

  function read(k, fb) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; } }
  function write(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function esc(v) { return String(v ?? "—").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function getRole() { return localStorage.getItem(KEYS.role) || "HR Administrator"; }
  function setRole(r) { localStorage.setItem(KEYS.role, r); }

  function logAudit(action, entityId, details) {
    const logs = read(KEYS.audit, []);
    logs.unshift({ time: new Date().toLocaleString("en-US"), user: getRole(), action, entityId, details });
    write(KEYS.audit, logs.slice(0, 150));
  }

  function calcDaysInclusive(start, end) {
    if (!start || !end) return 0;
    const s = new Date(start + "T00:00:00"), e = new Date(end + "T00:00:00");
    if (isNaN(s) || isNaN(e) || e < s) return 0;
    return Math.round((e - s) / 86400000) + 1;
  }

  function getPolicies() {
    const p = read(KEYS.policies, null);
    if (!p) { write(KEYS.policies, DEFAULT_POLICIES); return DEFAULT_POLICIES; }
    return p;
  }

  function getOrCreateBalance(staffId, year, leaveType) {
    const list = read(KEYS.balances, []);
    let b = list.find((x) => x.staffId === staffId && Number(x.year) === Number(year) && x.leaveType === leaveType);
    if (!b) {
      const pol = getPolicies()[leaveType] || { entitlement: 0 };
      b = { staffId, year: Number(year), leaveType, entitlement: Number(pol.entitlement || 0), carryForward: 0, taken: 0 };
      list.push(b);
      write(KEYS.balances, list);
    }
    return b;
  }

  function recalcAndSaveBalance(leave) {
    if (leave.status !== "Approved" || leave.deducted) return;
    const pol = getPolicies()[leave.leaveType] || { deductFromAnnual: false };
    const targetType = pol.deductFromAnnual ? "Annual Leave" : leave.leaveType;
    const year = new Date((leave.startDate || new Date().toISOString().slice(0, 10)) + "T00:00:00").getFullYear();
    const list = read(KEYS.balances, []);
    let b = list.find((x) => x.staffId === leave.staffId && Number(x.year) === year && x.leaveType === targetType);
    if (!b) {
      const tp = getPolicies()[targetType] || { entitlement: 0 };
      b = { staffId: leave.staffId, year, leaveType: targetType, entitlement: Number(tp.entitlement || 0), carryForward: 0, taken: 0 };
      list.push(b);
    }
    b.taken = Number(b.taken || 0) + Number(leave.days || 0);
    write(KEYS.balances, list);
    leave.deducted = true;
    leave.deductedFromType = targetType;
  }

  function shiftIntervalsAbs(dateStr, shiftType) {
    const def = SHIFT_DEFS[shiftType];
    if (!def || !dateStr) return [];
    const baseMs = new Date(dateStr + "T00:00:00").getTime();
    return def.segments.map(([a, b]) => [baseMs + a * 60000, baseMs + b * 60000]);
  }

  function hasDutyConflict(staffId, dateStr, shiftType, excludeId = null) {
    const newSegs = shiftIntervalsAbs(dateStr, shiftType);
    const existing = read(KEYS.duties, []).filter((d) => d.staffId === staffId && d.id !== excludeId);
    for (const d of existing) {
      const oldSegs = shiftIntervalsAbs(d.date, d.shiftType);
      for (const [a1, a2] of newSegs) {
        for (const [b1, b2] of oldSegs) {
          if (a1 < b2 && b1 < a2) return d;
        }
      }
    }
    return null;
  }

  function hasApprovedLeaveOverlap(staffId, startDate, endDate, excludeId = null) {
    return read(KEYS.leaves, []).find((l) =>
      l.staffId === staffId &&
      l.id !== excludeId &&
      ["Pending", "Under Review", "Approved"].includes(l.status) &&
      startDate <= l.endDate &&
      endDate >= l.startDate
    );
  }

  function seedIfEmpty() {
    const yr = new Date().getFullYear();
    if (!localStorage.getItem(KEYS.leaves)) {
      write(KEYS.leaves, [
        { id: "LV-0001", staffId: "SR-0003", staffName: "Dara Kem", department: "Pediatrics", leaveType: "Annual Leave", startDate: `${yr}-12-18`, endDate: `${yr}-12-22`, days: 5, reason: "Family holiday", appDate: `${yr}-12-01`, status: "Approved", approver: "Hospital Director", approvalDate: `${yr}-12-03`, remarks: "Coverage arranged", docName: "", deducted: true, deductedFromType: "Annual Leave" },
        { id: "LV-0002", staffId: "SR-0002", staffName: "Chantha Meas", department: "Emergency Department", leaveType: "Sick Leave", startDate: `${yr}-12-24`, endDate: `${yr}-12-25`, days: 2, reason: "Medical rest", appDate: `${yr}-12-19`, status: "Pending", approver: "", approvalDate: "", remarks: "", docName: "med-note.pdf", deducted: false },
      ]);
    }
    if (!localStorage.getItem(KEYS.balances)) {
      write(KEYS.balances, [
        { staffId: "SR-0001", year: yr, leaveType: "Annual Leave", entitlement: 18, carryForward: 2, taken: 3 },
        { staffId: "SR-0002", year: yr, leaveType: "Annual Leave", entitlement: 18, carryForward: 0, taken: 4 },
        { staffId: "SR-0003", year: yr, leaveType: "Annual Leave", entitlement: 18, carryForward: 1, taken: 5 },
      ]);
    }
    if (!localStorage.getItem(KEYS.duties)) {
      write(KEYS.duties, [
        { id: "DT-0001", staffId: "SR-0001", department: "Surgery", date: `${yr}-12-21`, shiftType: "24-Hour Duty", notes: "On-call trauma" },
        { id: "DT-0002", staffId: "SR-0002", department: "Emergency Department", date: `${yr}-12-21`, shiftType: "12-Hour Night Duty", notes: "Triage lead" },
      ]);
    }
    if (!localStorage.getItem(KEYS.absences)) {
      write(KEYS.absences, [
        { id: "AB-0001", staffId: "SR-0005", department: "Laboratory", date: `${yr}-12-15`, category: "Late Arrival", reason: "Traffic delay", docName: "", reportedBy: "Lab Supervisor", verification: "Verified", remarks: "Arrived 25 mins late" },
      ]);
    }
    if (!localStorage.getItem(KEYS.audit)) {
      write(KEYS.audit, [{ time: new Date().toLocaleString("en-US"), user: "HR Administrator", action: "System Initialized", entityId: "STEP-9", details: "Seeded leave, balance, duty, and absence stores." }]);
    }
  }

  function renderProfileTabs(staffId) {
    seedIfEmpty();
    const lvWrap = document.getElementById("profLeaveList");
    const dtWrap = document.getElementById("profDutyList");
    const abWrap = document.getElementById("profAbsenceList");

    if (lvWrap) {
      const leaves = read(KEYS.leaves, []).filter((l) => l.staffId === staffId);
      const bals = read(KEYS.balances, []).filter((b) => b.staffId === staffId);
      const balHtml = bals.length
        ? `<div class="info-grid" style="margin-bottom:1rem;">${bals.map((b) => `<div class="info-item"><span>${esc(b.leaveType)} (${b.year})</span><strong>${Number(b.entitlement) + Number(b.carryForward) - Number(b.taken)} left</strong></div>`).join("")}</div>`
        : "";
      lvWrap.innerHTML = balHtml + (leaves.length
        ? leaves.map((l) => `<div class="history-card"><div><h4>${esc(l.id)} — ${esc(l.leaveType)} <span class="badge ${l.status === "Approved" ? "badge-active" : l.status === "Rejected" ? "badge-expired" : "badge-leave"}">${esc(l.status)}</span></h4><p>${esc(l.startDate)} to ${esc(l.endDate)} (${l.days} day(s)) &bull; ${esc(l.reason)}</p></div></div>`).join("")
        : `<p class="empty-note">No leave applications for this employee.</p>`);
    }

    if (dtWrap) {
      const duties = read(KEYS.duties, []).filter((d) => d.staffId === staffId);
      dtWrap.innerHTML = duties.length
        ? duties.map((d) => `<div class="history-card"><div><h4>${esc(d.date)} — ${esc(d.shiftType)}</h4><p>${esc(d.department)} &bull; ${esc(SHIFT_DEFS[d.shiftType]?.label || "")} ${d.notes ? `• ${esc(d.notes)}` : ""}</p></div></div>`).join("")
        : `<p class="empty-note">No duty schedules assigned yet.</p>`;
    }

    if (abWrap) {
      const abs = read(KEYS.absences, []).filter((a) => a.staffId === staffId);
      abWrap.innerHTML = abs.length
        ? abs.map((a) => `<div class="history-card"><div><h4>${esc(a.date)} — ${esc(a.category)} <span class="badge ${a.verification === "Verified" ? "badge-active" : "badge-leave"}">${esc(a.verification)}</span></h4><p>${esc(a.reason)} &bull; Reported by: ${esc(a.reportedBy || "—")}</p></div></div>`).join("")
        : `<p class="empty-note">No absence records for this employee.</p>`;
    }
  }

  seedIfEmpty();
  window.SRPRH_Leave = {
    KEYS, LEAVE_TYPES, SHIFT_DEFS,
    read, write, esc, getRole, setRole, logAudit,
    calcDaysInclusive, getPolicies, getOrCreateBalance, recalcAndSaveBalance,
    hasDutyConflict, hasApprovedLeaveOverlap, renderProfileTabs,
  };
})();