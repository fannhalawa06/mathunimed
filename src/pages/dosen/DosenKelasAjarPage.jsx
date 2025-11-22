import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  SimpleGrid, Paper, ThemeIcon
} from '@mantine/core';
import { IconAlertCircle, IconCalendar, IconListDetails } from '@tabler/icons-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
    
function DosenKelasAjarPage() {
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
    
  // Fungsi fetch data
  const fetchKelasAjar = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.KELAS.GET_MY_TEACHING, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setKelasList(response.data);
    } catch (err) {
      console.error("Gagal fetch kelas:", err);
      setError(err.response?.data?.message || 'Gagal memuat daftar kelas ajar Anda.');
    } finally {
      setLoading(false);
    }
  };
    
  useEffect(() => {
    fetchKelasAjar();
  }, []);
    
  if (loading && kelasList.length === 0) return <Loader />;
    
  return (
    <Box>
      <Title order={2} mb="lg">Kelas Ajar Saya</Title>
      <Text c="dimmed" mb="md">Anda mengajar {kelasList.length} kelas.</Text>
    
      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}
      
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
        {kelasList.length > 0 ? (
          kelasList.map((kelas) => (
            <Paper key={kelas.kelas_id} withBorder p="md" radius="md">
              <Group>
                <ThemeIcon size="xl" variant="filled" color="grape">
                  <IconCalendar size={28} />
                </ThemeIcon>
                <Box style={{ flex: 1 }}>
                  <Text size="sm" c="dimmed">Semester {kelas.semester} - {kelas.nama_prodi}</Text>
                  <Title order={5}>{kelas.nama_matkul}</Title>
                  <Text size="sm" c="dimmed">{kelas.nama_kelas}</Text>
                </Box>
              </Group>
              <Group justify="space-between" mt="md">
                <Text size="xs" c="dimmed" display="flex" style={{ alignItems: 'center' }}>
                  Jadwal: {kelas.jadwal_hari || '-'} {kelas.jadwal_waktu || ''}
                </Text>
                <Button 
                  component={Link} 
                  to={`/dashboard/dosen/kelas/${kelas.kelas_id}`} // <-- RUTE DINAMIS AKTIF
                  variant="light" 
                  color="grape" 
                  size="xs"
                  leftSection={<IconListDetails size={14} />}
                >
                  Kelola Kelas
                </Button>
              </Group>
            </Paper>
          ))
        ) : (
          !loading && (
            <Text c="dimmed">Anda belum terdaftar sebagai pengampu di kelas manapun.</Text>
          )
        )}
      </SimpleGrid>
    </Box>
  );
}

export default DosenKelasAjarPage;