// src/App.jsx
// (VERSI FINAL - SEMUA FITUR TERMASUK BANK MATERI - DIPERBAIKI)

import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import LandingPage from './pages/LandingPage';
import DashboardHome from './pages/DashboardHome';

// --- ADMIN PAGES ---
import UserManagementPage from './pages/admin/UserManagementPage'; 
import ManajemenKomtingPage from './pages/admin/ManajemenKomtingPage';
import ProdiManagementPage from './pages/admin/ProdiManagementPage';
import ManajemenProfilProdi from './pages/admin/ManajemenProfilProdi';
import ManajemenProfilDosen from './pages/admin/ManajemenProfilDosen';
import MataKuliahManagementPage from './pages/admin/MataKuliahManagementPage';
import KelasManagementPage from './pages/admin/KelasManagementPage';
import KelasDetailPage from './pages/admin/KelasDetailPage'; 
import PengumumanManagementPage from './pages/admin/PengumumanManagementPage';
import RuanganManagementPage from './pages/admin/RuanganManagementPage';
import BookingManagementPage from './pages/admin/BookingManagementPage';
import RepositoryManagementPage from './pages/admin/RepositoryManagementPage'; 
import ManajemenTeksBerjalan from './pages/admin/ManajemenTeksBerjalan';
import PresensiLogPage from './pages/admin/PresensiLogPage';
import LogLoginPage from './pages/admin/LogLoginPage';

// --- MAHASISWA PAGES ---
import KelasSayaPage from './pages/mahasiswa/KelasSayaPage';
import KelasMahasiswaDetailPage from './pages/mahasiswa/KelasMahasiswaDetailPage';
import BookingPage from './pages/mahasiswa/BookingPage';
import BookingHistoryPage from './pages/mahasiswa/BookingHistoryPage';
import PresensiSayaPage from './pages/mahasiswa/PresensiSayaPage';
import ForumMahasiswaPage from './pages/mahasiswa/ForumMahasiswaPage';
import RepositoryMahasiswaPage from './pages/mahasiswa/RepositoryMahasiswaPage';
import MateriMahasiswaPage from './pages/mahasiswa/MateriMahasiswaPage';
import TugasMahasiswaPage from './pages/mahasiswa/TugasMahasiswaPage';

// --- DOSEN PAGES ---
import DosenKelasAjarPage from './pages/dosen/DosenKelasAjarPage';
import KelasDosenDetailPage from './pages/dosen/KelasDosenDetailPage';
import TugasSubmissionsPage from './pages/dosen/TugasSubmissionsPage';
import PresensiManualPage from './pages/dosen/PresensiManualPage';
import MyMaterialsPage from './pages/dosen/MyMaterialsPage';
import ForumDosenPage from './pages/dosen/ForumDosenPage';
import TugasDosenPage from './pages/dosen/TugasDosenPage';
import RepositoryDosenPage from './pages/dosen/RepositoryDosenPage';

// --- FORUM PAGES ---
import ForumThreadPage from './pages/forum/ForumThreadPage'; 

// --- SHARED PAGES (Bisa diakses berbagai role) ---
import BeritaPage from './pages/shared/BeritaPage';
import BeritaDetailPage from './pages/shared/BeritaDetailPage';
import BankMateriPage from './pages/shared/BankMateriPage';
import ProfilePage from './pages/shared/ProfilePage';

const NotFound = () => (
  <div style={{ padding: '2rem', textAlign: 'center' }}>
    <h2>404 - Halaman Tidak Ditemukan</h2>
    <p>Halaman yang Anda cari tidak ada atau sedang dalam pengembangan.</p>
  </div>
);

function App() {
  return (
    <Routes>
      {/* Rute Publik (Landing Page) */}
      <Route path="/" element={<LandingPage />} />

      {/* Rute Privat (Dijaga DashboardLayout) */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        
        {/* Halaman Utama Dashboard */}
        <Route index element={<DashboardHome />} /> 
        
        {/* === RUTE ADMIN === */}
        <Route path="admin/users" element={<UserManagementPage />} />
        <Route path="admin/komting" element={<ManajemenKomtingPage />} /> 
        <Route path="admin/prodi" element={<ProdiManagementPage />} /> 
        <Route path="admin/prodi/profil" element={<ManajemenProfilProdi />} /> 
        <Route path="admin/profil-dosen" element={<ManajemenProfilDosen />} />
        <Route path="admin/matakuliah" element={<MataKuliahManagementPage />} />
        <Route path="admin/kelas" element={<KelasManagementPage />} /> 
        <Route path="admin/kelas/:kelasId" element={<KelasDetailPage />} /> 
        <Route path="admin/pengumuman" element={<PengumumanManagementPage />} /> 
        <Route path="admin/ruangan" element={<RuanganManagementPage />} /> 
        <Route path="admin/booking" element={<BookingManagementPage />} /> 
        <Route path="admin/repository" element={<RepositoryManagementPage />} />
        <Route path="admin/teks-berjalan" element={<ManajemenTeksBerjalan />} />
        <Route path="admin/presensi-log" element={<PresensiLogPage />} /> 
        <Route path="admin/login-log" element={<LogLoginPage />} />
        
        {/* === RUTE DOSEN === */}
        <Route path="dosen/kelas" element={<DosenKelasAjarPage />} /> 
        <Route path="dosen/kelas/:kelasId" element={<KelasDosenDetailPage />} />
        <Route path="dosen/forum" element={<ForumDosenPage />} />
        <Route path="dosen/tugas" element={<TugasDosenPage />} />
        <Route path="dosen/profile" element={<ProfilePage />} />
        
        
        {/* PERBAIKAN: Rute MyMaterialsPage yang benar */}
        <Route path="dosen/materi" element={<MyMaterialsPage />} />
        <Route path="dosen/materi-saya" element={<MyMaterialsPage />} />
        <Route path="dosen/repository" element={<RepositoryDosenPage />} />

        <Route 
          path="dosen/kelas/:kelasId/tugas/:tugasId/submissions" 
          element={<TugasSubmissionsPage />} 
        />
        <Route path="dosen/presensi/:kelasId/:sesiId" element={<PresensiManualPage />} />
        
        {/* === RUTE MAHASISWA/KOMTING === */}
        <Route path="mahasiswa/kelas" element={<KelasSayaPage />} />
        <Route path="mahasiswa/kelas/:kelasId" element={<KelasMahasiswaDetailPage />} />
        <Route path="mahasiswa/presensi" element={<PresensiSayaPage />} />
        <Route path="mahasiswa/forum" element={<ForumMahasiswaPage />} />
        <Route path="mahasiswa/repository" element={<RepositoryMahasiswaPage />} />
        <Route path="mahasiswa/materi" element={<MateriMahasiswaPage />} />
        <Route path="mahasiswa/tugas" element={<TugasMahasiswaPage />} />
        <Route path="mahasiswa/profile" element={<ProfilePage />} />

        {/* Rute Khusus Komting */}
        <Route path="booking/new" element={<BookingPage />} />
        <Route path="booking/history" element={<BookingHistoryPage />} />
        
        {/* === RUTE UMUM / SHARED === */}
        <Route path="forum/thread/:threadId" element={<ForumThreadPage />} />
        
        <Route path="berita" element={<BeritaPage />} />
        <Route path="berita/:pengumumanId" element={<BeritaDetailPage />} />
        
        {/* Rute Bank Materi */}
        <Route path="bank-materi" element={<BankMateriPage />} />
        <Route path="profile" element={<ProfilePage />} />
        
        {/* Rute 404 (Jika URL salah ketik) */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Rute 404 untuk semua path yang tidak match */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;