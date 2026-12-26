/* ==========================================================================
   SRPRH Unified Staff Data Store (js/store.js) — Clean Production Version
   - Starts empty so you can add only real hospital staff (no demo data)
   - Full compatibility: id/staffId, nameEn/fullName/name, generateId/generateNextId
   - Safe localStorage persistence (zero crashes, zero conflicts)
   ========================================================================== */
const StaffStore = (function () {
  const STORAGE_KEY = "srprh_staff_v1";

  function normalize(s) {
    const en = String(s.nameEn || s.fullName || s.name || "").trim();
    const id = String(s.id || s.staffId || "").trim();
    return Object.assign({}, s, {
      id,
      staffId: id,
      nameEn: en,
      fullName: en,
      name: en,
      nameKh: String(s.nameKh || "").trim(),
      gender: String(s.gender || "").trim(),
      department: String(s.department || "").trim(),
      category: String(s.category || s.staffCategory || "").trim(),
      staffCategory: String(s.category || s.staffCategory || "").trim(),
      employmentType: String(s.employmentType || s.staffType || "").trim(),
      staffType: String(s.employmentType || s.staffType || "").trim(),
      salaryGrade: String(s.salaryGrade || "").trim(),
      position: String(s.position || "").trim(),
      status: String(s.status || "Active").trim() || "Active",
      education: Array.isArray(s.education) ? s.education : [],
      family: Array.isArray(s.family) ? s.family : [],
      workHistory: Array.isArray(s.workHistory) ? s.workHistory : [],
      trainings: Array.isArray(s.trainings) ? s.trainings : [],
      licenses: Array.isArray(s.licenses) ? s.licenses : []
    });
  }

  function readAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw || raw.trim() === "") return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(normalize) : [];
    } catch (_) {
      return [];
    }
  }

  function writeAll(list) {
    if (!Array.isArray(list)) return false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.map(normalize)));
    return true;
  }

  function getNextId(list) {
    let maxNum = 0;
    list.forEach((s) => {
      const m = String(s.id || s.staffId || "").match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return "SR-" + String(maxNum + 1).padStart(4, "0");
  }

  return {
    STORAGE_KEY,

    getAll() {
      return readAll();
    },

    getById(id) {
      const key = String(id || "").trim().toLowerCase();
      return (
        readAll().find(
          (s) => String(s.id || s.staffId || "").trim().toLowerCase() === key
        ) || null
      );
    },

    generateId() {
      return getNextId(readAll());
    },

    generateNextId() {
      return getNextId(readAll());
    },

    add(record) {
      const list = readAll();
      const staffId = String(record.id || record.staffId || getNextId(list)).trim();
      const exists = list.some(
        (s) => String(s.id || s.staffId || "").trim().toLowerCase() === staffId.toLowerCase()
      );
      if (exists) {
        throw new Error(`Staff ID "${staffId}" already exists.`);
      }
      const clean = normalize(Object.assign({}, record, { id: staffId, staffId }));
      list.push(clean);
      writeAll(list);
      return clean;
    },

    update(idOrObj, patch) {
      const list = readAll();
      const id =
        typeof idOrObj === "object"
          ? idOrObj.id || idOrObj.staffId
          : idOrObj;
      const updates = typeof idOrObj === "object" ? idOrObj : patch || {};
      const key = String(id || "").trim().toLowerCase();
      const idx = list.findIndex(
        (s) => String(s.id || s.staffId || "").trim().toLowerCase() === key
      );
      if (idx < 0) return null;
      list[idx] = normalize(
        Object.assign({}, list[idx], updates, {
          id: list[idx].id || list[idx].staffId,
          staffId: list[idx].staffId || list[idx].id
        })
      );
      writeAll(list);
      return list[idx];
    },

    save(list) {
      return writeAll(list);
    },

    remove(id) {
      const list = readAll();
      const key = String(id || "").trim().toLowerCase();
      const next = list.filter(
        (s) => String(s.id || s.staffId || "").trim().toLowerCase() !== key
      );
      writeAll(next);
      return next.length !== list.length;
    },

    clearAll() {
      localStorage.setItem(STORAGE_KEY, "[]");
      return [];
    },

    reset() {
      localStorage.setItem(STORAGE_KEY, "[]");
      return [];
    }
  };
})();

window.StaffStore = StaffStore;