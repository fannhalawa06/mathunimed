import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Modal, Button, TextInput, Select, Alert, 
  LoadingOverlay, Grid, NumberInput, Divider, Title,
  Box, Paper, Image, ActionIcon, FileInput, Group, Text,
  SimpleGrid // <-- (1) INI YANG TADI HILANG
} from '@mantine/core';
import { IconAlertCircle, IconTrash, IconUpload } from '@tabler/icons-react';
import axios from 'axios';

function EditRuanganModal({ opened, close, ruangan, onUpdated }) {
  const [formData, setFormData] = useState({});
  const [fotos, setFotos] = useState([]); 
  const [newFoto, setNewFoto] = useState(null); 

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchFotos = useCallback(async () => {
    if (!ruangan) return; // (2) JAGA-JAGA JIKA 'ruangan' null
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.RUANGAN.GET_FOTOS}?ruangan_id=${ruangan.ruangan_id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setFotos(response.data);
    } catch (err) {
      setError('Gagal memuat galeri foto.');
    }
  }, [ruangan]);

  useEffect(() => {
    if (opened && ruangan) {
      setFormData({
        ...ruangan,
        kapasitas: parseInt(ruangan.kapasitas) || 0,
      });
      fetchFotos();
      setNewFoto(null);
      setError(null);
    }
  }, [opened, ruangan, fetchFotos]);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(`${API.RUANGAN.UPDATE}?id=${formData.ruangan_id}`, formData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setLoading(false);
      onUpdated(); 
      alert("Data ruangan berhasil di-update.");
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengupdate data ruangan.');
      setLoading(false);
    }
  };

  const handleFotoUpload = async () => {
    if (!newFoto || !ruangan) return; // (3) JAGA-JAGA
    setLoading(true);
    setError(null);

    const data = new FormData();
    data.append('ruangan_id', ruangan.ruangan_id);
    data.append('foto_ruangan', newFoto);

    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.RUANGAN.UPLOAD_FOTO, data, {

        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setNewFoto(null); 
      fetchFotos(); 
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengunggah foto.');
    } finally {
      setLoading(false);
    }
  };

  const handleFotoDelete = async (foto_id) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.RUANGAN.DELETE_FOTO, { foto_id: foto_id }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchFotos(); 
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus foto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title="Edit Ruangan" size="lg" centered>
      <LoadingOverlay visible={loading} />

      <form onSubmit={handleSubmit}>
        <Title order={4} mb="md">Data Ruangan</Title>
        <Grid>
           <Grid.Col span={12}>
            <TextInput
              label="Nama Ruangan"
              value={formData.nama_ruangan || ''}
              onChange={(e) => handleChange('nama_ruangan', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <TextInput
              label="Lokasi"
              value={formData.lokasi || ''}
              onChange={(e) => handleChange('lokasi', e.currentTarget.value)}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <NumberInput
              label="Kapasitas (Orang)"
              value={formData.kapasitas || 0}
              onChange={(value) => handleChange('kapasitas', value)}
              min={1}
              required
            />
          </Grid.Col>
           <Grid.Col span={6}>
            <Select
              label="Status"
              value={formData.status || 'tersedia'}
              onChange={(value) => handleChange('status', value)}
              data={[
                { value: 'tersedia', label: 'Tersedia' },
                { value: 'perbaikan', label: 'Dalam Perbaikan' },
              ]}
              required
            />
          </Grid.Col>
        </Grid>
        <Button type="submit" color="green" mt="md" loading={loading}>
          Simpan Data Ruangan
        </Button>
      </form>

      <Divider my="xl" label="Galeri Foto Ruangan" labelPosition="center" />

      {/* (2) INI YANG TADI ERROR */}
      <SimpleGrid cols={3} spacing="sm" mb="md">
        {fotos.map((foto) => (
          <Paper key={foto.foto_id} withBorder radius="md" p={5} pos="relative">
            <Image
              src={`${ASSETS_URL}/${foto.file_path}`}
              height={100}
              alt="Foto ruangan"
            />
            <ActionIcon 
              color="red" 
              variant="filled"
              size="sm"
              onClick={() => handleFotoDelete(foto.foto_id)}
              style={{ position: 'absolute', top: 8, right: 8 }}
            >
              <IconTrash size={14} />
            </ActionIcon>
          </Paper>
        ))}
      </SimpleGrid>

      {fotos.length === 0 && (
        <Text c="dimmed" ta="center" size="sm" mb="md">Belum ada foto untuk ruangan ini.</Text>
      )}

      <Title order={5} mb="sm">Unggah Foto Baru</Title>
      <Group>
        <FileInput
          placeholder="Pilih foto..."
          value={newFoto}
          onChange={setNewFoto}
          icon={<IconUpload size={14} />}
          accept="image/*"
          style={{ flex: 1 }}
        />
        <Button onClick={handleFotoUpload} disabled={!newFoto} loading={loading}>
          Upload
        </Button>
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
          {error}
        </Alert>
      )}

    </Modal>
  );
}

export default EditRuanganModal;