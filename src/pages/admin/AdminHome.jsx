// src/pages/admin/AdminHome.jsx
// (VERSI FIX - SESUAI STRUKTUR PHP BARU)

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, SimpleGrid, Paper, Group, ThemeIcon,
  Divider, Grid, Center, Button, Box, Stack
} from '@mantine/core';
import { 
  IconAlertCircle, IconUsers, IconUserStar, IconBook, 
  IconCalendar, IconChecklist, IconFileExport, IconBuilding,
  IconUserCheck, IconPlus, IconNews, IconAlertTriangle, IconArrowRight
} from '@tabler/icons-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import { 
  ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, Tooltip as RechartsTooltip
} from 'recharts';

import { API } from '../../config/api'; 

// (Komponen Kartu Statistik)
function StatCard({ title, value, icon, color }) {
  return (
    <Paper withBorder p="md" radius="md">
      <Group justify="space-between">
        <Text size="xs" c="dimmed" tt="uppercase" fw={700}>{title}</Text>
        <ThemeIcon color={color} variant="light" size={38} radius="md">{icon}</ThemeIcon>
      </Group>
      <Text fz={32} fw={700} mt="md">{value}</Text>
    </Paper>
  );
}

// (Warna Grafik)
const COLORS_BOOKING = { pending: '#FAB005', disetujui: '#40C057', ditolak: '#FA5252', dibatalkan: '#868e96' };
const COLORS_REPO = { pending: '#FAB005', approved: '#40C057', rejected: '#FA5252' };
const COLORS_ROLE = { Mahasiswa: '#12B886', Dosen: '#BE4BDB', Admin: '#228BE6' };
const COLORS_PRODI = ['#228BE6', '#40C057', '#FAB005', '#BE4BDB'];

function AdminHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    // setLoading(true); // Matikan agar tidak berkedip saat auto-refresh
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.STATS.DASHBOARD, { 
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log("Stats Data:", response.data); // Debugging
      setStats(response.data);
    } catch (err) {
      console.error("Gagal fetch stats:", err);
      setError(err.response?.data?.message || 'Gagal mengambil data statistik.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); 
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats) return <Loader />;

  if (error) {
    return <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">{error}</Alert>;
  }

  // --- (1) AMBIL DATA DENGAN CARA BARU (SESUAI STRUKTUR PHP) ---
  
  // Data Pending Actions (Langsung dari objek 'pending_actions')
  const pendingBookings = stats.pending_actions?.booking || 0;
  const pendingRepo = stats.pending_actions?.repository || 0;
  
  // Data Role (Dari objek 'users')
  const roleData = stats.users ? [
    { name: 'Mahasiswa', value: parseInt(stats.users.mahasiswa) || 0 },
    { name: 'Dosen', value: parseInt(stats.users.dosen) || 0 },
    { name: 'Admin', value: parseInt(stats.users.admin) || 0 },
  ] : [];

  return (
    <div>
      <Title order={2} mb="lg">Dashboard Admin</Title>
      
      {stats && (
        <>
          {/* --- KOTAK AKSI & JALAN PINTAS --- */}
          <Grid gutter="md" mb="xl">
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Paper withBorder p="md" radius="md" shadow="sm">
                <Group>
                  <ThemeIcon color="yellow" variant="light" size={40} radius="md">
                    <IconAlertTriangle size={24} />
                  </ThemeIcon>
                  <Title order={4}>Perlu Tindakan Anda</Title>
                </Group>
                <Divider my="sm" />

                {/* Booking Pending */}
                <Group justify="space-between" mt="sm">
                  <Box> 
                    <Text fw={500}>{pendingBookings} Booking Ruangan</Text>
                    <Text size="sm" c="dimmed">Menunggu verifikasi Anda</Text>
                  </Box>
                  <Button 
                    component={Link} to="/dashboard/admin/booking"
                    variant="light" color="yellow" rightSection={<IconArrowRight size={14}/>}
                    disabled={pendingBookings === 0}
                  >
                    Lihat
                  </Button>
                </Group>
                
                {/* Repository Pending */}
                <Group justify="space-between" mt="md">
                  <Box>
                    <Text fw={500}>{pendingRepo} Karya Ilmiah</Text>
                    <Text size="sm" c="dimmed">Menunggu persetujuan Anda</Text>
                  </Box>
                  <Button 
                    component={Link} to="/dashboard/admin/repository"
                    variant="light" color="yellow" rightSection={<IconArrowRight size={14}/>}
                    disabled={pendingRepo === 0}
                  >
                    Lihat
                  </Button>
                </Group>
              </Paper>
            </Grid.Col>
            
            {/* Jalan Pintas */}
            <Grid.Col span={{ base: 12, md: 6 }}>
               <Paper withBorder p="md" radius="md" shadow="sm">
                <Group>
                  <ThemeIcon color="blue" variant="light" size={40} radius="md">
                    <IconPlus size={24} />
                  </ThemeIcon>
                  <Title order={4}>Jalan Pintas</Title>
                </Group>
                <Divider my="sm" />
                <SimpleGrid cols={3} spacing="md" mt="sm">
                  <Button component={Link} to="/dashboard/admin/users" variant="default" h={80}>
                    <Stack align="center" gap={0}><IconUsers /><Text size="xs">Tambah User</Text></Stack>
                  </Button>
                  <Button component={Link} to="/dashboard/admin/pengumuman" variant="default" h={80}>
                     <Stack align="center" gap={0}><IconNews /><Text size="xs">Buat Postingan</Text></Stack>
                  </Button>
                  <Button component={Link} to="/dashboard/admin/kelas" variant="default" h={80}>
                     <Stack align="center" gap={0}><IconCalendar /><Text size="xs">Buka Kelas</Text></Stack>
                  </Button>
                </SimpleGrid>
               </Paper>
            </Grid.Col>
          </Grid>
          
          {/* --- KARTU STATISTIK (ANGKA) --- */}
          <Title order={3} mb="md">Statistik Total</Title>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="lg">
            <StatCard title="Total Mahasiswa" value={stats.users?.mahasiswa || 0} icon={<IconUsers size={22} />} color="blue" />
            <StatCard title="Total Dosen" value={stats.users?.dosen || 0} icon={<IconUserStar size={22} />} color="grape" />
            <StatCard title="Total Komting" value={stats.users?.komting || 0} icon={<IconUserCheck size={22} />} color="teal" />
            <StatCard title="Total Kelas Dibuka" value={stats.kelas_count || 0} icon={<IconCalendar size={22} />} color="cyan" />
          </SimpleGrid>
          
          <Divider my="xl" />
          
          {/* --- GRAFIK (DIAGRAM) --- */}
          <Grid gutter="xl">
            {/* Grafik Mahasiswa per Prodi */}
            <Grid.Col span={{ base: 12, md: 12, lg: 7 }}>
              <Title order={4} mb="md">Komposisi Mahasiswa per Prodi</Title>
              <Paper withBorder p="md" radius="md" h={300}>
                {stats.mahasiswa_per_prodi?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.mahasiswa_per_prodi} margin={{ top: 5, right: 0, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nama_prodi" fontSize={10} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="jumlah" name="Jumlah Mahasiswa">
                        {stats.mahasiswa_per_prodi.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS_PRODI[index % COLORS_PRODI.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Center h="100%"><Text c="dimmed">Belum ada data.</Text></Center>
                )}
              </Paper>
            </Grid.Col>
            
            {/* Grafik Role Pengguna */}
            <Grid.Col span={{ base: 12, md: 12, lg: 5 }}>
              <Title order={4} mb="md">Komposisi Role Pengguna</Title>
              <Paper withBorder p="md" radius="md" h={300}>
                {roleData.some(d => d.value > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={roleData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                        {roleData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS_ROLE[entry.name]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Center h="100%"><Text c="dimmed">Belum ada data role.</Text></Center>
                )}
              </Paper>
            </Grid.Col>
            
            {/* Grafik Status Booking */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Title order={4} mb="md">Status Booking Ruangan</Title>
              <Paper withBorder p="md" radius="md" h={300}>
                {stats.booking_status?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.booking_status} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                        {stats.booking_status.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS_BOOKING[entry.name] || '#8884d8'} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Center h="100%"><Text c="dimmed">Belum ada data booking.</Text></Center>
                )}
              </Paper>
            </Grid.Col>
            
            {/* Grafik Status Repository */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Title order={4} mb="md">Status Repository</Title>
              <Paper withBorder p="md" radius="md" h={300}>
                {stats.repository_status?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.repository_status} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                        {stats.repository_status.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS_REPO[entry.name] || '#8884d8'} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Center h="100%"><Text c="dimmed">Belum ada data repository.</Text></Center>
                )}
              </Paper>
            </Grid.Col>
            
          </Grid>
        </>
      )}
    </div>
  );
}

export default AdminHome;