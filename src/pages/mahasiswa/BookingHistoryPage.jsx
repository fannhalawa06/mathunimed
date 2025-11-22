import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, ActionIcon, Tooltip
} from '@mantine/core';
import { IconAlertCircle, IconTrash, IconX, IconRefresh, IconInfoCircle } from '@tabler/icons-react';
import axios from 'axios';

// Fungsi helper untuk format tanggal
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
};

function BookingHistoryPage() {
  const [bookingList, setBookingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ opened: false, booking: null });
  const [cancelModal, setCancelModal] = useState({ opened: false, booking: null });

  // Fungsi fetch data
  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.BOOKING.GET_MY_HISTORY, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setBookingList(response.data);
    } catch (err) {
      console.error("Gagal fetch riwayat:", err);
      setError('Gagal mengambil data riwayat booking.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Fungsi hapus booking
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

  // Fungsi batalkan booking
  const handleCancel = async (bookingId) => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.BOOKING.CANCEL, 
        { booking_id: bookingId },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      // Update status booking menjadi dibatalkan
      setBookingList(bookingList.map(booking => 
        booking.booking_id === bookingId 
          ? { ...booking, status_booking: 'dibatalkan' }
          : booking
      ));
      setCancelModal({ opened: false, booking: null });
    } catch (err) {
      setError('Gagal membatalkan booking: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  // Cek apakah booking bisa dihapus (hanya yang sudah selesai atau ditolak)
  const canDelete = (booking) => {
    const isPastEvent = new Date(booking.tanggal_booking + ' ' + booking.waktu_selesai) < new Date();
    return booking.status_booking === 'ditolak' || isPastEvent || booking.status_booking === 'dibatalkan';
  };

  // PERBAIKAN: Cek apakah booking bisa dibatalkan
  const canCancel = (booking) => {
    // Hanya booking dengan status pending atau disetujui yang belum lewat
    const isFutureEvent = new Date(booking.tanggal_booking + ' ' + booking.waktu_mulai) > new Date();
    const validStatus = booking.status_booking === 'pending' || booking.status_booking === 'disetujui';
    
    if (!validStatus || !isFutureEvent) {
      return false;
    }

    // PERBAIKAN: Cek apakah ada booking aktif lainnya untuk ruangan yang sama
    const activeBookingsForSameRoom = bookingList.filter(b => 
      b.ruangan_id === booking.ruangan_id && 
      b.booking_id !== booking.booking_id && // Exclude current booking
      (b.status_booking === 'pending' || b.status_booking === 'disetujui') &&
      new Date(b.tanggal_booking + ' ' + b.waktu_mulai) > new Date() // Masih future
    );

    // Jika ada booking aktif lainnya, hanya yang paling awal yang bisa dibatalkan
    if (activeBookingsForSameRoom.length > 0) {
      // Urutkan booking berdasarkan tanggal dan waktu
      const sortedBookings = [...activeBookingsForSameRoom, booking].sort((a, b) => {
        const dateA = new Date(a.tanggal_booking + ' ' + a.waktu_mulai);
        const dateB = new Date(b.tanggal_booking + ' ' + b.waktu_mulai);
        return dateA - dateB;
      });

      // Hanya booking paling awal yang bisa dibatalkan
      const isEarliestBooking = sortedBookings[0].booking_id === booking.booking_id;
      return isEarliestBooking;
    }

    // Jika tidak ada booking aktif lainnya, semua bisa dibatalkan
    return true;
  };

  // Fungsi untuk mendapatkan alasan mengapa booking tidak bisa dibatalkan
  const getCancelDisabledReason = (booking) => {
    const isFutureEvent = new Date(booking.tanggal_booking + ' ' + booking.waktu_mulai) > new Date();
    const validStatus = booking.status_booking === 'pending' || booking.status_booking === 'disetujui';
    
    if (!validStatus) {
      return 'Hanya booking dengan status pending atau disetujui yang bisa dibatalkan';
    }
    
    if (!isFutureEvent) {
      return 'Tidak bisa membatalkan booking yang sudah lewat';
    }

    // Cek apakah ada booking lebih awal untuk ruangan yang sama
    const activeBookingsForSameRoom = bookingList.filter(b => 
      b.ruangan_id === booking.ruangan_id && 
      b.booking_id !== booking.booking_id &&
      (b.status_booking === 'pending' || b.status_booking === 'disetujui') &&
      new Date(b.tanggal_booking + ' ' + b.waktu_mulai) > new Date()
    );

    if (activeBookingsForSameRoom.length > 0) {
      const sortedBookings = [...activeBookingsForSameRoom, booking].sort((a, b) => {
        const dateA = new Date(a.tanggal_booking + ' ' + a.waktu_mulai);
        const dateB = new Date(b.tanggal_booking + ' ' + b.waktu_mulai);
        return dateA - dateB;
      });

      if (sortedBookings[0].booking_id !== booking.booking_id) {
        const earliestBooking = sortedBookings[0];
        return `Batalkan booking ${formatDate(earliestBooking.tanggal_booking + ' ' + earliestBooking.waktu_mulai)} terlebih dahulu`;
      }
    }

    return null;
  };

  if (loading) return <Loader />;

  return (
    <Box pos="relative">
      <Title order={2} mb="lg">Riwayat Booking Saya</Title>

      <Group mb="md">
        <Button 
          leftSection={<IconRefresh size={16} />} 
          variant="light" 
          onClick={fetchHistory}
          loading={loading}
        >
          Refresh
        </Button>
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}

      {/* Info tentang pembatalan booking */}
      <Alert color="blue" variant="light" icon={<IconInfoCircle size={16} />} mb="md">
        <Text size="sm">
          <strong>Info Pembatalan Booking:</strong><br/>
          • Hanya booking paling awal untuk setiap ruangan yang bisa dibatalkan<br/>
          • Batalkan booking sebelumnya terlebih dahulu untuk membatalkan booking berikutnya
        </Text>
      </Alert>

      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Status</Table.Th>
            <Table.Th>Ruangan</Table.Th>
            <Table.Th>Tanggal & Waktu</Table.Th>
            <Table.Th>Keperluan</Table.Th>
            <Table.Th>Catatan Admin</Table.Th>
            <Table.Th>Aksi</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {bookingList.length > 0 ? (
            bookingList.map((booking) => {
              const cancelDisabledReason = getCancelDisabledReason(booking);
              const showCancelButton = canCancel(booking);
              
              return (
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
                  <Table.Td>{booking.nama_ruangan}</Table.Td>
                  <Table.Td>
                    {new Date(booking.tanggal_booking).toLocaleDateString('id-ID', { 
                      day: '2-digit', 
                      month: 'short', 
                      year: 'numeric' 
                    })}
                    <br/>
                    <Text size="xs" c="dimmed">
                      {booking.waktu_mulai} - {booking.waktu_selesai}
                    </Text>
                  </Table.Td>
                  <Table.Td>{booking.keperluan}</Table.Td>
                  <Table.Td>{booking.catatan_admin || '-'}</Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      {showCancelButton ? (
                        <Tooltip label="Batalkan Booking">
                          <ActionIcon 
                            color="orange" 
                            variant="light"
                            onClick={() => setCancelModal({ opened: true, booking })}
                          >
                            <IconX size={16} />
                          </ActionIcon>
                        </Tooltip>
                      ) : cancelDisabledReason && (booking.status_booking === 'pending' || booking.status_booking === 'disetujui') ? (
                        <Tooltip label={cancelDisabledReason} withArrow>
                          <ActionIcon 
                            color="gray" 
                            variant="light"
                            disabled
                          >
                            <IconX size={16} />
                          </ActionIcon>
                        </Tooltip>
                      ) : null}
                      
                      {canDelete(booking) && (
                        <Tooltip label="Hapus History">
                          <ActionIcon 
                            color="red" 
                            variant="light"
                            onClick={() => setDeleteModal({ opened: true, booking })}
                          >
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Tooltip>
                      )}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              );
            })
          ) : (
            <Table.Tr>
              <Table.Td colSpan={6} align="center">
                <Text c="dimmed">Anda belum pernah melakukan booking.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      {/* Modal Hapus Booking */}
      <Modal
        opened={deleteModal.opened}
        onClose={() => setDeleteModal({ opened: false, booking: null })}
        title="Hapus History Booking"
        centered
      >
        <Text mb="md">
          Apakah Anda yakin ingin menghapus history booking ini? 
          Tindakan ini tidak dapat dibatalkan.
        </Text>
        {deleteModal.booking && (
          <Text size="sm" c="dimmed" mb="md">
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

      {/* Modal Batalkan Booking */}
      <Modal
        opened={cancelModal.opened}
        onClose={() => setCancelModal({ opened: false, booking: null })}
        title="Batalkan Booking"
        centered
      >
        <Text mb="md">
          Apakah Anda yakin ingin membatalkan booking ini?
        </Text>
        {cancelModal.booking && (
          <Text size="sm" c="dimmed" mb="md">
            Ruangan: {cancelModal.booking.nama_ruangan}<br/>
            Tanggal: {new Date(cancelModal.booking.tanggal_booking).toLocaleDateString('id-ID')}<br/>
            Waktu: {cancelModal.booking.waktu_mulai} - {cancelModal.booking.waktu_selesai}<br/>
            Status: {cancelModal.booking.status_booking}<br/>
            Keperluan: {cancelModal.booking.keperluan}
          </Text>
        )}
        <Alert color="orange" variant="light" mb="md">
          <Text size="sm">
            Setelah dibatalkan, booking berikutnya untuk ruangan ini akan bisa dibatalkan.
          </Text>
        </Alert>
        <Group justify="flex-end">
          <Button 
            variant="outline" 
            onClick={() => setCancelModal({ opened: false, booking: null })}
          >
            Tidak
          </Button>
          <Button 
            color="orange" 
            loading={actionLoading}
            onClick={() => handleCancel(cancelModal.booking.booking_id)}
          >
            Ya, Batalkan
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}

export default BookingHistoryPage;