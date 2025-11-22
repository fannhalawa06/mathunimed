import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, LoadingOverlay, Image
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

// Import modal-modal kita
import AddPengumumanModal from './AddPengumumanModal';
import EditPengumumanModal from './EditPengumumanModal';

function PengumumanManagementPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Tambah
  const [addModalOpened, { open: openAddModal, close: closeAddModal }] = useDisclosure(false);

  // State untuk Modal Edit
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] = useDisclosure(false);
  const [postToEdit, setPostToEdit] = useState(null);

  // State untuk Modal Hapus
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // --- (1) INI FUNGSI YANG DIPERBAIKI ---
  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      // (A) KITA WAJIB AMBIL TOKEN
      const token = localStorage.getItem('userToken');

      // (B) KITA KIRIM TOKEN DI HEADER
      const response = await axios.get(API.PENGUMUMAN.GET_ALL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setPosts(response.data);
    } catch (err) {
      console.error("Gagal fetch post:", err);
      setError(err.response?.data?.message || 'Gagal mengambil data postingan dari server.');
    } finally {
      setLoading(false);
    }
  };
  // --- SELESAI PERBAIKAN ---

  useEffect(() => {
    fetchPosts();
  }, []); // [] = jalankan sekali

  // --- Handlers ---
  const handleAdded = () => fetchPosts();
  const handleUpdated = () => fetchPosts();

  const showEditModal = (post) => {
    setPostToEdit(post);
    openEditModal();
  };

  const showDeleteConfirm = (post) => {
    setPostToDelete(post); 
    openDeleteModal(); 
  };

  const handleDelete = async () => {
    if (!postToDelete) return;
    setLoadingDelete(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.PENGUMUMAN.DELETE, 
        { pengumuman_id: postToDelete.pengumuman_id },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setLoadingDelete(false);
      closeDeleteModal(); 
      fetchPosts(); // Refresh tabel
      setPostToDelete(null); 
    } catch (err) {
      console.error("Gagal hapus post:", err);
      setError(err.response?.data?.message || 'Gagal menghapus postingan.');
      setLoadingDelete(false);
    }
  };

  if (loading && posts.length === 0) return <Loader />;

  return (
    <div>
      {/* Modal Tambah */}
      <AddPengumumanModal 
        opened={addModalOpened}
        close={closeAddModal}
        onAdded={handleAdded}
      />

      {/* Modal Edit */}
      {postToEdit && (
        <EditPengumumanModal
          opened={editModalOpened}
          close={() => {
            closeEditModal();
            setPostToEdit(null);
          }}
          pengumuman={postToEdit}
          onUpdated={handleUpdated}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      <Modal 
        opened={deleteModalOpened} 
        onClose={closeDeleteModal} 
        title="Konfirmasi Hapus Postingan" 
        centered
      >
        <LoadingOverlay visible={loadingDelete} />
        <Text>
          Apakah Anda yakin ingin menghapus: 
          <Text fw={700} component="span" ml={5}>{postToDelete?.judul}</Text>?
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
        <Title order={2}>Manajemen Pengumuman</Title>
        <Button color="green" onClick={openAddModal}>
          Buat Postingan Baru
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
              <Table.Th>Gambar</Table.Th>
              <Table.Th>Judul</Table.Th>
              <Table.Th>Tipe</Table.Th>
              <Table.Th>Target Role</Table.Th>
              <Table.Th>Target Prodi</Table.Th>
              <Table.Th>Author</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {posts.length > 0 ? (
              posts.map((post) => (
                <Table.Tr key={post.pengumuman_id}>
                  <Table.Td>
                    {post.gambar_path ? (
                      <Image
                        src={`${ASSETS_URL}/${post.gambar_path}`}
                        height={50}
                        w={80}
                        radius="sm"
                        alt={post.judul}
                      />
                    ) : (
                      <Text c="dimmed" size="xs">Tanpa Gambar</Text>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Text fw={500} lineClamp={1}>{post.judul}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge 
                      color={
                        post.tipe === 'berita' ? 'blue' :
                        post.tipe === 'kegiatan' ? 'grape' : 'gray'
                      }
                    >
                      {post.tipe}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Badge 
                      color={post.target_role === 'dosen' ? 'grape' : 'blue'} 
                      variant="light"
                    >
                      {post.target_role}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{post.target_prodi || 'Semua'}</Table.Td>
                  <Table.Td>{post.author_nama}</Table.Td>
                  <Table.Td>
                    <Button 
                      variant="light" 
                      size="xs" 
                      mr="xs"
                      onClick={() => showEditModal(post)}
                    >
                      Edit
                    </Button>
                    <Button 
                      variant="light" 
                      color="red" 
                      size="xs"
                      onClick={() => showDeleteConfirm(post)}
                    >
                      Hapus
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={7} align="center"> 
                  <Text c="dimmed">Belum ada postingan.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default PengumumanManagementPage;