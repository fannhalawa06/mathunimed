import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, LoadingOverlay, ActionIcon, Tooltip
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconTrash, IconRefresh } from '@tabler/icons-react';
import axios from 'axios';

// Import modal
import BookingVerifikasiModal from './BookingVerifikasiModal';

function BookingManagementPage() {
  const [bookingList, setBookingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // State untuk Modal
  const [verifModalOpened, { open: openVerifModal, close: closeVerifModal }] = useDisclosure(false);
  const [deleteModal, setDeleteModal] = useState({ opened: false, booking: null });
  const [deleteAllModal, setDeleteAllModal] = useState(false);
  const [bookingToVerif, setBookingToVerif] = useState(null);

  // Fungsi fetch data
  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.BOOKING.GET_ALL_ADMIN, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setBookingList(response.data);
    } catch (err) {
      console.error("Gagal fetch booking:", err);
      setError('Gagal mengambil data booking dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Cek apakah booking bisa dihapus 
  // ✅ Bisa hapus: ditolak, dibatalkan, ATAU yang sudah lewat (termasuk disetujui)
  const canDelete = (booking) => {
    const currentTime = new Date();
    const bookingEndTime = new Date(`${booking.tanggal_booking}T${booking.waktu_selesai}`);
    const isPastEvent = bookingEndTime < currentTime;
    
    return booking.status_booking === 'ditolak' || 
           booking.status_booking === 'dibatalkan' || 
           isPastEvent;
  };

  // Cek apakah ada history yang bisa dihapus
  const hasDeletableHistory = bookingList.some(canDelete);

  // --- Handlers ---
  const handleUpdated = () => fetchBookings();

  const showVerifModal = (booking) => {
    setBookingToVerif(booking);
    openVerifModal();
  };

  // Hapus single booking
  const handleDelete = async (bookingId) => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      await axios.delete(API.BOOKING.DELETE, {
        headers: { 'Authorization': `Bearer ${token}` },
        data: { booking_id: bookingId }
      });
      
      setBookingList(bookingList.filter(booking => booking.booking_id !== bookingId));
      setDeleteModal({ opened: false, booking: null });
    } catch (err) {
      setError('Gagal menghapus booking: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  // Hapus semua history (hanya yang sudah selesai)
  const handleDeleteAll = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      await axios.delete(API.BOOKING.DELETE_ALL_ADMIN, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Refresh data setelah hapus semua
      fetchBookings();
      setDeleteAllModal(false);
    } catch (err) {
      setError('Gagal menghapus history: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && bookingList.length === 0) return <Loader />;

  return (
    <div>
      {/* Modal Verifikasi */}
      {bookingToVerif && (
        <BookingVerifikasiModal
          opened={verifModalOpened}
          close={() => {
            closeVerifModal();
            setBookingToVerif(null);
          }}
          booking={bookingToVerif}
          onUpdated={handleUpdated}
        />
      )}

      {/* Modal Hapus Single Booking */}
      <Modal
        opened={deleteModal.opened}
        onClose={() => setDeleteModal({ opened: false, booking: null })}
        title="Hapus Booking"
        centered
      >
        <Text mb="md">
          Apakah Anda yakin ingin menghapus booking ini? 
          Tindakan ini tidak dapat dibatalkan.
        </Text>
        {deleteModal.booking && (
          <Text size="sm" c="dimmed" mb="md">
            Pemohon: {deleteModal.booking.nama_komting}<br/>
            Ruangan: {deleteModal.booking.nama_ruangan}<br/>
            Tanggal: {new Date(deleteModal.booking.tanggal_booking).toLocaleDateString('id-ID')}<br/>
            Waktu: {deleteModal.booking.waktu_mulai} - {deleteModal.booking.waktu_selesai}<br/>
            Status: {deleteModal.booking.status_booking}
          </Text>
        )}
        <Group justify="flex-end">
          <Button 
            variant="outline" 
            onClick={() => setDeleteModal({ opened: false, booking: null })}
          >
            Batal
          </Button>
          <Button 
            color="red" 
            loading={actionLoading}
            onClick={() => handleDelete(deleteModal.booking.booking_id)}
          >
            Hapus
          </Button>
        </Group>
      </Modal>

      {/* Modal Hapus Semua History */}
      <Modal
        opened={deleteAllModal}
        onClose={() => setDeleteAllModal(false)}
        title="Hapus Semua History Booking"
        centered
      >
        <Text mb="md">
          Apakah Anda yakin ingin menghapus semua history booking yang sudah selesai?
        </Text>
        <Text size="sm" c="dimmed" mb="md">
          Yang akan dihapus:
          <br/>• Booking yang sudah ditolak
          <br/>• Booking yang sudah dibatalkan  
          <br/>• Booking yang sudah lewat waktunya (termasuk yang disetujui)
          <br/>
          <br/>
          <Text component="span" c="red">
            Booking dengan status pending dan disetujui yang belum lewat TIDAK akan dihapus.
          </Text>
        </Text>
        <Group justify="flex-end">
          <Button 
            variant="outline" 
            onClick={() => setDeleteAllModal(false)}
          >
            Batal
          </Button>
          <Button 
            color="red" 
            loading={actionLoading}
            onClick={handleDeleteAll}
          >
            Hapus Semua History
          </Button>
        </Group>
      </Modal>

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Booking Ruangan</Title>
        
        <Group>
          {hasDeletableHistory && (
            <Button 
              leftSection={<IconTrash size={16} />}
              variant="outline" 
              color="red"
              onClick={() => setDeleteAllModal(true)}
              loading={actionLoading}
            >
              Hapus History
            </Button>
          )}
          
          <Button 
            leftSection={<IconRefresh size={16} />}
            variant="light" 
            onClick={fetchBookings}
            loading={loading}
          >
            Refresh
          </Button>
        </Group>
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
              <Table.Th>Status</Table.Th>
              <Table.Th>Pemohon (Komting)</Table.Th>
              <Table.Th>Ruangan</Table.Th>
              <Table.Th>Tanggal & Waktu</Table.Th>
              <Table.Th>Keperluan</Table.Th>
              <Table.Th>Tgl Request</Table.Th>
              <Table.Th>Admin Verifikasi</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {bookingList.length > 0 ? (
              bookingList.map((booking) => (
                <Table.Tr key={booking.booking_id}>
                  <Table.Td>
                    <Badge 
                      color={
                        booking.status_booking === 'disetujui' ? 'green' :
                        booking.status_booking === 'ditolak' ? 'red' :
                        booking.status_booking === 'dibatalkan' ? 'gray' : 'yellow'
                      }
                    >
                      {booking.status_booking}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{booking.nama_komting}</Table.Td>
                  <Table.Td>{booking.nama_ruangan}</Table.Td>
                  <Table.Td>
                    {new Date(booking.tanggal_booking).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    <br/>
                    <Text size="xs" c="dimmed">
                      {booking.waktu_mulai} - {booking.waktu_selesai}
                    </Text>
                  </Table.Td>
                  <Table.Td>{booking.keperluan}</Table.Td>
                  <Table.Td>
                    {new Date(booking.tanggal_request).toLocaleDateString('id-ID', {
                      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </Table.Td>
                  <Table.Td>
                    {booking.nama_admin_verif || '-'}
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      {/* Tombol verifikasi HANYA muncul jika status 'pending' */}
                      {booking.status_booking === 'pending' ? (
                        <Button 
                          variant="filled" 
                          color="blue"
                          size="xs"
                          onClick={() => showVerifModal(booking)}
                        >
                          Verifikasi
                        </Button>
                      ) : (
                        <Text size="xs" c="dimmed">Selesai</Text>
                      )}
                      
                      {/* Tombol hapus untuk history */}
                      {canDelete(booking) && (
                        <Tooltip label="Hapus History">
                          <ActionIcon 
                            color="red" 
                            variant="light"
                            size="sm"
                            onClick={() => setDeleteModal({ opened: true, booking })}
                          >
                            <IconTrash size={14} />
                          </ActionIcon>
                        </Tooltip>
                      )}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={8} align="center">
                  <Text c="dimmed">Belum ada data booking.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default BookingManagementPage;