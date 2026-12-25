(function () {
  const KEYS = {
    periods: "srprh_perf_periods_v1",
    evals: "srprh_perf_evals_v1",
    idps: "srprh_perf_idps_v1",
    settings: "srprh_perf_settings_v1",
    audit: "srprh_perf_audit_v1",
    role: "srprh_perf_role_v1",
  };

  const NON_CLINICAL_CATS = ["Administration", "Finance", "Technical Staff", "Support Staff"];

  const DEFAULT_DOMAINS = [
    { id: "A", name: "Job Performance", clinicalOnly: false, criteria: ["Quality of work", "Quantity of work", "Accuracy", "Productivity"] },
    { id: "B", name: "Professional Competency", clinicalOnly: false, criteria: ["Professional knowledge", "Technical skills", "Problem-solving", "Decision-making"] },
    { id: "C", name: "Work Attitude", clinicalOnly: false, criteria: ["Responsibility", "Discipline", "Punctuality", "Professional ethics"] },
    { id: "D", name: "Communication and Teamwork", clinicalOnly: false, criteria: ["Communication", "Collaboration", "Teamwork", "Conflict management"] },
    { id: "E", name: "Patient Care and Safety", clinicalOnly: true, criteria: ["Patient-centered care", "Patient safety", "Infection prevention", "Quality of service"] },
    { id: "F", name: "Professional Development", clinicalOnly: false, criteria: ["Participation in training", "Continuing education", "Learning and improvement", "Contribution to quality improvement"] },
  ];

  const DEFAULT_SETTINGS = {
    thresholds: [
      { min: 4.5, label: "Excellent", cls: "badge-active" },
      { min: 3.5, label: "Very Good", cls: "badge-above" },
      { min: 2.5, label: "Good", cls: "badge-leave" },
      { min: 1.5, label: "Needs Improvement", cls: "badge-expired" },
      { min: 1.0, label: "Unsatisfactory", cls: "badge-expired" },
    ],
    allowStaffSelfView: true,
    domains: DEFAULT_DOMAINS,
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {}
    return fallback;
  }

  function write(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function esc(val) {
    return String(val ?? "—")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getRole() {
    return localStorage.getItem(KEYS.role) || "HR Administrator";
  }

  function setRole(role) {
    localStorage.setItem(KEYS.role, role);
  }

  function logAudit(action, entityId, details) {
    const logs = read(KEYS.audit, []);
    logs.unshift({
      time: new Date().toLocaleString("en-US"),
      user: getRole(),
      action,
      entityId,
      details,
    });
    write(KEYS.audit, logs.slice(0, 150));
  }

  function getSettings() {
    const s = read(KEYS.settings, null);
    if (!s) {
      write(KEYS.settings, DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return s;
  }

  function getRating(score) {
    const num = Number(score);
    if (isNaN(num) || num <= 0) return { label: "Not Scored", cls: "badge-leave" };
    const thresholds = getSettings().thresholds.slice().sort((a, b) => b.min - a.min);
    for (const t of thresholds) {
      if (num >= t.min) return { label: t.label, cls: t.cls || "badge-leave" };
    }
    return { label: "Unsatisfactory", cls: "badge-expired" };
  }

  function isClinicalRelevant(category) {
    return !NON_CLINICAL_CATS.includes(String(category || "").trim());
  }

  function calcAverage(scoresObj) {
    const vals = Object.values(scoresObj || {})
      .filter((v) => v !== "NA" && v !== "" && v !== null && !isNaN(Number(v)))
      .map(Number);
    if (vals.length === 0) return 0;
    return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
  }

  function seedIfEmpty() {
    if (!localStorage.getItem(KEYS.periods)) {
      write(KEYS.periods, [
        { id: "PER-2026-H1", name: "2026 Mid-Year Evaluation", startDate: "2026-01-01", endDate: "2026-06-30", status: "Closed" },
        { id: "PER-2026-H2", name: "2026 Annual Evaluation", startDate: "2026-07-01", endDate: "2026-12-31", status: "Open" },
      ]);
    }
    if (!localStorage.getItem(KEYS.evals)) {
      write(KEYS.evals, [
        {
          id: "EV-0001", staffId: "SR-0001", periodId: "PER-2026-H2",
          department: "Surgery", category: "Medical Doctor", evaluator: "Hospital Director",
          date: "2026-12-01", status: "Finalized", overallScore: 4.55, rating: "Excellent",
          scores: { "A:Quality of work": 5, "A:Quantity of work": 4, "B:Professional knowledge": 5, "E:Patient safety": 5, "C:Punctuality": 4 },
          strengths: "Strong surgical leadership and patient safety adherence.",
          improvements: "Mentor more junior physicians.",
          recommendations: "Nominate for clinical quality lead.",
          comments: "Consistently exceeds hospital benchmarks.",
        },
        {
          id: "EV-0002", staffId: "SR-0002", periodId: "PER-2026-H2",
          department: "Emergency Department", category: "Nurse", evaluator: "Head of Emergency",
          date: "2026-12-05", status: "Dept Review", overallScore: 3.85, rating: "Very Good",
          scores: { "A:Quality of work": 4, "C:Punctuality": 4, "D:Teamwork": 4, "E:Infection prevention": 3.5 },
          strengths: "Calm and responsive during peak triage.",
          improvements: "Update triage documentation speed.",
          recommendations: "Complete advanced trauma refresher.",
          comments: "Ready for senior shift coordination.",
        },
      ]);
    }
    if (!localStorage.getItem(KEYS.idps)) {
      write(KEYS.idps, [
        {
          id: "IDP-0001", staffId: "SR-0002", evaluationId: "EV-0002",
          gap: "Infection prevention protocol documentation",
          objective: "Achieve 100% IPC audit compliance",
          training: "Hospital IPC Refresher Workshop",
          activities: "Bi-weekly checklist review with supervisor",
          responsible: "Head of Emergency",
          startDate: "2026-12-10", targetDate: "2027-03-10",
          status: "In Progress", finalResults: "", remarks: "On schedule.",
        },
      ]);
    }
    if (!localStorage.getItem(KEYS.audit)) {
      write(KEYS.audit, [
        { time: new Date().toLocaleString("en-US"), user: "HR Administrator", action: "System Initialized", entityId: "STEP-8", details: "Loaded default evaluation periods and framework." },
      ]);
    }
  }

  function renderProfileTab(staffId) {
    const wrap = document.getElementById("perfProfileContainer");
    if (!wrap) return;
    seedIfEmpty();
    const role = getRole();
    const settings = getSettings();

    if (role === "Staff Member" && !settings.allowStaffSelfView) {
      wrap.innerHTML = `<p class="empty-note">Performance records are restricted by hospital policy.</p>`;
      return;
    }

    const evals = read(KEYS.evals, [])
      .filter((e) => e.staffId === staffId && (role !== "Staff Member" || e.status === "Finalized"))
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    const idps = read(KEYS.idps, []).filter((p) => p.staffId === staffId);

    const latest = evals[0];
    const latestHtml = latest
      ? `<div class="info-grid" style="margin-bottom:1rem;">
           <div class="info-item"><span>Latest Score</span><strong>${esc(latest.overallScore)} / 5.00</strong></div>
           <div class="info-item"><span>Performance Rating</span><strong>${esc(latest.rating)}</strong></div>
           <div class="info-item"><span>Status</span><strong>${esc(latest.status)}</strong></div>
           <div class="info-item"><span>Evaluation Date</span><strong>${esc(latest.date)}</strong></div>
         </div>`
      : `<p class="empty-note">No evaluations recorded yet for this employee.</p>`;

    const evalHtml = evals
      .map((e) => {
        const r = getRating(e.overallScore);
        return `
        <div class="history-card">
          <div>
            <h4>${esc(e.id)} — ${esc(e.periodId)} <span class="badge ${r.cls}">${esc(e.overallScore)} • ${esc(e.rating)}</span> <span class="badge badge-leave">${esc(e.status)}</span></h4>
            <p>Evaluator: ${esc(e.evaluator)} &bull; Date: ${esc(e.date)}</p>
            <p class="history-remarks"><strong>Strengths:</strong> ${esc(e.strengths)} | <strong>Improve:</strong> ${esc(e.improvements)}</p>
            ${role !== "Staff Member" && e.comments ? `<p class="history-remarks"><strong>Comments:</strong> ${esc(e.comments)}</p>` : ""}
          </div>
        </div>`;
      })
      .join("");

    const idpHtml = idps.length
      ? idps
          .map(
            (p) => `
          <div class="history-card">
            <div>
              <h4>${esc(p.objective)} <span class="badge ${p.status === "Completed" ? "badge-active" : "badge-leave"}">${esc(p.status)}</span></h4>
              <p>Linked Eval: ${esc(p.evaluationId)} &bull; Gap: ${esc(p.gap)} &bull; Target: ${esc(p.targetDate)}</p>
              <p class="history-remarks">Training: ${esc(p.training || "—")} &bull; Owner: ${esc(p.responsible || "—")}</p>
            </div>
          </div>`
          )
          .join("")
      : `<p class="empty-note">No development plans linked to this employee yet.</p>`;

    wrap.innerHTML = `
      ${latestHtml}
      <h4 style="color:var(--navy);margin:1rem 0 0.5rem;">Evaluation History</h4>
      <div class="history-list">${evalHtml || `<p class="empty-note">No evaluation history.</p>`}</div>
      <h4 style="color:var(--navy);margin:1.25rem 0 0.5rem;">Individual Development Plans (IDP)</h4>
      <div class="history-list">${idpHtml}</div>
      <p style="margin-top:1rem;"><a href="performance.html" class="btn btn-outline no-print"><i class="fa-solid fa-up-right-from-square"></i> Open Performance Module</a></p>
    `;
  }

  seedIfEmpty();

  window.SRPRH_Perf = {
    KEYS,
    read,
    write,
    esc,
    getRole,
    setRole,
    logAudit,
    getSettings,
    getRating,
    isClinicalRelevant,
    calcAverage,
    renderProfileTab,
  };
})();