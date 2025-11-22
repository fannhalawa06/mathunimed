import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Alert, Loader, Button, Group, Title, 
  Table, Badge 
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconPlus, IconListDetails } from '@tabler/icons-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

// Import modal
import CreateTugasModal from './CreateTugasModal'; 

function TugasDosenTab({ kelasId }) {
  const [tugasList, setTugasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [createModalOpened, { open: openCreateModal, close: closeCreateModal }] = useDisclosure(false);

  const fetchTugas = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.TUGAS.GET_BY_KELAS}?kelas_id=${kelasId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setTugasList(response.data);
    } catch (err) {
      console.error("Error fetching tugas:", err);
      setError(err.response?.data?.message || 'Gagal memuat daftar tugas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTugas();
  }, [kelasId]);

  const handleTugasCreated = () => fetchTugas();

  // Fungsi helper
  const getDeadlineStatus = (deadline) => {
    const now = new Date();
    const dl = new Date(deadline);
    if (now > dl) return { color: 'red', text: 'Telah Berakhir' };
    return { color: 'green', text: 'Aktif' };
  };

  // Handler delete (sementara)
  const handleDelete = (materiId) => {
    alert(`Fungsi Hapus materi ${materiId} akan dibuat nanti.`);
  };

  return (
    <Box>
      {/* Modal Buat Tugas */}
      <CreateTugasModal 
        opened={createModalOpened}
        close={closeCreateModal}
        kelasId={kelasId}
        onCreated={handleTugasCreated}
      />

      <Group justify="space-between" mb="lg">
        <Title order={4}>Daftar Tugas dan Penilaian</Title>
        <Button color="grape" onClick={openCreateModal} leftSection={<IconPlus size={16}/>}>
          Buat Tugas Baru
        </Button>
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
          {error}
        </Alert>
      )}

      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Judul Tugas</Table.Th>
            <Table.Th>Batas Akhir</Table.Th>
            <Table.Th>Status</Table.Th>
            <Table.Th>Lampiran</Table.Th>
            <Table.Th>Aksi</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {tugasList.length > 0 ? (
            tugasList.map((tugas) => {
              const status = getDeadlineStatus(tugas.tanggal_deadline);
              return (
                <Table.Tr key={tugas.tugas_id}>
                  <Table.Td>
                    <Text fw={500}>{tugas.judul}</Text>
                  </Table.Td>
                  <Table.Td>
                    {new Date(tugas.tanggal_deadline).toLocaleString('id-ID')}
                  </Table.Td>
                  <Table.Td>
                    <Badge color={status.color}>{status.text}</Badge>
                  </Table.Td>
                  <Table.Td>
                    {tugas.file_lampiran ? (
                      <Button size="xs" variant="light" component="a" href={`${ASSETS_URL}/${tugas.file_lampiran}`} target="_blank">Unduh</Button>
                    ) : (
                      <Text size="sm" c="dimmed">-</Text>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                        <Button 
                          component={Link}
                          // --- INI PERBAIKANNYA (SESUAI FORMAT RUTE DI App.jsx) ---
                          to={`/dashboard/dosen/kelas/${kelasId}/tugas/${tugas.tugas_id}/submissions`}
                          variant="filled" 
                          color="grape"
                          size="xs"
                          leftSection={<IconListDetails size={14}/>}
                        >
                          Lihat Submisi
                        </Button>
                        {/* <Button variant="light" color="red" size="xs" leftSection={<IconTrash size={14}/>} onClick={() => handleDelete(tugas.tugas_id)}>Hapus</Button> */}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              );
            })
          ) : (
            <Table.Tr>
              <Table.Td colSpan={5} align="center">
                <Text c="dimmed">Belum ada tugas yang dibuat.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Box>
  );
}

export default TugasDosenTab;