import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, Select, Alert, 
  LoadingOverlay, Grid, Textarea, Text
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

function BookingVerifikasiModal({ opened, close, booking, onUpdated }) {

  const [status, setStatus] = useState('disetujui');
  const [catatan, setCatatan] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Reset form saat modal dibuka
  useEffect(() => {
    if (opened) {
      setStatus('disetujui'); // Default
      setCatatan('');
      setError(null);
    }
  }, [opened]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');

      await axios.post(API.BOOKING.VERIFIKASI, 
        {
          booking_id: booking.booking_id,
          status_baru: status,
          catatan_admin: catatan
        }, 
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      setLoading(false);
      onUpdated(); // Refresh tabel
      close(); 

    } catch (err) {
      setError(err.response?.data?.message || 'Gagal terhubung ke server.');
      setLoading(false);
    }
  };

  if (!booking) return null;

  return (
    <Modal opened={opened} onClose={close} title="Verifikasi Booking Ruangan" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Text size="sm" mb="md">
          Anda akan memverifikasi booking oleh <strong>{booking.nama_komting}</strong> 
          untuk ruangan <strong>{booking.nama_ruangan}</strong>.
        </Text>

        <Grid>
          <Grid.Col span={12}>
            <Select
              label="Status Verifikasi"
              value={status}
              onChange={setStatus}
              data={[
                { value: 'disetujui', label: 'Disetujui' },
                { value: 'ditolak', label: 'Ditolak' },
              ]}
              required
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Textarea
              label="Catatan Admin (Opsional)"
              placeholder="cth: Ruangan dipakai rapat / OK"
              value={catatan}
              onChange={(e) => setCatatan(e.currentTarget.value)}
              autosize
              minRows={2}
            />
          </Grid.Col>
        </Grid>

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Button 
          type="submit" 
          color={status === 'disetujui' ? 'green' : 'red'} 
          mt="xl" 
          fullWidth 
          loading={loading}
        >
          Simpan Verifikasi
        </Button>
      </form>
    </Modal>
  );
}

export default BookingVerifikasiModal;