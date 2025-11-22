import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, TextInput, Select, Alert, 
  LoadingOverlay, Grid, NumberInput 
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

const initialFormState = {
  nama_ruangan: '',
  lokasi: '',
  kapasitas: 0,
  status: 'tersedia', // Default
};

function AddRuanganModal({ opened, close, onAdded }) {
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Reset form saat modal dibuka (jika ditutup)
  useEffect(() => {
    if (!opened) {
      setFormData(initialFormState);
      setError(null);
    }
  }, [opened]);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.RUANGAN.CREATE, formData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setLoading(false);
      onAdded(); 
      close(); 
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal terhubung ke server.');
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title="Tambah Ruangan Baru" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Grid>
          <Grid.Col span={12}>
            <TextInput
              label="Nama Ruangan"
              placeholder="cth: Ruang Rapat Lt. 3"
              value={formData.nama_ruangan}
              onChange={(e) => handleChange('nama_ruangan', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <TextInput
              label="Lokasi"
              placeholder="cth: Gedung FMIPA Lt. 3"
              value={formData.lokasi}
              onChange={(e) => handleChange('lokasi', e.currentTarget.value)}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <NumberInput
              label="Kapasitas (Orang)"
              value={formData.kapasitas}
              onChange={(value) => handleChange('kapasitas', value)}
              min={1}
              required
            />
          </Grid.Col>
           <Grid.Col span={6}>
            <Select
              label="Status"
              value={formData.status}
              onChange={(value) => handleChange('status', value)}
              data={[
                { value: 'tersedia', label: 'Tersedia' },
                { value: 'perbaikan', label: 'Dalam Perbaikan' },
              ]}
              required
            />
          </Grid.Col>
        </Grid>

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Button type="submit" color="green" mt="xl" fullWidth loading={loading}>
          Simpan Ruangan
        </Button>
      </form>
    </Modal>
  );
}

export default AddRuanganModal;