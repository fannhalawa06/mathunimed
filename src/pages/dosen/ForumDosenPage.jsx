// src/pages/dosen/ForumDosenPage.jsx

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Group, Box, Badge,
  SimpleGrid, Paper, ThemeIcon, Card, Divider
} from '@mantine/core';
import { 
  IconMessageCircle, IconMessage2, IconArrowRight, 
  IconAlertCircle, IconClock 
} from '@tabler/icons-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { API } from '../../config/api';

function ForumDosenPage() {
  const [data, setData] = useState({ kelas_list: [], recent_threads: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('userToken');
        const response = await axios.get(API.FORUM.GET_DOSEN_OVERVIEW, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setData(response.data);
      } catch (err) {
        setError('Gagal memuat ringkasan forum.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader />;
  if (error) return <Alert color="red" title="Error" icon={<IconAlertCircle/>}>{error}</Alert>;

  return (
    <Box>
      <Title order={2} mb="lg">Pusat Diskusi Kelas</Title>
      <Text c="dimmed" mb="xl">Pantau aktivitas diskusi dari seluruh kelas yang Anda ampu.</Text>

      {/* Bagian 1: Ringkasan Per Kelas */}
      <Title order={4} mb="md">Aktivitas per Kelas</Title>
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg" mb="xl">
        {data.kelas_list.length > 0 ? (
          data.kelas_list.map((k) => (
            <Paper 
              key={k.kelas_id} 
              p="md" 
              radius="md" 
              withBorder 
              component={Link}
              // Kita arahkan user ke halaman Detail Kelas (Tab Forum belum auto-open, user harus klik tab Forum manual)
              // Atau nanti kita bisa bikin logic di DetailKelas untuk auto open tab berdasarkan URL query
              to={`/dashboard/dosen/kelas/${k.kelas_id}`} 
              style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              <Group justify="space-between" mb="xs">
                <ThemeIcon color="blue" variant="light" size="lg">
                  <IconMessageCircle size={20} />
                </ThemeIcon>
                <Badge size="lg" color={k.jumlah_topik > 0 ? 'green' : 'gray'}>
                  {k.jumlah_topik} Topik
                </Badge>
              </Group>
              <Text fw={700} lineClamp={1}>{k.nama_matkul}</Text>
              <Text size="sm" c="dimmed">{k.nama_kelas}</Text>
            </Paper>
          ))
        ) : (
          <Text c="dimmed">Anda belum memiliki kelas aktif.</Text>
        )}
      </SimpleGrid>

      <Divider my="xl" />

      {/* Bagian 2: Diskusi Terbaru (Lintas Kelas) */}
      <Title order={4} mb="md">Diskusi Terbaru (Real-time Feed)</Title>
      <Box>
        {data.recent_threads.length > 0 ? (
          data.recent_threads.map((thread) => (
            <Card key={thread.thread_id} shadow="sm" p="md" radius="md" withBorder mb="sm">
              <Group justify="space-between" align="flex-start">
                <Box style={{ flex: 1 }}>
                   <Group gap="xs" mb={4}>
                      <Badge color="grape" variant="dot" size="sm">{thread.nama_kelas}</Badge>
                      <Text size="xs" c="dimmed">
                        <IconClock size={12} style={{ marginBottom: -2, marginRight: 4 }}/>
                        {new Date(thread.tanggal_posting).toLocaleString('id-ID')}
                      </Text>
                   </Group>
                   <Text fw={600} size="lg" component={Link} to={`/dashboard/forum/thread/${thread.thread_id}`} c="blue" style={{ textDecoration: 'none' }}>
                     {thread.judul}
                   </Text>
                   <Text size="sm" c="dimmed">Oleh: {thread.author_nama}</Text>
                </Box>
                
                <Badge variant="light" color="gray" leftSection={<IconMessage2 size={12}/>}>
                  {thread.jumlah_balasan} Balasan
                </Badge>
              </Group>
            </Card>
          ))
        ) : (
          <Alert color="blue" variant="light">Belum ada aktivitas diskusi di kelas Anda.</Alert>
        )}
      </Box>
    </Box>
  );
}

export default ForumDosenPage;