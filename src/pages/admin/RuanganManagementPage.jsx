import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, LoadingOverlay 
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

// Import modal-modal kita
import AddRuanganModal from './AddRuanganModal';
import EditRuanganModal from './EditRuanganModal';

function RuanganManagementPage() {
  const [ruanganList, setRuanganList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Tambah
  const [addModalOpened, { open: openAddModal, close: closeAddModal }] = useDisclosure(false);

  // State untuk Modal Edit
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] = useDisclosure(false);
  const [ruanganToEdit, setRuanganToEdit] = useState(null);

  // State untuk Modal Hapus
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [ruanganToDelete, setRuanganToDelete] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // Fungsi fetch data
  const fetchRuangan = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.RUANGAN.GET_ALL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setRuanganList(response.data);
    } catch (err) {
      console.error("Gagal fetch ruangan:", err);
      setError('Gagal mengambil data ruangan dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRuangan();
  }, []); // [] = jalankan sekali

  // --- Handlers ---
  const handleAdded = () => fetchRuangan();
  const handleUpdated = () => fetchRuangan();

  const showEditModal = (ruangan) => {
    setRuanganToEdit(ruangan);
    openEditModal();
  };

  const showDeleteConfirm = (ruangan) => {
    setRuanganToDelete(ruangan); 
    openDeleteModal(); 
  };

  const handleDelete = async () => {
    if (!ruanganToDelete) return;
    setLoadingDelete(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.RUANGAN.DELETE, 
        { ruangan_id: ruanganToDelete.ruangan_id },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setLoadingDelete(false);
      closeDeleteModal(); 
      fetchRuangan(); // Refresh tabel
      setRuanganToDelete(null); 
    } catch (err) {
      console.error("Gagal hapus ruangan:", err);
      setError(err.response?.data?.message || 'Gagal menghapus ruangan.');
      setLoadingDelete(false);
    }
  };

  if (loading && ruanganList.length === 0) return <Loader />;

  return (
    <div>
      {/* Modal Tambah */}
      <AddRuanganModal 
        opened={addModalOpened}
        close={closeAddModal}
        onAdded={handleAdded}
      />

      {/* Modal Edit */}
      {ruanganToEdit && (
        <EditRuanganModal
          opened={editModalOpened}
          close={() => {
            closeEditModal();
            setRuanganToEdit(null);
          }}
          ruangan={ruanganToEdit}
          onUpdated={handleUpdated}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      <Modal 
        opened={deleteModalOpened} 
        onClose={closeDeleteModal} 
        title="Konfirmasi Hapus Ruangan" 
        centered
      >
        <LoadingOverlay visible={loadingDelete} />
        <Text>
          Apakah Anda yakin ingin menghapus: 
          <Text fw={700} component="span" ml={5}>{ruanganToDelete?.nama_ruangan}</Text>?
        </Text>
        <Text c="red" size="sm" mt="sm">
          PERINGATAN: Ruangan tidak bisa dihapus jika sudah pernah tercatat di data booking.
        </Text>
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={closeDeleteModal}>
            Batal
          </Button>
          <Button color="red" onClick={handleDelete} loading={loadingDelete}>
            Ya, Hapus
          </Button>
        </Group>
      </Modal>

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Ruangan</Title>
        <Button color="green" onClick={openAddModal}>
          Tambah Ruangan Baru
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
              <Table.Th>Nama Ruangan</Table.Th>
              <Table.Th>Lokasi</Table.Th>
              <Table.Th>Kapasitas</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {ruanganList.length > 0 ? (
              ruanganList.map((ruangan) => (
                <Table.Tr key={ruangan.ruangan_id}>
                  <Table.Td>{ruangan.nama_ruangan}</Table.Td>
                  <Table.Td>{ruangan.lokasi || '-'}</Table.Td>
                  <Table.Td>{ruangan.kapasitas} orang</Table.Td>
                  <Table.Td>
                    <Badge color={ruangan.status === 'tersedia' ? 'green' : 'orange'}>
                      {ruangan.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button 
                      variant="light" 
                      size="xs" 
                      mr="xs"
                      onClick={() => showEditModal(ruangan)}
                    >
                      Edit
                    </Button>
                    <Button 
                      variant="light" 
                      color="red" 
                      size="xs"
                      onClick={() => showDeleteConfirm(ruangan)}
                    >
                      Hapus
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={5} align="center">
                  <Text c="dimmed">Belum ada data ruangan.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default RuanganManagementPage;