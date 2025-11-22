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
import AddMataKuliahModal from './AddMataKuliahModal';
import EditMataKuliahModal from './EditMataKuliahModal';

function MataKuliahManagementPage() {
  const [matkulList, setMatkulList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Tambah
  const [addModalOpened, { open: openAddModal, close: closeAddModal }] = useDisclosure(false);

  // State untuk Modal Edit
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] = useDisclosure(false);
  const [matkulToEdit, setMatkulToEdit] = useState(null);

  // State untuk Modal Hapus
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [matkulToDelete, setMatkulToDelete] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // Fungsi fetch data
  const fetchMataKuliah = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.MATKUL.GET_ALL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMatkulList(response.data);
    } catch (err) {
      console.error("Gagal fetch mata kuliah:", err);
      setError('Gagal mengambil data mata kuliah dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMataKuliah();
  }, []); // [] = jalankan sekali

  // --- Handlers ---
  const handleAdded = () => fetchMataKuliah();
  const handleUpdated = () => fetchMataKuliah();

  const showEditModal = (matkul) => {
    setMatkulToEdit(matkul);
    openEditModal();
  };

  const showDeleteConfirm = (matkul) => {
    setMatkulToDelete(matkul); 
    openDeleteModal(); 
  };

  const handleDelete = async () => {
    if (!matkulToDelete) return;
    setLoadingDelete(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.MATKUL.DELETE, 
        { matkul_id: matkulToDelete.matkul_id },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setLoadingDelete(false);
      closeDeleteModal(); 
      fetchMataKuliah(); // Refresh tabel
      setMatkulToDelete(null); 
    } catch (err) {
      console.error("Gagal hapus matkul:", err);
      setError(err.response?.data?.message || 'Gagal menghapus mata kuliah.');
      setLoadingDelete(false);
    }
  };

  if (loading && matkulList.length === 0) return <Loader />;

  return (
    <div>
      {/* Modal Tambah */}
      <AddMataKuliahModal 
        opened={addModalOpened}
        close={closeAddModal}
        onAdded={handleAdded}
      />

      {/* Modal Edit */}
      {matkulToEdit && (
        <EditMataKuliahModal
          opened={editModalOpened}
          close={() => {
            closeEditModal();
            setMatkulToEdit(null);
          }}
          matakuliah={matkulToEdit}
          onUpdated={handleUpdated}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      <Modal 
        opened={deleteModalOpened} 
        onClose={closeDeleteModal} 
        title="Konfirmasi Hapus Mata Kuliah" 
        centered
      >
        <LoadingOverlay visible={loadingDelete} />
        <Text>
          Apakah Anda yakin ingin menghapus: 
          <Text fw={700} component="span" ml={5}>{matkulToDelete?.nama_matkul}</Text>?
        </Text>
        <Text c="red" size="sm" mt="sm">
          PERINGATAN: Mata kuliah tidak bisa dihapus jika sudah terdaftar di sebuah kelas.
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
        <Title order={2}>Manajemen Mata Kuliah</Title>
        <Button color="green" onClick={openAddModal}>
          Tambah Mata Kuliah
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
              <Table.Th>Kode MK</Table.Th>
              <Table.Th>Nama Mata Kuliah</Table.Th>
              <Table.Th>Prodi</Table.Th>
              <Table.Th>Semester</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {matkulList.length > 0 ? (
              matkulList.map((matkul) => (
                <Table.Tr key={matkul.matkul_id}>
                  <Table.Td>{matkul.kode_matkul}</Table.Td>
                  <Table.Td>{matkul.nama_matkul}</Table.Td>
                  <Table.Td>
                    <Badge color="blue" variant="light">{matkul.nama_prodi}</Badge>
                  </Table.Td>
                  <Table.Td>{matkul.semester}</Table.Td>
                  <Table.Td>
                    <Button 
                      variant="light" 
                      size="xs" 
                      mr="xs"
                      onClick={() => showEditModal(matkul)}
                    >
                      Edit
                    </Button>
                    <Button 
                      variant="light" 
                      color="red" 
                      size="xs"
                      onClick={() => showDeleteConfirm(matkul)}
                    >
                      Hapus
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={5} align="center">
                  <Text c="dimmed">Belum ada data mata kuliah.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default MataKuliahManagementPage;