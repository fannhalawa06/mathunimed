import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, LoadingOverlay // (Kita siapkan untuk Hapus)
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

function ProdiManagementPage() {
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Hapus
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [prodiToDelete, setProdiToDelete] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // Fungsi fetch data
  const fetchProdi = async () => {
    setLoading(true);
    setError(null);
    try {
      // (API ini publik, tidak perlu token, tapi kita kirim aja)
      const token = localStorage.getItem('userToken'); 
      const response = await axios.get(API.PRODI.GET_ALL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setProdiList(response.data);
    } catch (err) {
      console.error("Gagal fetch prodi:", err);
      setError('Gagal mengambil data prodi dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProdi();
  }, []); // [] = jalankan sekali

  // --- Fungsi Hapus ---
  const showDeleteConfirm = (prodi) => {
    setProdiToDelete(prodi); 
    openDeleteModal(); 
  };

  const handleDeleteProdi = async () => {
    if (!prodiToDelete) return;
    setLoadingDelete(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.PRODI.DELETE, 
        { prodi_id: prodiToDelete.prodi_id },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setLoadingDelete(false);
      closeDeleteModal(); 
      fetchProdi(); // Refresh tabel
      setProdiToDelete(null); 
    } catch (err) {
      console.error("Gagal hapus prodi:", err);
      setError(err.response?.data?.message || 'Gagal menghapus prodi.');
      setLoadingDelete(false);
    }
  };

  if (loading && prodiList.length === 0) return <Loader />;

  return (
    <div>
      {/* Modal Konfirmasi Hapus */}
      <Modal 
        opened={deleteModalOpened} 
        onClose={closeDeleteModal} 
        title="Konfirmasi Hapus Prodi" 
        centered
      >
        <LoadingOverlay visible={loadingDelete} />
        <Text>
          Apakah Anda yakin ingin menghapus prodi: 
          <Text fw={700} component="span" ml={5}>{prodiToDelete?.nama_prodi}</Text>?
        </Text>
        <Text c="red" size="sm" mt="sm">
          PERINGATAN: Prodi tidak bisa dihapus jika masih digunakan oleh user atau mata kuliah.
        </Text>
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={closeDeleteModal}>
            Batal
          </Button>
          <Button color="red" onClick={handleDeleteProdi} loading={loadingDelete}>
            Ya, Hapus
          </Button>
        </Group>
      </Modal>

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Program Studi</Title>
        <Button color="green" disabled>
          Tambah Prodi Baru (Segera)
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
              <Table.Th>ID</Table.Th>
              <Table.Th>Nama Program Studi</Table.Th>
              <Table.Th>Nama Jurusan</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {prodiList.length > 0 ? (
              prodiList.map((prodi) => (
                <Table.Tr key={prodi.prodi_id}>
                  <Table.Td>{prodi.prodi_id}</Table.Td>
                  <Table.Td>{prodi.nama_prodi}</Table.Td>
                  <Table.Td>
                    <Badge color="blue">{prodi.nama_jurusan}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button variant="light" size="xs" mr="xs" disabled>
                      Edit
                    </Button>
                    <Button 
                      variant="light" 
                      color="red" 
                      size="xs"
                      onClick={() => showDeleteConfirm(prodi)}
                    >
                      Hapus
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={4} align="center">
                  <Text c="dimmed">Tidak ada data program studi.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default ProdiManagementPage;