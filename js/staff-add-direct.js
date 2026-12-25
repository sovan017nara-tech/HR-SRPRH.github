/* === js/staff-add-direct.js (Direct save to Google Sheets "Staff" tab with keepalive) === */
(function () {
  "use strict";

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

  function val(ids) {
    for (let i = 0; i < ids.length; i++) {
      const el = document.getElementById(ids[i]);
      if (el && el.value !== undefined && String(el.value).trim() !== "") {
        return String(el.value).trim();
      }
    }
    return "";
  }

  function saveDirectToStaffSheet(staff) {
    fetch(API_URL, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "addStaff",
        token: getToken(),
        staff: staff,
      }),
    }).catch(function (err) {
      console.error("Direct Staff sheet save failed:", err);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const form = document.querySelector("form");
    if (!form) return;

    form.addEventListener(
      "submit",
      function () {
        const firstEn = val(["firstName", "firstNameEn", "staffFirstName"]);
        const lastEn = val(["lastName", "lastNameEn", "staffLastName"]);
        const fullEn =
          [firstEn, lastEn].filter(Boolean).join(" ") ||
          val(["fullName", "nameEn", "staffName"]);

        const staffId = val(["staffId", "id"]) || "";
        if (!staffId || !fullEn) return;

        const staff = {
          staffId: staffId,
          id: staffId,
          firstNameEn: firstEn,
          lastNameEn: lastEn,
          nameEn: fullEn,
          fullName: fullEn,
          name: fullEn,
          nameKh: val(["nameKh", "fullNameKh", "khmerName"]),
          fullNameKh: val(["nameKh", "fullNameKh", "khmerName"]),
          gender: val(["gender"]),
          dob: val(["dob", "dateOfBirth"]),
          nationalId: val(["nationalId", "idNumber"]),
          phone: val(["phone", "phoneNumber"]),
          email: val(["email"]),
          placeOfBirth: val(["placeOfBirth"]),
          address: val(["address", "currentAddress"]),
          department: val(["department", "dept"]),
          category: val(["category", "staffCategory", "profession"]),
          profession: val(["category", "staffCategory", "profession"]),
          position: val(["position", "currentPosition"]),
          employmentType: val(["employmentType", "staffType"]),
          staffType: val(["employmentType", "staffType"]),
          salaryGrade: val(["salaryGrade"]),
          startDate: val(["startDate", "employmentStartDate"]),
          status: val(["status", "employmentStatus"]) || "Active",
          workPhone: val(["workPhone", "extension"]),
          supervisor: val(["supervisor"]),
        };

        saveDirectToStaffSheet(staff);
      },
      true
    );
  });
})();