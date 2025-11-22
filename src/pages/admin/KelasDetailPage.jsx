import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom'; // (1) Import useParams
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, LoadingOverlay, Breadcrumbs, Anchor
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconPlus, IconTrash } from '@tabler/icons-react';
import axios from 'axios';

// Import modal kita
import AddPesertaModal from './AddPesertaModal';

function KelasDetailPage() {
  // (2) Ambil 'id' kelas dari URL (cth: /dashboard/admin/kelas/1)
  const { kelasId } = useParams(); 

  const [pesertaList, setPesertaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Tambah
  const [addModalOpened, { open: openAddModal, close: closeAddModal }] = useDisclosure(false);

  // State untuk Modal Hapus
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [pesertaToDelete, setPesertaToDelete] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // Fungsi fetch data
  const fetchPeserta = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      // (3) Panggil API get_mahasiswa_by_kelas.php
      const response = await axios.get(`${API.KELAS.GET_MAHASISWA}?kelas_id=${kelasId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setPesertaList(response.data);
    } catch (err) {
      console.error("Gagal fetch peserta:", err);
      setError('Gagal mengambil data peserta kelas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPeserta();
  }, [kelasId]); // Jalankan tiap kali ID kelas di URL berubah

  // --- Handlers ---
  const handleAdded = () => {
    fetchPeserta(); // Refresh tabel peserta
  };

  const showDeleteConfirm = (peserta) => {
    setPesertaToDelete(peserta); 
    openDeleteModal(); 
  };

  const handleRemovePeserta = async () => {
    if (!pesertaToDelete) return;
    setLoadingDelete(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.KELAS.REMOVE_MAHASISWA,
        { 
          kelas_id: kelasId,
          mahasiswa_id: pesertaToDelete.user_id 
        },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setLoadingDelete(false);
      closeDeleteModal(); 
      fetchPeserta(); // Refresh tabel
      setPesertaToDelete(null); 
    } catch (err) {
      console.error("Gagal hapus peserta:", err);
      setError(err.response?.data?.message || 'Gagal menghapus peserta.');
      setLoadingDelete(false);
    }
  };

  // (4) Kita siapkan array ID peserta yang sudah ada
  const currentPesertaIds = pesertaList.map(p => p.user_id);

  return (
    <div>
      {/* Modal Tambah Peserta */}
      <AddPesertaModal
        opened={addModalOpened}
        close={closeAddModal}
        onAdded={handleAdded}
        kelasId={kelasId}
        currentPesertaIds={currentPesertaIds} // Kirim ID yg sudah ada
      />

      {/* Modal Konfirmasi Hapus Peserta */}
      <Modal 
        opened={deleteModalOpened} 
        onClose={closeDeleteModal} 
        title="Keluarkan Peserta" 
        centered
      >
        <LoadingOverlay visible={loadingDelete} />
        <Text>
          Apakah Anda yakin ingin mengeluarkan: 
          <Text fw={700} component="span" ml={5}>{pesertaToDelete?.nama_lengkap}</Text>
          ({pesertaToDelete?.nomor_induk}) dari kelas ini?
        </Text>
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={closeDeleteModal}>
            Batal
          </Button>
          <Button color="red" onClick={handleRemovePeserta} loading={loadingDelete}>
            Ya, Keluarkan
          </Button>
        </Group>
      </Modal>

      {/* Navigasi Breadcrumbs */}
      <Breadcrumbs mb="md">
        <Anchor component={Link} to="/dashboard/admin/kelas">Manajemen Kelas</Anchor>
        <Text>Detail Kelas (ID: {kelasId})</Text>
      </Breadcrumbs>

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Daftar Peserta Kelas</Title>
        <Button color="green" onClick={openAddModal} leftSection={<IconPlus size={14}/>}>
          Tambah Peserta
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
              <Table.Th>Nama Mahasiswa</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Prodi</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {pesertaList.length > 0 ? (
              pesertaList.map((peserta) => (
                <Table.Tr key={peserta.user_id}>
                  <Table.Td>{peserta.nomor_induk}</Table.Td>
                  <Table.Td>{peserta.nama_lengkap}</Table.Td>
                  <Table.Td>{peserta.email}</Table.Td>
                  <Table.Td>
                    <Badge color="blue" variant="light">{peserta.nama_prodi}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button 
                      variant="light" 
                      color="red" 
                      size="xs"
                      leftSection={<IconTrash size={14}/>}
                      onClick={() => showDeleteConfirm(peserta)}
                    >
                      Keluarkan
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={5} align="center">
                  <Text c="dimmed">Belum ada peserta di kelas ini.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default KelasDetailPage;