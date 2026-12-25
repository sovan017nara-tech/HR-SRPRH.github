/* === js/load-staff-from-sheet.js (Auto-loads Staff tab from Google Sheets for all team computers) === */
(function () {
  "use strict";

  const STAFF_KEY = "srprh_staff_v1";
  const FLAG_KEY = "srprh_loaded_from_sheet_once";
  const API_URL =
    window.GAS_API_URL ||
    "https://script.google.com/macros/s/AKfycbyk9hX-_feiembom4DQdB7C8VQdZW_Twt4-7Q_ehxldRJxIl8wihU4I2t3lC8RhZdtgGQ/exec";

  function getToken() {
    try {
      return sessionStorage.getItem("srprh_session_token_v1") || "";
    } catch (e) {
      return "";
    }
  }

  async function syncFromSheet() {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "listStaff", token: token }),
      });
      const data = await res.json();
      if (!data.ok || !Array.isArray(data.staff) || data.staff.length === 0) return;

      const normalized = data.staff.map(function (s) {
        const id = s.staffId || s.StaffID || s.id || "";
        const en = s.nameEn || s.FullNameEn || s.FullName || s.fullName || s.name || "";
        const kh = s.nameKh || s.FullNameKh || s.NameKh || s.fullNameKh || "";
        return Object.assign({}, s, {
          staffId: id,
          id: id,
          nameEn: en,
          fullName: en,
          name: en,
          nameKh: kh,
          fullNameKh: kh,
          gender: s.gender || s.Gender || "",
          position: s.position || s.Position || "",
          status: s.status || s.Status || "Active",
          department: s.department || s.Department || "",
          category: s.category || s.StaffCategory || s.profession || "",
          profession: s.category || s.StaffCategory || s.profession || "",
          employmentType: s.employmentType || s.StaffType || s.staffType || "",
          staffType: s.employmentType || s.StaffType || s.staffType || "",
          salaryGrade: s.salaryGrade || s.SalaryGrade || "",
          dob: s.dob || s.DateOfBirth || "",
          phone: s.phone || s.Phone || "",
          email: s.email || s.Email || "",
          startDate: s.startDate || s.StartDate || "",
        });
      });

      const oldJson = localStorage.getItem(STAFF_KEY) || "[]";
      const newJson = JSON.stringify(normalized);
      if (oldJson !== newJson) {
        localStorage.setItem(STAFF_KEY, newJson);
        if (!sessionStorage.getItem(FLAG_KEY)) {
          sessionStorage.setItem(FLAG_KEY, "1");
          window.location.reload();
        }
      }
    } catch (err) {
      console.warn("Could not load staff from Google Sheets:", err.message);
    }
  }

  document.addEventListener("DOMContentLoaded", syncFromSheet);
})();