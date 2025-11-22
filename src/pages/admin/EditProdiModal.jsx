import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Modal, Button, TextInput, Alert, LoadingOverlay, 
  Textarea, Group, FileInput, Image, Box, Text
} from '@mantine/core';
import { IconAlertCircle, IconUpload } from '@tabler/icons-react';
import axios from 'axios';

function EditProdiModal({ opened, close, prodi, onUpdated }) {

  const [formData, setFormData] = useState({ deskripsi: '', visi: '', misi: '' });
  const [file, setFile] = useState(null); // File baru
  const [gambarLama, setGambarLama] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Ambil data detail prodi saat modal dibuka
  const fetchDetails = useCallback(async () => {
    if (!prodi) return;
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.PRODI.GET_DETAILS}?prodi_id=${prodi.prodi_id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      // Isi form dengan data dari API
      setFormData({
        deskripsi: response.data.deskripsi || '',
        visi: response.data.visi || '',
        misi: response.data.misi || '',
      });
      setGambarLama(response.data.gambar_prodi_path);
    } catch (err) {
      setError('Gagal memuat detail prodi.');
    } finally {
      setLoading(false);
    }
  }, [prodi]);

  useEffect(() => {
    if (opened) {
      fetchDetails();
      setFile(null); // Reset file input
    }
  }, [opened, fetchDetails]);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 2. Handle Submit (Pakai FormData)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const data = new FormData();
    data.append('prodi_id', prodi.prodi_id);
    data.append('deskripsi', formData.deskripsi);
    data.append('visi', formData.visi);
    data.append('misi', formData.misi);
    if (file) {
      data.append('gambar_prodi', file); // 'gambar_prodi' sesuai $_FILES
    }

    try {
      const token = localStorage.getItem('userToken');
      await axios.post(`${API.PRODI.UPDATE_DETAILS}?id=${prodi.prodi_id}`, data, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setLoading(false);
      onUpdated(); // Refresh halaman di belakang
      close(); 

    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan perubahan.');
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title={`Edit Profil: ${prodi?.nama_prodi}`} size="xl" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Textarea
          label="Deskripsi Singkat Prodi"
          placeholder="Jelaskan tentang prodi ini..."
          value={formData.deskripsi}
          onChange={(e) => handleChange('deskripsi', e.currentTarget.value)}
          autosize
          minRows={3}
        />
        <Textarea
          label="Visi"
          placeholder="Tuliskan visi prodi..."
          value={formData.visi}
          onChange={(e) => handleChange('visi', e.currentTarget.value)}
          mt="md"
          autosize
          minRows={3}
        />
        <Textarea
          label="Misi"
          placeholder="Tuliskan misi prodi..."
          value={formData.misi}
          onChange={(e) => handleChange('misi', e.currentTarget.value)}
          mt="md"
          autosize
          minRows={3}
        />

        <FileInput
          label="Ganti Gambar Header Prodi (Opsional)"
          placeholder="Pilih gambar..."
          value={file}
          onChange={setFile}
          icon={<IconUpload size={16} />}
          accept="image/*"
          mt="md"
        />
        {!file && gambarLama && (
          <Box mt="xs">
            <Text size="xs" c="dimmed" mb={4}>Gambar saat ini:</Text>
            <Image
              src={`${ASSETS_URL}/${gambarLama}`}
              height={100}
              w="auto"
              radius="sm"
              alt="Gambar lama"
            />
          </Box>
        )}

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={close}>Batal</Button>
          <Button type="submit" color="green" loading={loading}>
            Simpan Profil Prodi
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default EditProdiModal;