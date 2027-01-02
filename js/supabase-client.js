/* === js/supabase-client.js — SRPRH Supabase Client === */
(function () {
  "use strict";

  const SUPABASE_URL = "https://srfdemshjjiylmtkmmvy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3ny5RlOX8vAQw9AKOV6eZA_7jf5QsfA";

  if (typeof window.supabase === "undefined") {
    console.warn("Supabase JS library not loaded. Add the CDN script before js/supabase-client.js.");
    return;
  }

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  window.sb = sb;

  window.SRPRH_DB = {
    async getStaff() {
      const { data, error } = await sb.from("staff").select("*").order("staff_id");
      if (error) throw error;
      return data || [];
    },

    async saveStaff(row) {
      const { data, error } = await sb.from("staff").upsert(row, { onConflict: "staff_id" }).select().single();
      if (error) throw error;
      return data;
    },

    async deleteStaff(staffId) {
      const { error } = await sb.from("staff").delete().eq("staff_id", staffId);
      if (error) throw error;
      return true;
    },

    async getDropdowns() {
      const { data, error } = await sb.from("dropdown_lists").select("*").order("value");
      if (error) throw error;
      const categories = (data || []).filter((r) => r.list_type === "category").map((r) => r.value);
      const departments = (data || []).filter((r) => r.list_type === "department").map((r) => r.value);
      return { categories, departments };
    },

    async uploadPhoto(staffId, file) {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${staffId}.${ext}`;
      const { error: uploadErr } = await sb.storage
        .from("profile-photos")
        .upload(path, file, { upsert: true, contentType: file.type || "image/jpeg" });
      if (uploadErr) throw uploadErr;

      const { data } = sb.storage.from("profile-photos").getPublicUrl(path);
      const photoUrl = data.publicUrl;

      const { error: dbErr } = await sb
        .from("staff")
        .update({ photo_url: photoUrl, updated_at: new Date().toISOString() })
        .eq("staff_id", staffId);
      if (dbErr) throw dbErr;

      return photoUrl;
    },

    async testConnection() {
      const { data, error } = await sb.from("staff").select("staff_id").limit(1);
      if (error) {
        console.error("Supabase connection error:", error.message);
        return false;
      }
      console.log("Supabase connected! Sample:", data);
      return true;
    },
  };
})();
