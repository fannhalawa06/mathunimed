import { API, ASSETS_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, SimpleGrid, Paper, Group, 
  Divider, Grid, Center, Container, Box
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';


// (1) IMPORT LIBRARY GRAFIK (RECHARTS)
import { 
  ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  Cell
} from 'recharts';

// (2) Warna untuk Diagram Batang
const COLORS_PRODI = ['#228BE6', '#40C057', '#FAB005', '#BE4BDB']; // Biru, Hijau, Kuning, Ungu
const COLORS_JABATAN = ['#845EF7', '#5C7CFA', '#4DABF7', '#66D9E8', '#8CE99A']; // Ungu, Biru, ..., Mint


function StatistikJurusanSection() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fungsi fetch data
  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      // (Ini API Publik, tidak perlu token)
      const response = await axios.get(API.STATS.PUBLIC);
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
  }, []);

  if (loading) return <Container py={60}><Center><Loader /></Center></Container>;

  if (error) {
    return (
      <Container py={60}>
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Box py={60} style={{ background: 'var(--mantine-color-gray-1)' }}>
      <Container size="lg">
        <Box ta="center" mb="xl">
          <Title order={2} mb="md">
            Statistik Jurusan
          </Title>
          <Text c="dimmed" size="lg">
            Data statistik dosen dan mahasiswa di Jurusan Matematika UNIMED.
          </Text>
        </Box>

        {stats && (
          <Grid gutter="xl">

            {/* --- 1. DOSEN PER PRODI --- */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Title order={4} mb="md" ta="center">Dosen per Program Studi</Title>
              <Paper withBorder p="md" radius="md" h={300}>
                {stats.dosen_per_prodi && stats.dosen_per_prodi.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.dosen_per_prodi} margin={{ top: 5, right: 0, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nama_prodi" fontSize={10} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="jumlah" name="Jumlah Dosen">
                        {stats.dosen_per_prodi.map((entry, index) => (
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

            {/* --- 2. MAHASISWA PER PRODI --- */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Title order={4} mb="md" ta="center">Mahasiswa per Program Studi</Title>
              <Paper withBorder p="md" radius="md" h={300}>
                {stats.mahasiswa_per_prodi && stats.mahasiswa_per_prodi.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.mahasiswa_per_prodi} margin={{ top: 5, right: 0, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nama_prodi" fontSize={10} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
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

            {/* --- 3. DOSEN PER JABATAN (TOTAL) --- */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Title order={4} mb="md" mt="xl" ta="center">Dosen per Jabatan (Total)</Title>
              <Paper withBorder p="md" radius="md" h={300}>
                {stats.dosen_per_jabatan_total && stats.dosen_per_jabatan_total.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.dosen_per_jabatan_total} margin={{ top: 5, right: 0, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="jabatan" fontSize={10} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="jumlah" name="Jumlah Dosen">
                        {stats.dosen_per_jabatan_total.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS_JABATAN[index % COLORS_JABATAN.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Center h="100%"><Text c="dimmed">Belum ada data.</Text></Center>
                )}
              </Paper>
            </Grid.Col>

            {/* --- 4. DOSEN PER JABATAN (PER PRODI) --- */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Title order={4} mb="md" mt="xl" ta="center">Dosen per Jabatan (per Prodi)</Title>
              <Paper withBorder p="md" radius="md" h={300}>
                {stats.dosen_per_jabatan_prodi && stats.dosen_per_jabatan_prodi.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    {/* Ini adalah Stacked Bar Chart */}
                    <BarChart data={stats.dosen_per_jabatan_prodi} margin={{ top: 20, right: 20, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nama_prodi" fontSize={10} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Asisten Ahli" stackId="a" fill={COLORS_JABATAN[0]} />
                      <Bar dataKey="Lektor" stackId="a" fill={COLORS_JABATAN[1]} />
                      <Bar dataKey="Lektor Kepala" stackId="a" fill={COLORS_JABATAN[2]} />
                      <Bar dataKey="Guru Besar" stackId="a" fill={COLORS_JABATAN[3]} />
                      <Bar dataKey="Belum Diisi" stackId="a" fill={COLORS_JABATAN[4]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Center h="100%"><Text c="dimmed">Belum ada data.</Text></Center>
                )}
              </Paper>
            </Grid.Col>

          </Grid>
        )}
      </Container>
    </Box>
  );
}

export default StatistikJurusanSection;