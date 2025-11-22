import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Alert, Loader, List, ThemeIcon, Button, Group, Title, 
  Modal, ActionIcon, Tooltip
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { 
  IconFileDownload, IconFileTypePdf, IconAlertCircle, 
  IconPlus, IconTrash, IconFileDescription 
} from '@tabler/icons-react';
import axios from 'axios';

import UploadMateriModal from './UploadMateriModal';

function MateriDosenTab({ kelasId }) {
  const [materiList, setMateriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadModalOpened, { open: openUploadModal, close: closeUploadModal }] = useDisclosure(false);
  const [deleteModal, setDeleteModal] = useState({ opened: false, materi: null });
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Fungsi fetch data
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

  useEffect(() => {
    if (kelasId) {
      fetchMateri();
    }
  }, [kelasId]);

  // Handler setelah upload
  const handleUploaded = () => {
    fetchMateri();
    closeUploadModal();
  };

  // --- FUNGSI DELETE MATERI ---
  const handleDelete = async (materiId) => {
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.MATERI.DELETE, { materi_id: materiId }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Refresh list setelah delete
      fetchMateri();
      setDeleteModal({ opened: false, materi: null });
      
    } catch (err) {
      console.error('Delete error:', err);
      setError(`Gagal menghapus materi: ${err.response?.data?.message || 'Terjadi kesalahan server.'}`);
    } finally {
      setDeleteLoading(false);
    }
  };

  // Get file icon berdasarkan extension
  const getFileIcon = (fileName) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return <IconFileTypePdf size={16} color="red" />;
      case 'doc':
      case 'docx':
        return <IconFileDescription size={16} color="blue" />;
      case 'ppt':
      case 'pptx':
        return <IconFileDescription size={16} color="orange" />;
      case 'txt':
        return <IconFileDescription size={16} color="gray" />;
      default:
        return <IconFileDescription size={16} color="gray" />;
    }
  };

  if (loading) return <Loader />;

  return (
    <Box>
      {/* Modal Upload */}
      <UploadMateriModal 
        opened={uploadModalOpened}
        close={closeUploadModal}
        kelasId={kelasId}
        onUploaded={handleUploaded}
      />

      {/* Modal Konfirmasi Delete */}
      <Modal
        opened={deleteModal.opened}
        onClose={() => setDeleteModal({ opened: false, materi: null })}
        title="Konfirmasi Hapus Materi"
        centered
      >
        <Text mb="md">
          Apakah Anda yakin ingin menghapus materi ini?
        </Text>
        {deleteModal.materi && (
          <Text size="sm" c="dimmed" mb="md">
            <strong>Judul:</strong> {deleteModal.materi.judul}<br/>
            <strong>File:</strong> {deleteModal.materi.file_path.split('/').pop()}
          </Text>
        )}
        <Text size="sm" c="red" mb="md">
          Tindakan ini akan menghapus file secara permanen dan tidak dapat dibatalkan!
        </Text>
        <Group justify="flex-end">
          <Button 
            variant="outline" 
            onClick={() => setDeleteModal({ opened: false, materi: null })}
            disabled={deleteLoading}
          >
            Batal
          </Button>
          <Button 
            color="red" 
            loading={deleteLoading}
            onClick={() => handleDelete(deleteModal.materi.materi_id)}
          >
            Ya, Hapus Permanen
          </Button>
        </Group>
      </Modal>
      
      <Group justify="space-between" mb="lg">
        <Title order={4}>Daftar Materi Ajar</Title>
        <Button 
          color="green" 
          onClick={openUploadModal} 
          leftSection={<IconPlus size={16}/>}
        >
          Unggah Materi Baru
        </Button>
      </Group>
      
      {error && (
        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error!" 
          color="red" 
          mb="md"
          withCloseButton
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}
      
      {materiList.length === 0 ? (
        <Alert color="blue" variant="light">
          Belum ada materi yang diunggah. Silakan unggah file pertama Anda.
        </Alert>
      ) : (
        <List spacing="lg" size="sm">
          {materiList.map((materi) => (
            <List.Item 
              key={materi.materi_id}
              icon={
                <ThemeIcon color="blue" size={32} radius="md">
                  {getFileIcon(materi.file_path)}
                </ThemeIcon>
              }
            >
              <Group justify="space-between" style={{ width: '100%' }}>
                <Box style={{ flex: 1 }}>
                  <Text fw={500} size="lg">{materi.judul}</Text>
                  {materi.deskripsi && (
                    <Text size="sm" c="dimmed" mt={4}>
                      {materi.deskripsi}
                    </Text>
                  )}
                  <Text size="xs" c="gray.6" mt={2}>
                    Diupload: {new Date(materi.tanggal_upload).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                </Box>
                <Group gap="xs">
                  <Tooltip label="Download File">
                    <ActionIcon
                      component="a"
                      href={`${ASSETS_URL}/${materi.file_path}`}
                      target="_blank"
                      variant="light"
                      color="blue"
                      size="lg"
                    >
                      <IconFileDownload size={18} />
                    </ActionIcon>
                  </Tooltip>
                  <Tooltip label="Hapus Materi">
                    <ActionIcon
                      variant="light"
                      color="red"
                      size="lg"
                      onClick={() => setDeleteModal({ opened: true, materi })}
                    >
                      <IconTrash size={18} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              </Group>
            </List.Item>
          ))}
        </List>
      )}
    </Box>
  );
}

export default MateriDosenTab;