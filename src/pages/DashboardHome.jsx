// src/pages/DashboardHome.jsx
// (VERSI FINAL - Sudah ada Dosen)

import React, { useState, useEffect } from 'react';
import { Loader, Center, Alert, Title } from '@mantine/core';

// Impor semua "Rumah"
import AdminHome from './admin/AdminHome';
import MahasiswaHomePage from './mahasiswa/MahasiswaHome';
import DosenHomePage from './dosen/DosenHomePage'; // <-- Impor Dosen

function DashboardHome() {
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const userString = localStorage.getItem('userData');
      if (userString) {
        const user = JSON.parse(userString);
        console.log('🔍 User role detected:', user.role);
        setRole(user.role);
      } else {
        setError('Data user tidak ditemukan. Silakan login kembali.');
        setRole(null);
      }
    } catch (e) {
      console.error('❌ Error parsing user data:', e);
      setError('Gagal memuat data user. Silakan login kembali.');
      setRole(null);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <Center h="100vh">
        <Loader size="lg" />
        <Title order={4} ml="md">Memuat Dashboard...</Title>
      </Center>
    );
  }

  if (error) {
    return (
      <Center h="100vh">
        <Alert color="red" title="Error!" variant="filled">
          {error}
        </Alert>
      </Center>
    );
  }

  // --- Logika Pengarahan Berdasarkan Role ---
  console.log('🎯 Redirecting to dashboard for role:', role);

  if (role === 'admin') {
    return <AdminHome />;
  }

  if (role === 'mahasiswa') {
    return <MahasiswaHomePage />;
  }

  if (role === 'dosen') {
    return <DosenHomePage />;
  }

  // Jika role tidak dikenali
  return (
    <Center h="100vh">
      <Alert color="orange" title="Role Tidak Dikenali" variant="outline">
        <Text>Role "{role}" tidak dikenali dalam sistem.</Text>
        <Text size="sm" mt="sm">Silakan hubungi administrator.</Text>
      </Alert>
    </Center>
  );
}

export default DashboardHome;