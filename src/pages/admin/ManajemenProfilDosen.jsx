import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  ScrollArea, Paper, Avatar
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconPencil } from '@tabler/icons-react';
import axios from 'axios';

// Import modal
import EditProfilDosenModal from './EditProfilDosenModal'; // (Akan kita buat setelah ini)

function ManajemenProfilDosen() {
  const [dosenList, setDosenList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Edit
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] = useDisclosure(false);
  const [selectedDosen, setSelectedDosen] = useState(null);

  // Fungsi fetch data
  const fetchDosen = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.USERS.GET_DOSEN_PROFILES, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setDosenList(response.data);
    } catch (err) {
      console.error("Gagal fetch profil dosen:", err);
      setError(err.response?.data?.message || 'Gagal mengambil data dosen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDosen();
  }, []); // [] = jalankan sekali

  // Handler Tombol "Kelola Profil"
  const handleEditClick = (dosen) => {
    setSelectedDosen(dosen);
    openEditModal();
  };

  const handleUpdated = () => {
    fetchDosen(); // Refresh data setelah di-update
  };

  if (loading) return <Loader />;

  return (
    <Box>
      {/* Modal Edit Prodi */}
      {selectedDosen && (
        <EditProfilDosenModal
          opened={editModalOpened}
          close={closeEditModal}
          dosen={selectedDosen}
          onUpdated={handleUpdated}
        />
      )}

      {/* --- Konten Halaman --- */}
      <Title order={2} mb="lg">Manajemen Profil Dosen</Title>
      <Text c="dimmed" mb="md">Kelola data publik dan foto profil untuk semua dosen pengajar.</Text>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" withCloseButton onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper withBorder radius="md" style={{ overflow: 'hidden' }}>
        <ScrollArea>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Foto</Table.Th>
                <Table.Th>Nama Dosen</Table.Th>
                <Table.Th>NIP</Table.Th>
                <Table.Th>Prodi</Table.Th>
                <Table.Th>Jabatan</Table.Th>
                <Table.Th>Link Sinta</Table.Th>
                <Table.Th>Aksi</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {dosenList.length > 0 ? (
                dosenList.map((dosen) => (
                  <Table.Tr key={dosen.user_id}>
                    <Table.Td>
                      <Avatar 
                        src={dosen.foto_path ? `${ASSETS_URL}/${dosen.foto_path}` : null} 
                        radius="xl"
                      >
                        {/* Fallback jika foto null */}
                        {dosen.nama_lengkap.substring(0, 2).toUpperCase()}
                      </Avatar>
                    </Table.Td>
                    <Table.Td>{dosen.nama_lengkap}</Table.Td>
                    <Table.Td>{dosen.nomor_induk}</Table.Td>
                    <Table.Td>{dosen.nama_prodi || '-'}</Table.Td>
                    <Table.Td>{dosen.jabatan || '-'}</Table.Td>
                    <Table.Td>
                      {dosen.link_sinta ? (
                        <Button component="a" href={dosen.link_sinta} target="_blank" variant="light" size="xs">
                          Lihat
                        </Button>
                      ) : '-'}
                    </Table.Td>
                    <Table.Td>
                      <Button 
                        variant="light" 
                        color="blue"
                        size="xs"
                        leftSection={<IconPencil size={14} />}
                        onClick={() => handleEditClick(dosen)}
                      >
                        Kelola Profil
                      </Button>
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={7} align="center">
                    <Text c="dimmed">Data dosen tidak ditemukan.</Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </ScrollArea>
      </Paper>
    </Box>
  );
}

export default ManajemenProfilDosen;