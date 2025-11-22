import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, TextInput, Select, Alert, 
  LoadingOverlay, Grid, NumberInput 
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

function EditMataKuliahModal({ opened, close, matakuliah, onUpdated }) {

  const [formData, setFormData] = useState({});
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Isi form saat modal dibuka
  useEffect(() => {
    if (matakuliah) {
      setFormData({
        ...matakuliah,
        prodi_id: matakuliah.prodi_id.toString(), // Select butuh string
        semester: parseInt(matakuliah.semester) || 1
      });
    }
  }, [matakuliah]);

  // Ambil daftar prodi
  useEffect(() => {
    if (!opened) return;

    const fetchProdi = async () => {
      try {
        const response = await axios.get(API.PRODI.GET_ALL);
        const formattedProdi = response.data.map(prodi => ({
          value: prodi.prodi_id.toString(),
          label: prodi.nama_prodi,
        }));
        setProdiList(formattedProdi);
      } catch (err) {
        setError("Gagal memuat daftar prodi.");
      }
    };
    fetchProdi();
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

      await axios.post(`${API.MATKUL.UPDATE}?id=${formData.matkul_id}`, formData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setLoading(false);
      onUpdated(); 
      close(); 

    } catch (err) {
      setError(err.response?.data?.message || 'Gagal terhubung ke server.');
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title="Edit Mata Kuliah" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Grid>
          <Grid.Col span={12}>
            <TextInput
              label="Kode Mata Kuliah"
              value={formData.kode_matkul || ''}
              onChange={(e) => handleChange('kode_matkul', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <TextInput
              label="Nama Mata Kuliah"
              value={formData.nama_matkul || ''}
              onChange={(e) => handleChange('nama_matkul', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Select
              label="Program Studi"
              value={formData.prodi_id || ''}
              onChange={(value) => handleChange('prodi_id', value)}
              data={prodiList}
              required
            />
          </Grid.Col>
           <Grid.Col span={6}>
            <NumberInput
              label="Semester"
              value={formData.semester || 1}
              onChange={(value) => handleChange('semester', value)}
              min={1}
              max={8}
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
          Simpan Perubahan
        </Button>
      </form>
    </Modal>
  );
}

export default EditMataKuliahModal;