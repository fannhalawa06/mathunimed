import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, LoadingOverlay 
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconUsers } from '@tabler/icons-react'; // <-- (1) Import IconUsers
import axios from 'axios';
import { Link } from 'react-router-dom'; // <-- (2) Import Link

// Import modal
import AddKelasModal from './AddKelasModal';

function KelasManagementPage() {
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Tambah
  const [addModalOpened, { open: openAddModal, close: closeAddModal }] = useDisclosure(false);
  
  // Fungsi fetch data
  const fetchKelas = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.KELAS.GET_ALL_ADMIN, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setKelasList(response.data);
    } catch (err) {
      console.error("Gagal fetch kelas:", err);
      setError('Gagal mengambil data kelas dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKelas();
  }, []); 

  const handleAdded = () => {
    fetchKelas(); 
  };
  
  if (loading && kelasList.length === 0) return <Loader />;

  return (
    <div>
      {/* Modal Tambah */}
      <AddKelasModal 
        opened={addModalOpened}
        close={closeAddModal}
        onAdded={handleAdded}
      />

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Kelas</Title>
        <Button color="green" onClick={openAddModal}>
          Buka Kelas Baru
        </Button>
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}

      <Box style={{ position: 'relative' }}>
        <LoadingOverlay visible={loading} overlayProps={{ blur: 1 }} />
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Nama Kelas</Table.Th>
              <Table.Th>Mata Kuliah</Table.Th>
              <Table.Th>Smt</Table.Th>
              <Table.Th>Dosen Pengampu</Table.Th>
              <Table.Th>Prodi</Table.Th>
              <Table.Th>Jadwal</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {kelasList.length > 0 ? (
              kelasList.map((kelas) => (
                <Table.Tr key={kelas.kelas_id}>
                  <Table.Td>{kelas.nama_kelas}</Table.Td>
                  <Table.Td>{kelas.nama_matkul}</Table.Td>
                  <Table.Td>{kelas.semester}</Table.Td>
                  <Table.Td>{kelas.nama_dosen}</Table.Td>
                  <Table.Td>
                    <Badge color="blue" variant="light">{kelas.nama_prodi}</Badge>
                  </Table.Td>
                  <Table.Td>{kelas.jadwal_hari || '-'} {kelas.jadwal_waktu || ''}</Table.Td>
                  <Table.Td>
                    {/* (3) GANTI TOMBOL AKSI */}
                    <Button 
                      component={Link} // <-- Gunakan Link
                      to={`/dashboard/admin/kelas/${kelas.kelas_id}`} // <-- Arahkan ke detail
                      variant="light" 
                      color="blue"
                      size="xs" 
                      leftSection={<IconUsers size={14}/>}
                    >
                      Kelola Peserta
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={7} align="center">
                  <Text c="dimmed">Belum ada kelas yang dibuka.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default KelasManagementPage;