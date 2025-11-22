import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, LoadingOverlay 
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconUserOff } from '@tabler/icons-react';
import axios from 'axios';

// Import modal
import AddKomtingModal from './AddKomtingModal';

function ManajemenKomtingPage() {
  const [komtingList, setKomtingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Tambah
  const [addModalOpened, { open: openAddModal, close: closeAddModal }] = useDisclosure(false);

  // State untuk Modal Hapus (Cabut Status)
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [komtingToRevoke, setKomtingToRevoke] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // Fungsi fetch data
  const fetchKomting = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.USERS.GET_KOMTING, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setKomtingList(response.data);
    } catch (err) {
      console.error("Gagal fetch komting:", err);
      setError('Gagal mengambil data Komting dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKomting();
  }, []); // [] = jalankan sekali

  // --- Handlers ---
  const handleAdded = () => fetchKomting();

  const showRevokeConfirm = (komting) => {
    setKomtingToRevoke(komting); 
    openDeleteModal(); 
  };

  const handleRevokeStatus = async () => {
    if (!komtingToRevoke) return;
    setLoadingDelete(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.USERS.SET_KOMTING, 
        { 
          user_id: komtingToRevoke.user_id,
          status: false // (false = Cabut status komting)
        },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setLoadingDelete(false);
      closeDeleteModal(); 
      fetchKomting(); // Refresh tabel
      setKomtingToRevoke(null); 
    } catch (err) {
      console.error("Gagal cabut status:", err);
      setError(err.response?.data?.message || 'Gagal menghapus status komting.');
      setLoadingDelete(false);
    }
  };

  if (loading && komtingList.length === 0) return <Loader />;

  return (
    <div>
      {/* Modal Tambah */}
      <AddKomtingModal 
        opened={addModalOpened}
        close={closeAddModal}
        onAdded={handleAdded}
      />

      {/* Modal Konfirmasi Hapus */}
      <Modal 
        opened={deleteModalOpened} 
        onClose={closeDeleteModal} 
        title="Konfirmasi Cabut Status Komting" 
        centered
      >
        <LoadingOverlay visible={loadingDelete} />
        <Text>
          Apakah Anda yakin ingin mencabut status Komting dari: 
          <Text fw={700} component="span" ml={5}>{komtingToRevoke?.nama_lengkap}</Text>?
        </Text>
        <Text c="dimmed" size="sm" mt="sm">
          Mahasiswa ini akan kembali menjadi mahasiswa biasa.
        </Text>
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={closeDeleteModal}>
            Batal
          </Button>
          <Button color="red" onClick={handleRevokeStatus} loading={loadingDelete}>
            Ya, Cabut Status
          </Button>
        </Group>
      </Modal>

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Komting</Title>
        <Button color="green" onClick={openAddModal}>
          Tambah Komting Baru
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
              <Table.Th>NIM</Table.Th>
              <Table.Th>Nama Komting</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Prodi</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {komtingList.length > 0 ? (
              komtingList.map((komting) => (
                <Table.Tr key={komting.user_id}>
                  <Table.Td>{komting.nomor_induk}</Table.Td>
                  <Table.Td>{komting.nama_lengkap}</Table.Td>
                  <Table.Td>{komting.email}</Table.Td>
                  <Table.Td>
                    <Badge color="blue" variant="light">{komting.nama_prodi}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button 
                      variant="light" 
                      color="red" 
                      size="xs"
                      leftSection={<IconUserOff size={14}/>}
                      onClick={() => showRevokeConfirm(komting)}
                    >
                      Cabut Status
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={5} align="center">
                  <Text c="dimmed">Belum ada Komting yang ditugaskan.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default ManajemenKomtingPage;