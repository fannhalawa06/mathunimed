import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Alert, Loader, List, ThemeIcon, Button, Group 
} from '@mantine/core';
import { IconFileDownload, IconFileTypePdf, IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

function MateriTab({ kelasId }) {
  const [materiList, setMateriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMateri = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('userToken');
        const response = await axios.get(`${API.MATERI.GET_BY_KELAS}?kelas_id=${kelasId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setMateriList(response.data);
      } catch (err) {
        console.error("Error fetching materi:", err);
        setError(err.response?.data?.message || 'Gagal memuat materi kelas.');
      } finally {
        setLoading(false);
      }
    };
    fetchMateri();
  }, [kelasId]);

  if (loading) return <Loader />;

  return (
    <Box>
      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
          {error}
        </Alert>
      )}

      {materiList.length === 0 ? (
        <Alert color="blue" variant="light">
          Belum ada materi yang diunggah oleh dosen untuk kelas ini.
        </Alert>
      ) : (
        <List 
          spacing="md" 
          size="sm" 
          center
          icon={
            <ThemeIcon color="green" size={24} radius="xl">
              <IconFileTypePdf size={14} />
            </ThemeIcon>
          }
        >
          {materiList.map((materi) => (
            <List.Item key={materi.materi_id}>
              <Group justify="space-between" style={{ width: '100%' }}>
                <Box style={{ flex: 1 }}>
                    <Text fw={500}>{materi.judul}</Text>
                    <Text size="xs" c="dimmed">
                        {materi.deskripsi}
                    </Text>
                    <Text size="xs" c="gray.6">
                        Tanggal Upload: {new Date(materi.tanggal_upload).toLocaleDateString('id-ID')}
                    </Text>
                </Box>
                <Button 
                  component="a"
                  href={`${ASSETS_URL}/${materi.file_path}`} // Link ke file (cth: http://localhost/.../uploads/materi/file.pdf)
                  target="_blank"
                  variant="light"
                  color="green"
                  size="xs"
                  leftSection={<IconFileDownload size={14} />}
                >
                  Unduh
                </Button>
              </Group>
            </List.Item>
          ))}
        </List>
      )}
    </Box>
  );
}

export default MateriTab;