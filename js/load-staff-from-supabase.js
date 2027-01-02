/* === js/load-staff-from-supabase.js — Sync Supabase `staff` table to SRPRH Dashboard === */
(async function () {
  "use strict";
  if (!window.SRPRH_DB) return;

  try {
    const rows = await window.SRPRH_DB.getStaff();
    const mapped = rows.map((r) => ({
      id: r.staff_id,
      staffId: r.staff_id,
      StaffID: r.staff_id,
      nameEn: r.full_name_en || "",
      fullName: r.full_name_en || "",
      FullNameEn: r.full_name_en || "",
      nameKh: r.full_name_kh || "",
      fullNameKh: r.full_name_kh || "",
      FullNameKh: r.full_name_kh || "",
      firstNameEn: r.first_name_en || "",
      lastNameEn: r.last_name_en || "",
      gender: r.gender || "",
      Gender: r.gender || "",
      position: r.position || "",
      Position: r.position || "",
      status: r.status || "Active",
      Status: r.status || "Active",
      department: r.department || "",
      Department: r.department || "",
      employmentType: r.staff_type || "",
      staffType: r.staff_type || "",
      StaffType: r.staff_type || "",
      category: r.staff_category || "",
      StaffCategory: r.staff_category || "",
      specialty: r.specialty || "",
      Specialty: r.specialty || "",
      salaryGrade: r.salary_grade || "",
      SalaryGrade: r.salary_grade || "",
      salaryGradeDate: r.salary_grade_date || "",
      SalaryGradeDate: r.salary_grade_date || "",
      dob: r.date_of_birth || "",
      DateOfBirth: r.date_of_birth || "",
      phone: r.phone || "",
      Phone: r.phone || "",
      email: r.email || "",
      Email: r.email || "",
      startDate: r.start_date || "",
      StartDate: r.start_date || "",
      nationalId: r.national_id || "",
      NationalID: r.national_id || "",
      placeOfBirth: r.place_of_birth || "",
      PlaceOfBirth: r.place_of_birth || "",
      currentAddress: r.current_address || "",
      address: r.current_address || "",
      CurrentAddress: r.current_address || "",
      maritalStatus: r.marital_status || "",
      MaritalStatus: r.marital_status || "",
      workPhone: r.work_phone || "",
      WorkPhone: r.work_phone || "",
      supervisor: r.supervisor || "",
      Supervisor: r.supervisor || "",
      hospitalStaffId: r.hospital_staff_id || "",
      HospitalStaffID: r.hospital_staff_id || "",
      photoUrl: r.photo_url || "",
      PhotoURL: r.photo_url || "",
    }));

    const oldJson = localStorage.getItem("srprh_staff_v1") || "[]";
    const newJson = JSON.stringify(mapped);
    localStorage.setItem("srprh_staff_v1", newJson);

    if (oldJson !== newJson && !sessionStorage.getItem("srprh_sb_reloaded")) {
      sessionStorage.setItem("srprh_sb_reloaded", "1");
      window.location.reload();
      return;
    }
    sessionStorage.removeItem("srprh_sb_reloaded");

    if (typeof window.renderDashboard === "function") window.renderDashboard();
    if (typeof window.renderStaffTable === "function") window.renderStaffTable();
  } catch (err) {
    console.warn("Supabase staff load error:", err.message);
  }
})();
/* === Safe Logout: sign out of Supabase Auth & clear cached staff data === */
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("button, a");
  if (!btn) return;
  const txt = (btn.textContent || "").trim().toLowerCase();
  if (txt !== "logout" && txt !== "sign out") return;

  e.preventDefault();
  try {
    if (window.sb && window.sb.auth) {
      await window.sb.auth.signOut();
    }
  } catch (err) {
    console.warn("Sign out error:", err.message);
  }
  sessionStorage.removeItem("srprh_session_token_v1");
  sessionStorage.removeItem("srprh_user_email_v1");
  sessionStorage.removeItem("srprh_sb_reloaded");
  localStorage.removeItem("srprh_staff_v1");
  window.location.href = "login.html";
}, true);
