// src/pages/mahasiswa/MahasiswaHome.jsx
// (VERSI FINAL - DENGAN BADGE KOMTING KEREN & FIX GRID IMPORT)

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Group, Box, Avatar, Paper, 
  SimpleGrid, ThemeIcon, Button, Card, Stack, Badge, Grid // TAMBAH GRID DI SINI
} from '@mantine/core';
import { 
  IconAlertCircle, IconBook, IconChecklist, IconQrcode, 
  IconSchool, IconUser, IconUserStar // (1) Tambah IconUserStar
} from '@tabler/icons-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { API, ASSETS_URL } from '../../config/api';
import PengumumanFeed from '../../components/PengumumanFeed';

function MahasiswaHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('userToken');
        const res = await axios.get(API.MAHASISWA.DASHBOARD, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        setError('Gagal memuat data dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader />;
  if (error) return <Alert color="red" icon={<IconAlertCircle/>}>{error}</Alert>;

  const { profil, total_kelas, tugas_pending } = data;

  return (
    <Box>
      {/* 1. Teks Berjalan */}
      <PengumumanFeed />

      <Grid gutter="lg">
        {/* 2. Kartu Profil (Kiri) */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper withBorder radius="md" p="xl" style={{ textAlign: 'center', height: '100%' }}>
            <Avatar 
              src={profil.foto_path ? `${ASSETS_URL}/${profil.foto_path}` : null} 
              size={120} radius={120} mx="auto" mb="md" color="blue"
            >
              <IconUser size={60} />
            </Avatar>
            <Text fw={700} size="xl" mt="sm">{profil.nama_lengkap}</Text>
            <Text c="dimmed" size="sm">NIM: {profil.nomor_induk}</Text>
            
            {/* BAGIAN BADGE PROFIL */}
            <Group justify="center" mt="md" gap="xs" wrap="wrap">
               <Badge size="lg" color="blue" variant="light">{profil.nama_prodi || 'Mahasiswa'}</Badge>
               
               {profil.angkatan && (
                 <Badge size="lg" color="gray" variant="outline">{profil.angkatan}</Badge>
               )}
               
               {/* (2) LOGIKA BADGE KOMTING */}
               {Number(profil.is_komting) === 1 && (
                 <Badge 
                    size="lg" 
                    variant="gradient" 
                    gradient={{ from: 'orange', to: 'red' }}
                    leftSection={<IconUserStar size={14} />}
                 >
                    Komting
                 </Badge>
               )}
            </Group>

            <Button 
              component={Link} to="/dashboard/mahasiswa/profile"
              variant="light" fullWidth mt="xl" radius="md"
            >
              Edit Profil
            </Button>
          </Paper>
        </Grid.Col>

        {/* 3. Statistik & Menu (Kanan) */}
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Stack>
             {/* Statistik */}
             <SimpleGrid cols={2}>
                <Card withBorder shadow="sm" radius="md" p="lg">
                   <Group>
                      <ThemeIcon size="xl" color="blue" variant="light"><IconSchool size={28}/></ThemeIcon>
                      <Box>
                         <Text c="dimmed" size="xs" fw={700}>KELAS SAYA</Text>
                         <Text fw={700} size="xl">{total_kelas} Kelas</Text>
                      </Box>
                   </Group>
                </Card>
                <Card withBorder shadow="sm" radius="md" p="lg">
                   <Group>
                      <ThemeIcon size="xl" color={tugas_pending > 0 ? 'red' : 'green'} variant="light">
                         <IconChecklist size={28}/>
                      </ThemeIcon>
                      <Box>
                         <Text c="dimmed" size="xs" fw={700}>TUGAS PENDING</Text>
                         <Text fw={700} size="xl" c={tugas_pending > 0 ? 'red' : 'green'}>
                            {tugas_pending} Tugas
                         </Text>
                      </Box>
                   </Group>
                </Card>
             </SimpleGrid>

             {/* Menu Cepat */}
             <Text fw={600} size="lg" mt="md">Akses Cepat</Text>
             <SimpleGrid cols={3}>
                <Button component={Link} to="/dashboard/mahasiswa/presensi" h={80} variant="default" color="gray">
                   <Stack gap={2} align="center"><IconQrcode size={24}/><Text size="xs">Scan Presensi</Text></Stack>
                </Button>
                <Button component={Link} to="/dashboard/mahasiswa/tugas" h={80} variant="default" color="gray">
                   <Stack gap={2} align="center"><IconChecklist size={24}/><Text size="xs">Lihat Tugas</Text></Stack>
                </Button>
                <Button component={Link} to="/dashboard/mahasiswa/materi" h={80} variant="default" color="gray">
                   <Stack gap={2} align="center"><IconBook size={24}/><Text size="xs">Materi Kuliah</Text></Stack>
                </Button>
             </SimpleGrid>
          </Stack>
        </Grid.Col>
      </Grid>
    </Box>
  );
}

export default MahasiswaHome;