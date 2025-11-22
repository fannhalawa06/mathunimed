// src/config/api.js

// --- KONFIGURASI UTAMA ---
// URL BACKEND YANG SUDAH HOSTING DI INFINITYFREE
export const BASE_URL = 'http://api-portal-matematika.infinityfreeapp.com';

// URL untuk Gambar/File (agar tidak perlu ketik manual)
export const ASSETS_URL = BASE_URL;

// --- DAFTAR ENDPOINT API ---
export const API = {
  // Auth
  LOGIN: `${BASE_URL}/login.php`,

  // Master Data (Admin)
  USERS: {
    GET_ALL: `${BASE_URL}/admin/get_all_users.php`,
    CREATE: `${BASE_URL}/admin/create_user.php`,
    UPDATE: `${BASE_URL}/admin/update_user.php`,
    DELETE: `${BASE_URL}/admin/delete_user.php`,
    GET_DOSEN_LIST: `${BASE_URL}/admin/get_all_users.php?role=dosen`,
    GET_MAHASISWA_LIST: `${BASE_URL}/admin/get_all_users.php?role=mahasiswa`,
    GET_DETAILS: `${BASE_URL}/admin/get_user_details.php`,
    GET_KOMTING: `${BASE_URL}/admin/get_komting.php`,
    SET_KOMTING: `${BASE_URL}/admin/set_komting_status.php`,
    GET_DOSEN_PROFILES: `${BASE_URL}/admin/get_all_dosen_profiles.php`,
    UPDATE_DOSEN_PROFILE: `${BASE_URL}/admin/update_dosen_profile.php`,
    GET_PROFILE: `${BASE_URL}/user/get_profile.php`,
    UPDATE_PROFILE: `${BASE_URL}/user/update_profile.php`,
  },
  PRODI: {
    GET_ALL: `${BASE_URL}/master/prodi_get_all.php`,
    CREATE: `${BASE_URL}/master/prodi_create.php`,
    UPDATE: `${BASE_URL}/master/prodi_update.php`,
    DELETE: `${BASE_URL}/master/prodi_delete.php`,
    GET_DETAILS: `${BASE_URL}/admin/get_prodi_details.php`,
    UPDATE_DETAILS: `${BASE_URL}/admin/update_prodi_details.php`,
  },
  MATKUL: {
    GET_ALL: `${BASE_URL}/master/matakuliah_get_all.php`,
    CREATE: `${BASE_URL}/master/matakuliah_create.php`,
    UPDATE: `${BASE_URL}/master/matakuliah_update.php`,
    DELETE: `${BASE_URL}/master/matakuliah_delete.php`,
  },
  RUANGAN: {
    GET_ALL: `${BASE_URL}/master/ruangan_get_all.php`,
    CREATE: `${BASE_URL}/master/ruangan_create.php`,
    UPDATE: `${BASE_URL}/master/ruangan_update.php`,
    DELETE: `${BASE_URL}/master/ruangan_delete.php`,
    GET_AVAILABILITY: `${BASE_URL}/master/get_ruangan_availability.php`,
    GET_FOTOS: `${BASE_URL}/master/get_ruangan_fotos.php`,
    UPLOAD_FOTO: `${BASE_URL}/master/upload_ruangan_foto.php`,
    DELETE_FOTO: `${BASE_URL}/master/delete_ruangan_foto.php`,
  },

  // Fitur Akademik
  KELAS: {
    GET_ALL_ADMIN: `${BASE_URL}/kelas/get_all.php`,
    CREATE: `${BASE_URL}/kelas/create.php`,
    GET_DETAILS: `${BASE_URL}/kelas/get_class_details.php`,
    GET_MAHASISWA: `${BASE_URL}/kelas/get_mahasiswa_by_kelas.php`,
    ADD_MAHASISWA: `${BASE_URL}/kelas/add_mahasiswa.php`,
    REMOVE_MAHASISWA: `${BASE_URL}/kelas/remove_mahasiswa.php`,
    GET_MY_KELAS: `${BASE_URL}/kelas/get_my_kelas.php`,
    GET_MY_TEACHING: `${BASE_URL}/kelas/get_my_teaching_classes.php`,
  },
  MATERI: {
    GET_BY_KELAS: `${BASE_URL}/materi/get_by_kelas.php`,
    UPLOAD: `${BASE_URL}/materi/upload.php`,
    DELETE: `${BASE_URL}/materi/delete.php`,
    GET_MY_ALL: `${BASE_URL}/materi/get_my_materials.php`,
    GET_ALL_MHS: `${BASE_URL}/materi/get_all_by_mahasiswa.php`,
  },
  TUGAS: {
    GET_BY_KELAS: `${BASE_URL}/tugas/get_by_kelas.php`,
    CREATE: `${BASE_URL}/tugas/create.php`,
    SUBMIT: `${BASE_URL}/tugas/submit.php`,
    GET_SUBMISSIONS: `${BASE_URL}/tugas/get_submissions_by_tugas.php`,
    GIVE_NILAI: `${BASE_URL}/tugas/give_nilai.php`,
    GET_DOSEN_OVERVIEW: `${BASE_URL}/tugas/get_dosen_tugas_overview.php`,
    GET_ALL_MHS: `${BASE_URL}/tugas/get_all_by_mahasiswa.php`,
  },
  PRESENSI: {
    BUKA_SESI: `${BASE_URL}/presensi/buka_sesi.php`,
    TUTUP_SESI: `${BASE_URL}/presensi/tutup_sesi.php`,
    SCAN: `${BASE_URL}/presensi/scan.php`,
    GET_LOG: `${BASE_URL}/presensi/get_log_by_sesi.php`,
    GET_ALL_SESI: `${BASE_URL}/presensi/get_all_sesi_by_kelas.php`,
    MANUAL_OVERRIDE: `${BASE_URL}/presensi/manual_override.php`,
    GET_MY_HISTORY: `${BASE_URL}/presensi/get_my_full_history.php`,
    GET_ALL_LOGS_ADMIN: `${BASE_URL}/admin/get_all_presensi_logs.php`,
    UPDATE_STATUS_MANUAL: `${BASE_URL}/presensi/update_status_manual.php`,
    GET_RIWAYAT: `${BASE_URL}/presensi/get_riwayat_presensi.php`,
  },
  FORUM: {
    GET_THREADS: `${BASE_URL}/forum/get_threads_by_kelas.php`,
    CREATE_THREAD: `${BASE_URL}/forum/create_thread.php`,
    DELETE_THREAD: `${BASE_URL}/forum/delete_thread.php`,
    GET_REPLIES: `${BASE_URL}/forum/get_replies_by_thread.php`,
    CREATE_REPLY: `${BASE_URL}/forum/create_reply.php`,
    DELETE_REPLY: `${BASE_URL}/forum/delete_reply.php`,
    GET_DOSEN_OVERVIEW: `${BASE_URL}/forum/get_dosen_forum_overview.php`,
    GET_MAHASISWA_OVERVIEW: `${BASE_URL}/forum/get_mahasiswa_forum_overview.php`,
  },

  // Fitur Umum & Publik
  BOOKING: {
    CREATE: `${BASE_URL}/booking/create.php`,
    GET_ALL_ADMIN: `${BASE_URL}/booking/get_all_admin.php`,
    VERIFIKASI: `${BASE_URL}/booking/verifikasi.php`,
    GET_MY_HISTORY: `${BASE_URL}/booking/get_my_history.php`,
    DELETE: `${BASE_URL}/booking/delete.php`,
    DELETE_ALL_ADMIN: `${BASE_URL}/booking/delete_all_admin.php`,
    CANCEL: `${BASE_URL}/booking/cancel.php`,
  },
  PENGUMUMAN: {
    GET_ALL: `${BASE_URL}/pengumuman/get_all.php`,
    GET_LANDING: `${BASE_URL}/public/get_berita_landing.php`,
    GET_DETAILS: `${BASE_URL}/pengumuman/get_details.php`,
    CREATE: `${BASE_URL}/pengumuman/create.php`,
    UPDATE: `${BASE_URL}/pengumuman/update.php`,
    DELETE: `${BASE_URL}/pengumuman/delete.php`,
  },
  RUNNING_TEXT: {
    GET: `${BASE_URL}/master/get_running_text.php`,
    UPDATE: `${BASE_URL}/master/update_running_text.php`,
  },
  REPOSITORY: {
    GET_ADMIN: `${BASE_URL}/repository/get_all_admin.php`,
    VERIFIKASI: `${BASE_URL}/repository/verifikasi.php`,
    GET_MY: `${BASE_URL}/repository/get_my_submissions.php`,
    UPLOAD: `${BASE_URL}/repository/upload.php`,
    DELETE: `${BASE_URL}/repository/delete.php`,
  },
  PUBLIC: {
    PRODI: `${BASE_URL}/public/get_prodi_list.php`,
    DOSEN: `${BASE_URL}/public/get_dosen_by_prodi.php`,
    LULUSAN: `${BASE_URL}/public/get_lulusan_by_prodi.php`,
    MATKUL: `${BASE_URL}/public/get_matkul_by_prodi.php`,
    BERITA: `${BASE_URL}/public/get_berita_by_prodi.php`,
  },
  STATS: {
    DASHBOARD: `${BASE_URL}/admin/get_dashboard_stats.php`,
    PUBLIC: `${BASE_URL}/public/get_public_stats.php`,
    LOGIN_LOGS: `${BASE_URL}/admin/get_login_logs.php`,
  },
  BANK_MATERI: {
    GET_ALL: `${BASE_URL}/bank_materi/get_all.php`,
    UPLOAD: `${BASE_URL}/bank_materi/upload.php`,
    DELETE: `${BASE_URL}/bank_materi/delete.php`,
  },
  MAHASISWA: {
    DASHBOARD: `${BASE_URL}/mahasiswa/get_dashboard_data.php`,
  },
};

export default API;