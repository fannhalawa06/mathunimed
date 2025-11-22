import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useRef, useEffect } from 'react';
import { 
  Modal, Button, Alert, LoadingOverlay, 
  Textarea, Grid, Group, Text, Badge
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconAlertCircle, IconClock, IconInfoCircle } from '@tabler/icons-react';
import axios from 'axios';

function BookingFormModal({ opened, close, ruangan, onBookingSuccess, debugLog }) {
  const [loading, setLoading] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [error, setError] = useState(null);
  const [userBookings, setUserBookings] = useState([]);

  // State Form
  const [keperluan, setKeperluan] = useState('');
  const [tanggal, setTanggal] = useState(null);
  const [waktuMulai, setWaktuMulai] = useState('');
  const [waktuSelesai, setWaktuSelesai] = useState('');

  // Ref untuk input time
  const mulaiRef = useRef(null);
  const selesaiRef = useRef(null);

  // Reset form ketika modal dibuka/tutup
  useEffect(() => {
    if (opened) {
      setKeperluan('');
      setTanggal(null);
      setWaktuMulai('');
      setWaktuSelesai('');
      setError(null);
      fetchUserBookings();
    }
  }, [opened]);

  // Ambil data booking user untuk validasi
  const fetchUserBookings = async () => {
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.BOOKING.GET_MY_HISTORY, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setUserBookings(response.data || []);
    } catch (err) {
      console.error('Gagal fetch user bookings:', err);
    }
  };

  // Format tanggal untuk database (YYYY-MM-DD)
  const formatTanggalForDB = (date) => {
    if (!date) return '';
    
    try {
      let dateObj;
      if (date instanceof Date) {
        dateObj = date;
      } else if (typeof date === 'string') {
        dateObj = new Date(date);
      } else {
        return '';
      }

      if (isNaN(dateObj.getTime())) {
        return '';
      }
      
      const year = dateObj.getFullYear();
      const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
      const day = dateObj.getDate().toString().padStart(2, '0');
      
      return `${year}-${month}-${day}`;
    } catch (err) {
      console.error('Error formatting date:', err);
      return '';
    }
  };

  // Format waktu untuk database (HH:MM:SS)
  const formatTimeForDB = (timeString) => {
    if (!timeString) return '';
    
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(timeString)) {
      return '';
    }
    
    return timeString + ':00';
  };

  // Validasi: Cek apakah user sudah booking ruangan ini dan masih pending/disetujui
  const validateUserBookingLimit = () => {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const activeBookings = userBookings.filter(booking => 
      booking.ruangan_id === ruangan.ruangan_id && 
      (booking.status_booking === 'pending' || booking.status_booking === 'disetujui')
    );

    if (activeBookings.length > 0) {
      const latestBooking = activeBookings[0];
      return {
        valid: false,
        message: `❌ Anda sudah memiliki booking aktif untuk ruangan ini.\n\n` +
                `📅 ${new Date(latestBooking.tanggal_booking).toLocaleDateString('id-ID')}\n` +
                `⏰ ${latestBooking.waktu_mulai} - ${latestBooking.waktu_selesai}\n` +
                `📋 Status: ${latestBooking.status_booking}\n\n` +
                `Silakan tunggu persetujuan admin atau batalkan booking sebelumnya.`
      };
    }

    return { valid: true, message: '' };
  };

  // Validasi: Cek bentrok jadwal dengan booking lain
  const validateScheduleConflict = (formattedTanggal, formattedWaktuMulai, formattedWaktuSelesai) => {
    // Cek di user bookings dulu
    const conflictingUserBooking = userBookings.find(booking => {
      if (booking.status_booking === 'ditolak' || booking.status_booking === 'dibatalkan') return false;
      
      const sameDate = booking.tanggal_booking === formattedTanggal;
      if (!sameDate) return false;

      const bookingStart = booking.waktu_mulai;
      const bookingEnd = booking.waktu_selesai;
      const newStart = formattedWaktuMulai;
      const newEnd = formattedWaktuSelesai;

      // Cek overlap waktu
      return (newStart < bookingEnd && newEnd > bookingStart);
    });

    if (conflictingUserBooking) {
      return {
        valid: false,
        message: `❌ Jadwal bentrok dengan booking Anda yang lain:\n\n` +
                `📅 ${new Date(conflictingUserBooking.tanggal_booking).toLocaleDateString('id-ID')}\n` +
                `⏰ ${conflictingUserBooking.waktu_mulai} - ${conflictingUserBooking.waktu_selesai}\n` +
                `🏠 ${conflictingUserBooking.nama_ruangan}\n` +
                `📋 ${conflictingUserBooking.keperluan}`
      };
    }

    return { valid: true, message: '' };
  };

  // Validasi form lengkap
  const validateForm = (formattedTanggal, formattedWaktuMulai, formattedWaktuSelesai) => {
    setError(null);

    // Validasi dasar
    if (!keperluan.trim()) {
      setError('Keperluan booking harus diisi.');
      return false;
    }
    
    if (!tanggal) {
      setError('Tanggal booking harus dipilih.');
      return false;
    }

    let dateObj;
    if (tanggal instanceof Date) {
      dateObj = tanggal;
    } else if (typeof tanggal === 'string') {
      dateObj = new Date(tanggal);
    } else {
      setError('Format tanggal tidak valid.');
      return false;
    }

    if (isNaN(dateObj.getTime())) {
      setError('Format tanggal tidak valid.');
      return false;
    }

    if (!waktuMulai) {
      setError('Waktu mulai harus diisi.');
      return false;
    }

    if (!waktuSelesai) {
      setError('Waktu selesai harus diisi.');
      return false;
    }

    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(waktuMulai)) {
      setError('Format waktu mulai tidak valid. Gunakan format HH:MM (contoh: 08:30)');
      return false;
    }

    if (!timeRegex.test(waktuSelesai)) {
      setError('Format waktu selesai tidak valid. Gunakan format HH:MM (contoh: 10:30)');
      return false;
    }

    const [mulaiJam, mulaiMenit] = waktuMulai.split(':').map(Number);
    const [selesaiJam, selesaiMenit] = waktuSelesai.split(':').map(Number);
    
    // Validasi jam operasional (08:00 - 22:00)
    if (mulaiJam < 8 || mulaiJam > 22 || selesaiJam < 8 || selesaiJam > 22) {
      setError('Waktu booking hanya tersedia dari jam 08:00 hingga 22:00.');
      return false;
    }

    const totalMulai = mulaiJam * 60 + mulaiMenit;
    const totalSelesai = selesaiJam * 60 + selesaiMenit;
    
    if (totalSelesai <= totalMulai) {
      setError('Waktu selesai harus setelah waktu mulai.');
      return false;
    }

    const selisihMenit = totalSelesai - totalMulai;
    if (selisihMenit < 30) {
      setError('Waktu booking minimal 30 menit.');
      return false;
    }

    // Validasi maksimal 4 jam
    if (selisihMenit > 240) {
      setError('Waktu booking maksimal 4 jam.');
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const selectedDate = new Date(dateObj);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setError('Tidak bisa booking untuk tanggal yang sudah lewat.');
      return false;
    }

    // Validasi maksimal booking 30 hari ke depan
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 30);
    if (selectedDate > maxDate) {
      setError('Booking maksimal 30 hari ke depan.');
      return false;
    }

    // Validasi batasan booking user
    const userLimitValidation = validateUserBookingLimit();
    if (!userLimitValidation.valid) {
      setError(userLimitValidation.message);
      return false;
    }

    // Validasi bentrok jadwal
    const scheduleValidation = validateScheduleConflict(formattedTanggal, formattedWaktuMulai, formattedWaktuSelesai);
    if (!scheduleValidation.valid) {
      setError(scheduleValidation.message);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    console.log('🔄 Form data sebelum validasi:', {
      tanggal,
      tanggalType: typeof tanggal,
      tanggalInstance: tanggal instanceof Date,
      waktuMulai,
      waktuSelesai,
      keperluan
    });

    try {
      const token = localStorage.getItem('userToken');
      const userData = localStorage.getItem('userData');
      
      console.log('🔐 Auth check:', { 
        tokenExists: !!token,
        tokenLength: token?.length,
        userData: userData ? JSON.parse(userData) : null
      });
      
      if (!token) {
        setError('Token tidak ditemukan. Silakan login ulang.');
        setLoading(false);
        return;
      }

      // Format data untuk dikirim
      const formattedTanggal = formatTanggalForDB(tanggal);
      const formattedWaktuMulai = formatTimeForDB(waktuMulai);
      const formattedWaktuSelesai = formatTimeForDB(waktuSelesai);

      console.log('📦 Data setelah formatting:', {
        formattedTanggal,
        formattedWaktuMulai,
        formattedWaktuSelesai
      });

      if (!formattedTanggal || !formattedWaktuMulai || !formattedWaktuSelesai) {
        setError('Format data tidak valid. Periksa kembali input Anda.');
        setLoading(false);
        return;
      }

      // Validasi form lengkap
      if (!validateForm(formattedTanggal, formattedWaktuMulai, formattedWaktuSelesai)) {
        setLoading(false);
        return;
      }

      const bookingData = {
        ruangan_id: ruangan.ruangan_id,
        keperluan: keperluan.trim(),
        tanggal_booking: formattedTanggal,
        waktu_mulai: formattedWaktuMulai,
        waktu_selesai: formattedWaktuSelesai
      };

      console.log('🎯 Final booking data:', bookingData);
      console.log('📤 Endpoint:', API.BOOKING.CREATE);

      // Kirim booking
      const response = await axios.post(
        API.BOOKING.CREATE,
        bookingData,
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      console.log('✅ Response booking:', response.data);

      if (debugLog) {
        debugLog('success', '✅ Booking berhasil dikirim', response.data);
      }

      setLoading(false);
      
      if (onBookingSuccess) {
        onBookingSuccess();
      }
      
      close();

    } catch (err) {
      console.error('❌ Error detail booking:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
        config: err.config
      });

      let errorMessage = 'Gagal mengirim pengajuan booking.';
      
      if (err.response) {
        errorMessage = err.response.data?.message || `Error ${err.response.status}: ${err.response.statusText}`;
        
        if (err.response.status === 401) {
          errorMessage = 'Token tidak valid. Silakan login ulang.';
          localStorage.removeItem('userToken');
          localStorage.removeItem('userData');
        } else if (err.response.status === 403) {
          errorMessage = 'Akses ditolak. Hanya komting yang bisa melakukan booking.';
        } else if (err.response.status === 409) {
          errorMessage = '❌ Jadwal bentrok dengan booking lain. Silakan pilih waktu lain.';
        } else if (err.response.status === 400) {
          errorMessage = 'Data tidak valid. Periksa kembali form yang diisi.';
        } else if (err.response.status === 500) {
          errorMessage = 'Terjadi kesalahan server. Silakan coba lagi.';
        }
      } else if (err.request) {
        errorMessage = 'Tidak ada response dari server. Periksa koneksi internet.';
      } else {
        errorMessage = `Error: ${err.message}`;
      }
      
      setError(errorMessage);
      setLoading(false);
      setCheckingAvailability(false);
    }
  };

  // Handler untuk input time biasa
  const handleTimeChange = (setter) => (e) => {
    setter(e.target.value);
  };

  // Handler untuk date change - konversi ke Date object
  const handleDateChange = (date) => {
    console.log('📅 Date selected:', date, 'Type:', typeof date);
    
    if (typeof date === 'string') {
      const dateObj = new Date(date);
      if (!isNaN(dateObj.getTime())) {
        setTanggal(dateObj);
      } else {
        setTanggal(date);
      }
    } else {
      setTanggal(date);
    }
  };

  // Format waktu untuk display
  const formatDuration = () => {
    if (!waktuMulai || !waktuSelesai) return '';
    
    const [mulaiJam, mulaiMenit] = waktuMulai.split(':').map(Number);
    const [selesaiJam, selesaiMenit] = waktuSelesai.split(':').map(Number);
    
    const totalMulai = mulaiJam * 60 + mulaiMenit;
    const totalSelesai = selesaiJam * 60 + selesaiMenit;
    const selisihMenit = totalSelesai - totalMulai;
    
    const jam = Math.floor(selisihMenit / 60);
    const menit = selisihMenit % 60;
    
    if (jam > 0) {
      return `${jam} jam ${menit > 0 ? `${menit} menit` : ''}`;
    } else {
      return `${menit} menit`;
    }
  };

  // Format tanggal untuk display
  const formatTanggalDisplay = () => {
    if (!tanggal) return '';
    
    try {
      let dateObj;
      if (tanggal instanceof Date) {
        dateObj = tanggal;
      } else {
        dateObj = new Date(tanggal);
      }
      
      if (isNaN(dateObj.getTime())) return '';
      
      return dateObj.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (err) {
      return '';
    }
  };

  // Cek apakah user sudah ada booking aktif untuk ruangan ini
  const hasActiveBooking = userBookings.some(booking => 
    booking.ruangan_id === ruangan.ruangan_id && 
    (booking.status_booking === 'pending' || booking.status_booking === 'disetujui')
  );

  if (!ruangan) return null;

  return (
    <Modal 
      opened={opened} 
      onClose={!loading ? close : undefined}
      title={
        <Group>
          <IconClock size={20} />
          <Text fw={700}>Booking: {ruangan.nama_ruangan}</Text>
        </Group>
      } 
      size="lg" 
      centered
      closeOnClickOutside={!loading}
      closeOnEscape={!loading}
    >
      <LoadingOverlay visible={loading || checkingAvailability} overlayProps={{ blur: 2 }} />
      
      <form onSubmit={handleSubmit}>
        <Grid gutter="md">
          {/* Warning jika sudah ada booking aktif */}
          {hasActiveBooking && (
            <Grid.Col span={12}>
              <Alert color="orange" variant="light" icon={<IconInfoCircle size={16} />}>
                <Text size="sm" fw={500}>
                  ⚠️ Anda sudah memiliki booking aktif untuk ruangan ini
                </Text>
                <Text size="xs" mt={4}>
                  Silakan tunggu persetujuan admin atau batalkan booking sebelumnya.
                </Text>
              </Alert>
            </Grid.Col>
          )}

          <Grid.Col span={12}>
            <Textarea
              label="Keperluan Booking"
              value={keperluan}
              onChange={(e) => setKeperluan(e.currentTarget.value)}
              placeholder="Contoh: Rapat HIMA Matematika, Kelas Pengganti Aljabar Linear, Diskusi Proyek Tugas Akhir..."
              required
              autosize
              minRows={3}
              disabled={loading || hasActiveBooking}
            />
          </Grid.Col>
          
          <Grid.Col span={12}>
            <DatePickerInput
              label="Tanggal Booking"
              value={tanggal}
              onChange={handleDateChange}
              placeholder="Pilih tanggal booking"
              minDate={new Date()}
              maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)} // 30 hari ke depan
              required
              disabled={loading || hasActiveBooking}
              clearable
            />
            {tanggal && (
              <Text size="sm" c="dimmed" mt={4}>
                📅 {formatTanggalDisplay()}
              </Text>
            )}
          </Grid.Col>
          
          <Grid.Col span={6}>
            <div>
              <Text size="sm" fw={500} mb={4}>
                Waktu Mulai *
              </Text>
              <input
                ref={mulaiRef}
                type="time"
                value={waktuMulai}
                onChange={handleTimeChange(setWaktuMulai)}
                disabled={loading || hasActiveBooking}
                min="08:00"
                max="22:00"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ced4da',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: (loading || hasActiveBooking) ? '#f8f9fa' : 'white'
                }}
                required
              />
              <Text size="xs" c="dimmed" mt={4}>
                Format: HH:MM (08:00 - 22:00)
              </Text>
            </div>
          </Grid.Col>
          
          <Grid.Col span={6}>
            <div>
              <Text size="sm" fw={500} mb={4}>
                Waktu Selesai *
              </Text>
              <input
                ref={selesaiRef}
                type="time"
                value={waktuSelesai}
                onChange={handleTimeChange(setWaktuSelesai)}
                disabled={loading || hasActiveBooking}
                min="08:00"
                max="22:00"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ced4da',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: (loading || hasActiveBooking) ? '#f8f9fa' : 'white'
                }}
                required
              />
              <Text size="xs" c="dimmed" mt={4}>
                Format: HH:MM (08:00 - 22:00)
              </Text>
            </div>
          </Grid.Col>

          {(tanggal || waktuMulai || waktuSelesai) && (
            <Grid.Col span={12}>
              <Alert color="green" variant="light" size="sm">
                <Text size="sm">
                  <strong>Ringkasan Booking:</strong><br/>
                  {tanggal && `📅 ${formatTanggalDisplay()}`}<br/>
                  {waktuMulai && waktuSelesai && `⏰ ${waktuMulai} - ${waktuSelesai} (${formatDuration()})`}
                </Text>
              </Alert>
            </Grid.Col>
          )}

          <Grid.Col span={12}>
            <Alert color="blue" variant="light">
              <Text size="sm">
                • <strong>Satu ruangan hanya bisa dibooking sekali per komting</strong><br/>
                • Pastikan waktu booking tidak bentrok dengan jadwal lain<br/>
                • Booking akan diverifikasi oleh admin terlebih dahulu<br/>
                • Waktu booking: 30 menit - 4 jam (08:00 - 22:00)<br/>
                • Maksimal booking: 30 hari ke depan
              </Text>
            </Alert>
          </Grid.Col>
        </Grid>

        {error && (
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            title="Error!" 
            color="red" 
            mt="md" 
            withCloseButton 
            onClose={() => setError(null)}
            styles={{
              root: {
                whiteSpace: 'pre-line'
              }
            }}
          >
            {error}
          </Alert>
        )}

        <Group justify="flex-end" mt="xl">
          <Button 
            variant="light" 
            onClick={close}
            disabled={loading}
          >
            Batal
          </Button>
          <Button 
            type="submit" 
            color="green" 
            loading={loading}
            disabled={!keperluan || !tanggal || !waktuMulai || !waktuSelesai || hasActiveBooking}
          >
            {hasActiveBooking ? 'Sudah Ada Booking Aktif' : 'Ajukan Booking'}
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default BookingFormModal;