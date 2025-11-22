import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  SimpleGrid, Paper, Card, Image, Modal
} from '@mantine/core';
import { Carousel } from '@mantine/carousel'; 
import Autoplay from 'embla-carousel-autoplay'; 
import { IconAlertCircle, IconUsers, IconBuilding, IconX, IconRefresh } from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// Import Modal Form
import BookingFormModal from './BookingFormModal';

// --- Komponen Kartu Ruangan ---
function RuanganCard({ ruangan, onBookingClick, onDetailClick }) {
  const autoplay = useRef(Autoplay({ delay: 2000 }));

  const isTersedia = ruangan.status_ketersediaan === 'Tersedia';
  const isPerbaikan = ruangan.status_ketersediaan === 'Perbaikan';

  let badgeColor = isTersedia ? 'green' : 'red';
  if (isPerbaikan) badgeColor = 'orange';

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      {/* CAROUSEL FOTO */}
      <Card.Section>
        {ruangan.fotos && ruangan.fotos.length > 0 ? (
          <Carousel
            withIndicators
            loop
            plugins={[autoplay.current]}
            onMouseEnter={() => autoplay.current.stop()}
            onMouseLeave={() => autoplay.current.play()}
          >
            {ruangan.fotos.map(foto => (
              <Carousel.Slide key={foto.foto_id}>
                <Image
                  src={`${ASSETS_URL}/${foto.file_path}`}
                  height={180}
                  alt={ruangan.nama_ruangan}
                />
              </Carousel.Slide>
            ))}
          </Carousel>
        ) : (
          <Box h={180} bg="gray.2" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            <IconBuilding size={40} color="gray" />
            <Text c="dimmed" size="sm">Belum ada foto</Text>
          </Box>
        )}
      </Card.Section>

      <Group justify="space-between" mt="md" mb="xs">
        <Title order={4}>{ruangan.nama_ruangan}</Title>
        <Badge color={badgeColor} variant="light">
          {ruangan.status_ketersediaan}
        </Badge>
      </Group>

      <Text size="sm" c="dimmed">{ruangan.lokasi}</Text>
      <Text size="sm" c="dimmed" mt={4}><IconUsers size={14} /> Kapasitas: {ruangan.kapasitas} orang</Text>

      {/* TOMBOL DETAIL PINTAR */}
      <Button 
        variant="light" 
        color={isTersedia ? 'green' : 'blue'}
        fullWidth 
        mt="md" 
        radius="md"
        onClick={() => isTersedia ? onBookingClick(ruangan) : onDetailClick(ruangan)}
        disabled={isPerbaikan} 
      >
        {isTersedia ? 'Booking Sekarang' : (isPerbaikan ? 'Dalam Perbaikan' : 'Lihat Detail')}
      </Button>
    </Card>
  );
}
// --- Selesai Komponen Kartu ---


function BookingPage() {
  const [ruanganList, setRuanganList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const [formModalOpened, { open: openFormModal, close: closeFormModal }] = useDisclosure(false);
  const [detailModalOpened, { open: openDetailModal, close: closeDetailModal }] = useDisclosure(false);
  const [selectedRuangan, setSelectedRuangan] = useState(null);

  // Ambil data ruangan
  const fetchRuangan = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.RUANGAN.GET_AVAILABILITY, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data && Array.isArray(response.data)) {
        setRuanganList(response.data);
      } else {
        setRuanganList([]);
      }

    } catch (err) {
      let errorMessage = 'Gagal memuat daftar ruangan.';
      if (err.response) {
        errorMessage = `Error ${err.response.status}: ${err.response.data?.message || 'Server error'}`;
      } else if (err.request) {
        errorMessage = 'Tidak ada response dari server. Periksa koneksi internet.';
      } else {
        errorMessage = `Error: ${err.message}`;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRuangan();
  }, [fetchRuangan]);

  const handleBookingClick = useCallback((ruangan) => {
    setSelectedRuangan(ruangan);
    openFormModal();
  }, [openFormModal]);

  const handleDetailClick = useCallback((ruangan) => {
    setSelectedRuangan(ruangan);
    openDetailModal();
  }, [openDetailModal]);

  const handleBookingSuccess = useCallback(() => {
     navigate('/dashboard/booking/history');
  }, [navigate]);

  if (loading) {
    return <Box><Group justify="center" my="xl"><Loader /><Text>Memuat data ruangan...</Text></Group></Box>;
  }

  return (
    <Box>
      {/* Modal Form Booking */}
      {selectedRuangan && (
        <BookingFormModal
          opened={formModalOpened}
          close={closeFormModal}
          ruangan={selectedRuangan}
          onBookingSuccess={handleBookingSuccess}
        />
      )}

      {/* --- INI MODAL DETAIL YANG DIPERBAIKI --- */}
      {selectedRuangan && (
        <Modal
          opened={detailModalOpened}
          onClose={closeDetailModal}
          title={`Detail Ruangan: ${selectedRuangan.nama_ruangan}`}
          centered
        >
          <Alert
            variant="filled"
            color="red"
            title="Ruangan Sedang Digunakan"
            icon={<IconX />}
          >
            <Text fw={700}>Informasi Peminjaman Saat Ini:</Text>
            <Text mt={5}>Nama Peminjam: {selectedRuangan.peminjam_nama || 'Tidak tersedia'}</Text>
            <Text>Keperluan: {selectedRuangan.keperluan || 'Tidak tersedia'}</Text>
            <Text>Jam Masuk: {selectedRuangan.waktu_mulai || 'Tidak tersedia'}</Text>
            <Text>Jam Selesai: {selectedRuangan.waktu_selesai || 'Tidak tersedia'}</Text>
            <Text mt={10}>Silakan pilih jadwal atau ruangan lain.</Text>
          </Alert>
        </Modal>
      )}

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Katalog Booking Ruangan</Title>
         <Button 
            variant="light"
            onClick={fetchRuangan} 
            leftSection={<IconRefresh size={16} />}
            disabled={loading}
          >
            Refresh Status
          </Button>
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" withCloseButton onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
        {ruanganList.length > 0 ? (
          ruanganList.map((ruangan) => (
            <RuanganCard 
              key={ruangan.ruangan_id}
              ruangan={ruangan}
              onBookingClick={handleBookingClick}
              onDetailClick={handleDetailClick}
            />
          ))
        ) : (
           <Alert color="yellow" title="Tidak ada ruangan">
             <Text>Tidak ada ruangan yang terdaftar di sistem. Hubungi Admin.</Text>
           </Alert>
        )}
      </SimpleGrid>
    </Box>
  );
}

export default BookingPage;