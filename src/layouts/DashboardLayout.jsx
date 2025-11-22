// src/layouts/DashboardLayout.jsx
// (VERSI DIPERBAIKI DENGAN SIDEBAR ELEGAN DAN ANIMASI)

import React, { useEffect, useState } from 'react';
import { useNavigate, Outlet, Link, useLocation } from 'react-router-dom';
import { 
  AppShell, Burger, Group, Text, Button, 
  Loader, Center, Alert, NavLink, Title,
  Collapse, Box, ScrollArea, Divider,
  useMantineTheme, rem
} from '@mantine/core';
import { 
  IconHome, IconUsers, IconSchool, IconBook, IconCalendar, 
  IconNews, IconBuilding, IconChecklist, IconHistory, IconPlus,
  IconUserStar, IconUser, IconClipboardList, IconFileUpload,
  IconDatabase, IconDeviceAnalytics, IconActivity, IconBroadcast,
  IconChevronRight, IconChevronDown, IconSettings, IconFolder,
  IconLayoutGrid, IconArrowRight, IconSparkles, IconBuildingCommunity, IconAddressBook, IconBooks, IconFileExport
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';

function DashboardLayout() {
  const [opened, { toggle }] = useDisclosure();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useMantineTheme();
  const [auth, setAuth] = useState({
    loading: true, user: null, error: null, 
  });

  // State untuk menu collapse
  const [userManagementOpen, { toggle: toggleUserManagement }] = useDisclosure(false);
  const [academicOpen, { toggle: toggleAcademic }] = useDisclosure(false);
  const [facilityOpen, { toggle: toggleFacility }] = useDisclosure(false);
  const [contentOpen, { toggle: toggleContent }] = useDisclosure(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem('userToken');
      const userString = localStorage.getItem('userData'); 
      if (!token || !userString) {
        throw new Error('Token atau data user tidak ditemukan. Silakan login ulang.');
      }
      const user = JSON.parse(userString);
      if (!user.nama || !user.role) {
         throw new Error("Data user di local storage tidak lengkap.");
      }
      setAuth({ loading: false, user: user, error: null });
    } catch (err) {
      console.error("Error validasi auth:", err);
      localStorage.removeItem('userToken'); 
      localStorage.removeItem('userData');
      setAuth({ loading: false, user: null, error: err.message });
      navigate('/'); 
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    navigate('/');
    window.location.reload(); 
  };

  // Style untuk navlink dengan animasi
  const animatedNavLinkStyles = {
  root: {
    borderRadius: theme.radius.md,
    marginBottom: rem(4),
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: theme.colors.gray[0],
      transform: 'translateX(5px)',
    },
  },
};

  // Komponen untuk menu dengan expand/collapse
  const CollapsibleMenuSection = ({ 
    icon: Icon, 
    label, 
    opened, 
    onToggle, 
    children 
  }) => (
    <Box>
      <NavLink
        onClick={onToggle}
        label={
          <Group justify="space-between" w="100%">
            <Group gap="sm">
              <Icon size="1.1rem" />
              <Text fw={600} size="sm">{label}</Text>
            </Group>
            {opened ? 
              <IconChevronDown size="1rem" /> : 
              <IconChevronRight size="1rem" />
            }
          </Group>
        }
        styles={{
          root: {
            borderRadius: theme.radius.md,
            marginBottom: rem(8),
            backgroundColor: opened ? theme.colors.gray[0] : 'transparent',
            border: `1px solid ${opened ? theme.colors.gray[2] : 'transparent'}`,
          }
        }}
      />
      <Collapse in={opened}>
        <Box pl={rem(20)} style={{ borderLeft: `2px solid ${theme.colors.green[2]}` }}>
          {children}
        </Box>
      </Collapse>
    </Box>
  );

  if (auth.loading) {
    return (
      <Center h="100vh" bg="gray.0">
        <Group>
          <Loader size="lg" color="green" />
          <Text ml="md" fw={500}>Memverifikasi...</Text>
        </Group>
      </Center>
    );
  }

  if (auth.error) {
    return (
      <Center h="100vh">
        <Alert title="Error!" color="red" variant="filled">
          {auth.error}
        </Alert>
      </Center>
    );
  }

  return (
    <AppShell
      header={{ height: 70 }}
      navbar={{
        width: 320,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      {/* Header Atas dengan gradient */}
      <AppShell.Header style={{ 
        background: `linear-gradient(135deg, ${theme.colors.green[8]} 0%, ${theme.colors.teal[6]} 100%)`,
        border: 'none',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <Group h="100%" px="md">
          <Burger 
            opened={opened} 
            onClick={toggle} 
            hiddenFrom="sm" 
            size="sm" 
            color="white"
          />
          <Group justify="space-between" style={{ flex: 1 }}>
            <Group>
              <IconSparkles size="1.5rem" color="white" />
              <Text fw={800} c="white" size="xl">Portal Jurusan</Text>
            </Group>
            <Group>
              <Box style={{ textAlign: 'right' }}>
                <Text size="sm" c="white" fw={600}>Hi, {auth.user.nama}</Text>
                <Text size="xs" c="gray.2">({auth.user.role})</Text>
              </Box>
              <Button 
                variant="light" 
                color="red" 
                size="xs" 
                onClick={handleLogout}
                style={{ backdropFilter: 'blur(10px)' }}
              >
                Logout
              </Button>
            </Group>
          </Group>
        </Group>
      </AppShell.Header>

      {/* Sidebar Baru dengan Design Elegan */}
      <AppShell.Navbar 
        p="md" 
        style={{ 
          background: `linear-gradient(180deg, ${theme.colors.gray[0]} 0%, white 100%)`,
          borderRight: `1px solid ${theme.colors.gray[2]}`
        }}
      >
        <ScrollArea h="calc(100vh - 100px)">
          
          {/* Menu Utama */}
          <Box mb="lg">
            <NavLink
              label={
                <Group>
                  <IconHome size="1.2rem" />
                  <Text fw={600}>Home Dashboard</Text>
                </Group>
              }
              component={Link}
              to="/dashboard"
              active={location.pathname === '/dashboard'}
              styles={animatedNavLinkStyles}
            />
          </Box>

          {/* === ADMIN PANEL - MENU TERKONSOLIDASI === */}
          {auth.user.role === 'admin' && (
            <Box mb="xl">
              <Title order={4} mb="md" c="green.8" style={{ 
                display: 'flex', 
                alignItems: 'center',
                gap: rem(8)
              }}>
                <IconSettings size="1.2rem" />
                Admin Panel
              </Title>

              {/* 1. MANAJEMEN USER & KOMTING */}
              <CollapsibleMenuSection
                icon={IconUsers}
                label="Manajemen User & Komting"
                opened={userManagementOpen}
                onToggle={toggleUserManagement}
              >
                <NavLink
                  label="Semua Pengguna"
                  description="Kelola semua user sistem"
                  component={Link}
                  to="/dashboard/admin/users"
                  leftSection={<IconUsers size="1rem" />}
                  active={location.pathname.includes('/admin/users')}
                  styles={animatedNavLinkStyles}
                />
                <NavLink
                  label="Data Komting"
                  description="Kelola perwakilan kelas"
                  component={Link}
                  to="/dashboard/admin/komting"
                  leftSection={<IconUserStar size="1rem" />}
                  active={location.pathname.includes('/admin/komting')}
                  styles={animatedNavLinkStyles}
                />
              </CollapsibleMenuSection>

              {/* 2. MANAJEMEN AKADEMIK */}
              <CollapsibleMenuSection
                icon={IconSchool}
                label="Manajemen Akademik"
                opened={academicOpen}
                onToggle={toggleAcademic}
              >
                <NavLink
                  label="Program Studi"
                  description="Kelola data prodi"
                  component={Link}
                  to="/dashboard/admin/prodi"
                  leftSection={<IconSchool size="1rem" />}
                  active={location.pathname.includes('/admin/prodi')}
                  styles={animatedNavLinkStyles}
                />
                <NavLink
                  label="Mata Kuliah"
                  description="Kelola kurikulum"
                  component={Link}
                  to="/dashboard/admin/matakuliah"
                  leftSection={<IconBook size="1rem" />}
                  active={location.pathname.includes('/admin/matakuliah')}
                  styles={animatedNavLinkStyles}
                />
                <NavLink
                  label="Kelas & Jadwal"
                  description="Atur penjadwalan"
                  component={Link}
                  to="/dashboard/admin/kelas"
                  leftSection={<IconCalendar size="1rem" />}
                  active={location.pathname.includes('/admin/kelas')}
                  styles={animatedNavLinkStyles}
                />
              </CollapsibleMenuSection>

              {/* 3. MANAJEMEN FASILITAS */}
              <CollapsibleMenuSection
                icon={IconBuilding}
                label="Manajemen Fasilitas"
                opened={facilityOpen}
                onToggle={toggleFacility}
              >
                <NavLink
                  label="Ruangan"
                  description="Kelola inventory ruangan"
                  component={Link}
                  to="/dashboard/admin/ruangan"
                  leftSection={<IconBuilding size="1rem" />}
                  active={location.pathname.includes('/admin/ruangan')}
                  styles={animatedNavLinkStyles}
                />
                <NavLink
                  label="Booking & Reservasi"
                  description="Kelola peminjaman"
                  component={Link}
                  to="/dashboard/admin/booking"
                  leftSection={<IconChecklist size="1rem" />}
                  active={location.pathname.includes('/admin/booking')}
                  styles={animatedNavLinkStyles}
                />
              </CollapsibleMenuSection>

              {/* 4. MANAJEMEN KONTEN */}
              <CollapsibleMenuSection
                icon={IconNews}
                label="Manajemen Konten"
                opened={contentOpen}
                onToggle={toggleContent}
              >
                <NavLink
                  label="Berita & Pengumuman"
                  description="Publikasi informasi"
                  component={Link}
                  to="/dashboard/admin/pengumuman"
                  leftSection={<IconBroadcast size="1rem" />}
                  active={location.pathname.includes('/admin/pengumuman')}
                  styles={animatedNavLinkStyles}
                />
                <NavLink
                  label="Teks Berjalan"
                  description="Informasi penting"
                  component={Link}
                  to="/dashboard/admin/teks-berjalan"
                  leftSection={<IconNews size="1rem" />}
                  active={location.pathname.includes('/admin/teks-berjalan')}
                  styles={animatedNavLinkStyles}
                />
                <NavLink
                  label="Manajemen Profil Prodi"
                  component={Link}
                  to="/dashboard/admin/prodi/profil"
                  leftSection={<IconBuildingCommunity size="1rem" />}
                />
                <NavLink
                  label="Manajemen Profil Dosen"
                  component={Link}
                  to="/dashboard/admin/profil-dosen"
                  leftSection={<IconAddressBook size="1rem" />}
                />
                <NavLink
                  label="Repository"
                  description="Pusat dokumen"
                  component={Link}
                  to="/dashboard/admin/repository"
                  leftSection={<IconDatabase size="1rem" />}
                  active={location.pathname.includes('/admin/repository')}
                  styles={animatedNavLinkStyles}
                />
              </CollapsibleMenuSection>

              {/* Menu Laporan & Analytics */}
              <Box mt="lg">
                <Text fw={600} size="sm" mb="xs" c="dimmed">ANALYTICS & LOGS</Text>
                <NavLink
                  label="Log Presensi QR"
                  description="Rekap kehadiran"
                  component={Link}
                  to="/dashboard/admin/presensi-log"
                  leftSection={<IconDeviceAnalytics size="1rem" />}
                  active={location.pathname.includes('/admin/presensi-log')}
                  styles={animatedNavLinkStyles}
                />
                <NavLink
                  label="Log Login Pengguna"
                  description="Aktivitas sistem"
                  component={Link}
                  to="/dashboard/admin/login-log"
                  leftSection={<IconActivity size="1rem" />}
                  active={location.pathname.includes('/admin/login-log')}
                  styles={animatedNavLinkStyles}
                />
              </Box>
            </Box>
          )}

          {/* === DOSEN PANEL === */}
          {auth.user.role === 'dosen' && (
            <Box mb="xl">
              <Title order={4} mb="md" c="blue.8">
                Dosen Panel
              </Title>
              <NavLink
                label="Kelas Ajar Saya"
                component={Link}
                to="/dashboard/dosen/kelas"
                leftSection={<IconBook size="1.2rem" />}
                active={location.pathname.includes('/dosen/kelas')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Materi Pembelajaran"
                component={Link}
                to="/dashboard/dosen/materi"
                leftSection={<IconFileUpload size="1.2rem" />}
                active={location.pathname.includes('/dosen/materi')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Tugas & Penilaian"
                component={Link}
                to="/dashboard/dosen/tugas"
                leftSection={<IconClipboardList size="1.2rem" />}
                active={location.pathname.includes('/dosen/tugas')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Forum Diskusi"
                component={Link}
                to="/dashboard/dosen/forum"
                leftSection={<IconUsers size="1.2rem" />}
                active={location.pathname.includes('/dosen/forum')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Repository & Publikasi"
                component={Link}
                to="/dashboard/dosen/repository"
                leftSection={<IconDatabase size="1.2rem" />}
                active={location.pathname.includes('/dosen/repository')}
                styles={animatedNavLinkStyles}
             />
  </Box>
          )}

          {/* === MAHASISWA PANEL === */}
          {auth.user.role === 'mahasiswa' && (
            <Box mb="xl">
              <Title order={4} mb="md" c="orange.8">
                Mahasiswa Panel
              </Title>
              <NavLink
                label="Kelas Saya"
                component={Link}
                to="/dashboard/mahasiswa/kelas" 
                leftSection={<IconBook size="1.2rem" />}
                active={location.pathname.includes('/mahasiswa/kelas')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Presensi Saya"
                component={Link}
                to="/dashboard/mahasiswa/presensi" 
                leftSection={<IconChecklist size="1.2rem" />}
                active={location.pathname.includes('/mahasiswa/presensi')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Tugas Saya"
                component={Link}
                to="/dashboard/mahasiswa/tugas" 
                leftSection={<IconClipboardList size="1.2rem" />}
                active={location.pathname.includes('/mahasiswa/tugas')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Materi Kuliah"
                component={Link}
                to="/dashboard/mahasiswa/materi" 
                leftSection={<IconFileUpload size="1.2rem" />}
                active={location.pathname.includes('/mahasiswa/materi')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Forum Diskusi"
                component={Link}
                to="/dashboard/mahasiswa/forum" 
                leftSection={<IconUsers size="1.2rem" />}
                active={location.pathname.includes('/mahasiswa/forum')}
                styles={animatedNavLinkStyles}
              />
              <NavLink 
                label="Unggah Skripsi/Karya" 
                component={Link} 
                to="/dashboard/mahasiswa/repository" 
                leftSection={<IconFileExport size="1rem" />} 
              />

              {/* Menu Komting untuk Mahasiswa yang adalah Komting */}
              {auth.user.isKomting && (
                <>
                  <Divider my="md" />
                  <Text fw={600} size="sm" mb="xs" c="green.7">KOMTING PANEL</Text>
                  <NavLink
                    label="Booking Ruangan Baru"
                    component={Link}
                    to="/dashboard/booking/new"
                    leftSection={<IconPlus size="1.2rem" />}
                    active={location.pathname.includes('/booking/new')}
                    styles={animatedNavLinkStyles}
                  />
                  <NavLink
                    label="Riwayat Booking Saya"
                    component={Link}
                    to="/dashboard/booking/history"
                    leftSection={<IconHistory size="1.2rem" />}
                    active={location.pathname.includes('/booking/history')}
                    styles={animatedNavLinkStyles}
                  />
                </>
              )}
            </Box>
          )}

          {/* === MENU UMUM UNTUK DOSEN & MAHASISWA === */}
          {(auth.user.role === 'mahasiswa' || auth.user.role === 'dosen') && (
            <Box>
              <Title order={4} mb="md" c="gray.7">
                Portal Umum
              </Title>
              <NavLink
                label="Berita & Pengumuman"
                component={Link}
                to="/dashboard/berita"
                leftSection={<IconBroadcast size="1.2rem" />}
                active={location.pathname.includes('/berita')}
                styles={animatedNavLinkStyles}
              />
              <NavLink
                label="Bank Materi & Referensi"
                component={Link}
                to="/dashboard/bank-materi"
                leftSection={<IconBooks size="1rem" />}
              />
              <NavLink
                label="Profil Saya"
                component={Link}
                to="/dashboard/profile"
                leftSection={<IconUser size="1.2rem" />}
                active={location.pathname.includes('/profile')}
                styles={animatedNavLinkStyles}
              />
            </Box>
          )}

        </ScrollArea>

        {/* Footer Sidebar */}
        <Box 
          style={{ 
            borderTop: `1px solid ${theme.colors.gray[2]}`,
            paddingTop: rem(16)
          }}
        >
          <Text size="xs" c="dimmed" ta="center">
            Portal Jurusan v2.0
          </Text>
          <Text size="xs" c="dimmed" ta="center">
            © {new Date().getFullYear()} - All rights reserved
          </Text>
        </Box>
      </AppShell.Navbar>

      {/* Konten Halaman */}
      <AppShell.Main style={{ background: theme.colors.gray[0] }}>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}

export default DashboardLayout;