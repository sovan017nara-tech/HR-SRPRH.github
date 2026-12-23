/* ==========================================================================
   SRPRH Unified Staff Data Store (js/store.js)
   Single source of truth for Dashboard, Add Staff, Profile, Reports, etc.
   Includes nameEn + fullName + nameKh + generateNextId() compatibility.
   ========================================================================== */
const StaffStore = (function () {
  const STORAGE_KEY = "srprh_staff_v1";

  const SEED_STAFF = [
    {
      id: "SR-0001",
      staffId: "SR-0001",
      nameEn: "Sokha Vann",
      fullName: "Sokha Vann",
      name: "Sokha Vann",
      nameKh: "វ៉ាន់ សុខា",
      gender: "Male",
      category: "Medical Doctor",
      department: "Surgery",
      position: "Senior Attending Surgeon",
      employmentType: "Permanent",
      salaryGrade: "ក.១.៣",
      startDate: "2018-03-01",
      status: "Active",
      phone: "012 345 678",
      email: "sokha.vann@srprh.gov.kh",
      supervisor: "Dr. Director",
      education: [],
      family: [],
      workHistory: [],
      trainings: [],
      licenses: []
    },
    {
      id: "SR-0002",
      staffId: "SR-0002",
      nameEn: "Chantha Meas",
      fullName: "Chantha Meas",
      name: "Chantha Meas",
      nameKh: "មាស ចន្ថា",
      gender: "Female",
      category: "Nurse",
      department: "Emergency Department",
      position: "Head Emergency Nurse",
      employmentType: "Permanent",
      salaryGrade: "ខ.២.១",
      startDate: "2019-06-15",
      status: "Active",
      phone: "012 456 789",
      email: "chantha.meas@srprh.gov.kh",
      supervisor: "Dr. Sokha Vann",
      education: [],
      family: [],
      workHistory: [],
      trainings: [],
      licenses: []
    },
    {
      id: "SR-0003",
      staffId: "SR-0003",
      nameEn: "Dara Kem",
      fullName: "Dara Kem",
      name: "Dara Kem",
      nameKh: "កែម ដារ៉ា",
      gender: "Male",
      category: "Medical Doctor",
      department: "Pediatrics",
      position: "Pediatric Specialist",
      employmentType: "Permanent",
      salaryGrade: "ក.២.១",
      startDate: "2020-01-10",
      status: "On Leave",
      phone: "012 567 890",
      email: "dara.kem@srprh.gov.kh",
      supervisor: "Dr. Director",
      education: [],
      family: [],
      workHistory: [],
      trainings: [],
      licenses: []
    },
    {
      id: "SR-0004",
      staffId: "SR-0004",
      nameEn: "Sreymom Heng",
      fullName: "Sreymom Heng",
      name: "Sreymom Heng",
      nameKh: "ហេង ស្រីមុំ",
      gender: "Female",
      category: "Midwife",
      department: "Obstetrics and Gynecology",
      position: "Senior Midwife",
      employmentType: "Permanent",
      salaryGrade: "ខ.២.២",
      startDate: "2017-09-01",
      status: "Active",
      phone: "012 678 901",
      email: "sreymom.heng@srprh.gov.kh",
      supervisor: "Dr. Director",
      education: [],
      family: [],
      workHistory: [],
      trainings: [],
      licenses: []
    },
    {
      id: "SR-0005",
      staffId: "SR-0005",
      nameEn: "Vibol Pich",
      fullName: "Vibol Pich",
      name: "Vibol Pich",
      nameKh: "ពេជ្រ វិបុល",
      gender: "Male",
      category: "Medical Laboratory Professional",
      department: "Laboratory",
      position: "Lab Supervisor",
      employmentType: "Contract",
      salaryGrade: "",
      startDate: "2021-04-20",
      status: "Active",
      phone: "012 789 012",
      email: "vibol.pich@srprh.gov.kh",
      supervisor: "Dr. Director",
      education: [],
      family: [],
      workHistory: [],
      trainings: [],
      licenses: []
    }
  ];

  function normalize(s) {
    const en = String(s.nameEn || s.fullName || s.name || "").trim();
    const id = String(s.id || s.staffId || "").trim();
    return Object.assign({}, s, {
      id,
      staffId: id,
      nameEn: en,
      fullName: en,
      name: en
    });
  }

  function readSafe() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw || raw.trim() === "" || raw.trim() === "[]") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STAFF));
        return SEED_STAFF.map((s) => Object.assign({}, s));
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STAFF));
        return SEED_STAFF.map((s) => Object.assign({}, s));
      }
      return parsed.map(normalize);
    } catch (_) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STAFF));
      return SEED_STAFF.map((s) => Object.assign({}, s));
    }
  }

  function writeSafe(list) {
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
      return readSafe();
    },

    getById(id) {
      const key = String(id || "").trim().toLowerCase();
      return readSafe().find((s) => String(s.id || s.staffId || "").trim().toLowerCase() === key) || null;
    },

    generateId() {
      return getNextId(readSafe());
    },

    generateNextId() {
      return getNextId(readSafe());
    },

    add(record) {
      const list = readSafe();
      const staffId = String(record.id || record.staffId || getNextId(list)).trim();
      const exists = list.some((s) => String(s.id || s.staffId || "").trim().toLowerCase() === staffId.toLowerCase());
      if (exists) {
        throw new Error(`Staff ID "${staffId}" already exists.`);
      }
      const clean = normalize(
        Object.assign(
          {
            id: staffId,
            staffId,
            status: "Active",
            education: [],
            family: [],
            workHistory: [],
            trainings: [],
            licenses: []
          },
          record
        )
      );
      list.push(clean);
      writeSafe(list);
      return clean;
    },

    update(idOrObj, patch) {
      const list = readSafe();
      const id = typeof idOrObj === "object" ? (idOrObj.id || idOrObj.staffId) : idOrObj;
      const updates = typeof idOrObj === "object" ? idOrObj : (patch || {});
      const key = String(id || "").trim().toLowerCase();
      const idx = list.findIndex((s) => String(s.id || s.staffId || "").trim().toLowerCase() === key);
      if (idx < 0) return null;
      list[idx] = normalize(
        Object.assign({}, list[idx], updates, {
          id: list[idx].id || list[idx].staffId,
          staffId: list[idx].staffId || list[idx].id
        })
      );
      writeSafe(list);
      return list[idx];
    },

    save(list) {
      return writeSafe(list);
    },

    remove(id) {
      const list = readSafe();
      const key = String(id || "").trim().toLowerCase();
      const next = list.filter((s) => String(s.id || s.staffId || "").trim().toLowerCase() !== key);
      writeSafe(next);
      return next.length !== list.length;
    },

    reset() {
      writeSafe(SEED_STAFF.map((s) => Object.assign({}, s)));
      return readSafe();
    }
  };
})();

window.StaffStore = StaffStore;