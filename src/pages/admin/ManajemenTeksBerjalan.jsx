import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Button, Group, Box,
  Textarea, Select, Paper, LoadingOverlay, Grid
} from '@mantine/core';
import { IconAlertCircle, IconDeviceFloppy } from '@tabler/icons-react';
import axios from 'axios';


function ManajemenTeksBerjalan() {
  const [formData, setFormData] = useState({ isi_teks: '', status: 'nonaktif' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // 1. Ambil data teks yang ada sekarang
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // (Nanti kita perbaiki API ini agar bisa ambil status juga)
        const response = await axios.get(API.RUNNING_TEXT.GET); 
        setFormData({
          isi_teks: response.data.isi_teks || '',
          status: 'aktif' // Asumsi (Nanti kita fix)
        });
      } catch (err) {
        setError('Gagal memuat data teks berjalan.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 2. Fungsi simpan
  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.post(API.RUNNING_TEXT.UPDATE, formData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setSuccess(response.data.message || 'Berhasil disimpan!');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan data.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <Box>
      <Title order={2} mb="lg">Manajemen Teks Berjalan</Title>
      <Text c="dimmed" mb="md">
        Teks yang Anda masukkan di sini akan muncul sebagai pengumuman berjalan (marquee)
        di halaman dashboard Dosen dan Mahasiswa.
      </Text>

      <Paper withBorder p="md" radius="md" pos="relative">
        <LoadingOverlay visible={saving} />

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" withCloseButton onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Sukses!" color="green" mb="md" withCloseButton onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        )}

        <Grid>
          <Grid.Col span={12}>
            <Textarea
              label="Isi Teks"
              placeholder="Ketik teks yang akan berjalan di sini..."
              value={formData.isi_teks}
              // --- INI PERBAIKANNYA ---
              // Kita baca 'value' di luar 'setFormData'
              onChange={(event) => {
                const newValue = event.currentTarget.value;
                setFormData(p => ({ ...p, isi_teks: newValue }));
              }}
              // --- SELESAI PERBAIKAN ---
              autosize
              minRows={4}
              required
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Select
              label="Status"
              value={formData.status}
              onChange={(value) => setFormData(p => ({...p, status: value}))}
              data={[
                { value: 'aktif', label: 'Aktif (Tampilkan)' },
                { value: 'nonaktif', label: 'Nonaktif (Sembunyikan)' },
              ]}
              required
            />
          </Grid.Col>
        </Grid>

        <Button 
          mt="xl" 
          onClick={handleSave} 
          loading={saving}
          leftSection={<IconDeviceFloppy size={16} />}
        >
          Simpan Perubahan
        </Button>
      </Paper>
    </Box>
  );
}

export default ManajemenTeksBerjalan;