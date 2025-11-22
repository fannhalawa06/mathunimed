import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  SimpleGrid, Card, Image
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconEdit } from '@tabler/icons-react';
import axios from 'axios';

// Import modal
import EditProdiModal from './EditProdiModal';
// --- Komponen Kartu Prodi ---
function ProdiCard({ prodi, onEditClick }) {
  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Card.Section>
        {/* --- INI PERBAIKANNYA (Menambah https://) --- */}
        <Image
          src={prodi.gambar_prodi_path ? `${ASSETS_URL}/${prodi.gambar_prodi_path}` : 'https://via.placeholder.com/400x200?text=Gambar+Prodi'}
          height={160}
          alt={prodi.nama_prodi}
        />
      </Card.Section>

      <Group justify="space-between" mt="md" mb="xs">
        <Title order={4}>{prodi.nama_prodi}</Title>
        <Badge color="blue" variant="light">
          {prodi.nama_jurusan}
        </Badge>
      </Group>

      <Text size="sm" c="dimmed" lineClamp={3} style={{ minHeight: '60px' }}>
        {prodi.deskripsi || 'Belum ada deskripsi.'}
      </Text>

      <Button 
        variant="light" 
        color="blue"
        fullWidth 
        mt="md" 
        radius="md"
        leftSection={<IconEdit size={14} />}
        onClick={() => onEditClick(prodi)}
      >
        Kelola Profil (Visi, Misi, dll)
      </Button>
    </Card>
  );
}
// --- Selesai Komponen Kartu ---


function ManajemenProfilProdi() {
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Edit
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] = useDisclosure(false);
  const [selectedProdi, setSelectedProdi] = useState(null);

  // Ambil data prodi
  const fetchProdi = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(API.PRODI.GET_ALL);
      setProdiList(response.data);
    } catch (err) {
      setError('Gagal memuat daftar prodi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProdi();
  }, []); 

  // Handler Tombol "Kelola Profil"
  const handleEditClick = (prodi) => {
    setSelectedProdi(prodi);
    openEditModal();
  };

  const handleUpdated = () => {
     fetchProdi(); // Refresh data setelah di-update
  };

  if (loading) return <Loader />;

  return (
    <Box>
      {/* Modal Edit Prodi */}
      {selectedProdi && (
        <EditProdiModal
          opened={editModalOpened}
          close={closeEditModal}
          prodi={selectedProdi}
          onUpdated={handleUpdated}
        />
      )}

      {/* --- Konten Halaman --- */}
      <Title order={2} mb="lg">Manajemen Profil Prodi</Title>
      <Text c="dimmed" mb="md">Klik "Kelola Profil" pada kartu prodi untuk mengedit Visi, Misi, Deskripsi, dan Gambar Header.</Text>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" withCloseButton onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="lg">
        {prodiList.length > 0 ? (
          prodiList.map((prodi) => (
            <ProdiCard 
              key={prodi.prodi_id}
              prodi={prodi}
              onEditClick={handleEditClick}
            />
          ))
        ) : (
          <Text c="dimmed">Data prodi tidak ditemukan.</Text>
        )}
      </SimpleGrid>
    </Box>
  );
}

export default ManajemenProfilProdi;