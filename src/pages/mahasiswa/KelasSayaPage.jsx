import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  SimpleGrid, Paper, ThemeIcon
} from '@mantine/core';
import { IconAlertCircle, IconBook, IconUser } from '@tabler/icons-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function KelasSayaPage() {
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fungsi fetch data
  const fetchKelasSaya = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.KELAS.GET_MY_KELAS, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // --- FIX BUG: Pastikan response.data adalah Array ---
      if (Array.isArray(response.data)) {
        setKelasList(response.data);
      } else {
         // Jika API mengirim objek error (bukan array), kita anggap data kosong
         setKelasList([]);
      }

    } catch (err) {
      console.error("Gagal fetch kelas:", err);
      // Jika error, kita pastikan kelasList di-set ke array kosong
      setKelasList([]); 
      setError(err.response?.data?.message || 'Gagal mengambil data kelas Anda. Pastikan Anda sudah terdaftar di kelas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKelasSaya();
  }, []); // [] = jalankan sekali

  if (loading && kelasList.length === 0) return <Loader />;

  return (
    <Box>
      <Title order={2} mb="lg">Kelas Saya</Title>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}

      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
        {/* --- FIX BUG: Pengecekan Aman --- */}
        {Array.isArray(kelasList) && kelasList.length > 0 ? (
          kelasList.map((kelas) => (
            <Paper key={kelas.kelas_id} withBorder p="md" radius="md">
              <Group>
                <ThemeIcon size="xl" variant="light" color="green">
                  <IconBook size={28} />
                </ThemeIcon>
                <Box style={{ flex: 1 }}>
                  <Text size="sm" c="dimmed">Semester {kelas.semester}</Text>
                  <Title order={5}>{kelas.nama_matkul}</Title>
                  <Text size="sm" c="dimmed">{kelas.nama_kelas}</Text>
                </Box>
              </Group>
              <Group justify="space-between" mt="md">
                <Text size="xs" c="dimmed" display="flex" style={{ alignItems: 'center' }}>
                  <IconUser size={14} style={{ marginRight: 4 }} />
                  {kelas.nama_dosen}
                </Text>
                <Button 
                  component={Link} 
                  to={`/dashboard/mahasiswa/kelas/${kelas.kelas_id}`}
                  variant="light" 
                  color="green" 
                  size="xs"
                >
                  Masuk Kelas
                </Button>
              </Group>
            </Paper>
          ))
        ) : (
          !loading && (
            <Text c="dimmed">Anda belum terdaftar di kelas manapun. Hubungi Admin atau Dosen PA Anda.</Text>
          )
        )}
      </SimpleGrid>
    </Box>
  );
}

export default KelasSayaPage;