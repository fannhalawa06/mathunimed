// src/pages/admin/EditUserModal.jsx
// (VERSI FINAL - DENGAN JENIS KELAMIN 'Laki-laki'/'Perempuan')

import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, TextInput, PasswordInput, Select, Alert, 
  LoadingOverlay, Box, Group, Grid, Title, NumberInput 
} from '@mantine/core'; 
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';
import { API } from '../../config/api';

// Data Jabatan Dosen
const jabatanDosen = [
  'Asisten Ahli', 
  'Lektor', 
  'Lektor Kepala', 
  'Guru Besar'
];

// Data Jenis Kelamin - SESUAI DATABASE
const jenisKelamin = [
  { value: 'Laki-laki', label: 'Laki-laki' },
  { value: 'Perempuan', label: 'Perempuan' }
];

// Fungsi Helper untuk bersihkan null
const cleanData = (obj) => {
  if (!obj) return {};
  const newObj = {};
  for (const key in obj) {
    newObj[key] = obj[key] === null ? '' : obj[key];
  }
  return newObj;
};

function EditUserModal({ opened, close, user, onUserUpdated }) {

  const [formData, setFormData] = useState({});
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ambil data LENGKAP user & prodi saat modal dibuka
  useEffect(() => {
    if (!opened || !user) {
      setLoading(true); 
      return; 
    }
    
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const token = localStorage.getItem('userToken');
        
        // 1. Ambil Daftar Prodi
        const prodiRes = await axios.get(API.PRODI.GET_ALL);
        const formattedProdi = prodiRes.data.map(prodi => ({
          value: prodi.prodi_id.toString(),
          label: prodi.nama_prodi,
        }));
        setProdiList(formattedProdi);
        
        // 2. Ambil Detail User (Termasuk profil mahasiswa/dosen)
        const detailsRes = await axios.get(`${API.USERS.GET_DETAILS}?id=${user.user_id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const userData = cleanData(detailsRes.data.user);
        const profileData = cleanData(detailsRes.data.profile);
        
        // Gabungkan data user dan profile (jabatan/angkatan/jenis_kelamin)
        setFormData({
          ...userData, 
          jabatan: profileData.jabatan || '',
          angkatan: profileData.angkatan ? parseInt(profileData.angkatan) : new Date().getFullYear(),
          jenis_kelamin: profileData.jenis_kelamin || 'Laki-laki' // Default sesuai database
        });
        
      } catch (err) {
        console.error("Gagal fetch data untuk edit:", err);
        setError("Gagal memuat data user.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [opened, user]); 

  const handleChange = (name, value) => {
    setFormData(prev => {
      const newState = { ...prev, [name]: value };
      
      // Reset field spesifik jika ganti role
      if (name === 'role') {
        if (value !== 'dosen') newState.jabatan = '';
        if (value !== 'mahasiswa') newState.angkatan = '';
      }
      return newState;
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('userToken');
      
      // Kirim data ke API update
      await axios.post(`${API.USERS.UPDATE}?id=${user.user_id}`, formData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setLoading(false);
      onUserUpdated(); // Refresh tabel
      close(); 

    } catch (err) {
      console.error("Gagal update user:", err);
      setError(err.response?.data?.message || 'Gagal terhubung ke server.');
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title={`Edit User: ${formData.nama_lengkap || ''}`} size="lg" centered>
      <LoadingOverlay visible={loading} />
      
      {!loading && error && (
         <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
           {error}
         </Alert>
      )}
      
      {!loading && !error && (
        <form onSubmit={handleSubmit}>
          <Box mah="70vh" style={{ overflowY: 'auto', padding: '0 1rem' }}>
            
            <Title order={4} mb="md">Data Akun</Title>
            <Grid>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="NIM / NIP"
                  value={formData.nomor_induk || ''}
                  onChange={(e) => handleChange('nomor_induk', e.currentTarget.value)}
                  required
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Nama Lengkap"
                  value={formData.nama_lengkap || ''}
                  onChange={(e) => handleChange('nama_lengkap', e.currentTarget.value)}
                  required
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Email"
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleChange('email', e.currentTarget.value)}
                  required
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <PasswordInput
                  label="Password Baru"
                  placeholder="Kosongi jika tidak ingin ganti"
                  onChange={(e) => handleChange('password', e.currentTarget.value)}
                />
              </Grid.Col>
              
              {/* FIELD JENIS KELAMIN - SESUAI DATABASE */}
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Select
                  label="Jenis Kelamin"
                  value={formData.jenis_kelamin || 'Laki-laki'}
                  onChange={(value) => handleChange('jenis_kelamin', value)}
                  data={jenisKelamin}
                  required
                />
              </Grid.Col>
              
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Select
                  label="Role"
                  value={formData.role || ''}
                  onChange={(value) => handleChange('role', value)}
                  data={[
                    { value: 'mahasiswa', label: 'Mahasiswa' },
                    { value: 'dosen', label: 'Dosen' },
                    { value: 'admin', label: 'Admin' },
                  ]}
                  required
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Select
                  label="Program Studi"
                  value={formData.prodi_id?.toString() || ''}
                  onChange={(value) => handleChange('prodi_id', value)}
                  data={prodiList}
                  placeholder="Pilih prodi"
                  searchable
                  clearable
                />
              </Grid.Col>

              {/* FIELD KHUSUS MAHASISWA (ANGKATAN) */}
              {formData.role === 'mahasiswa' && (
                <Grid.Col span={12}>
                  <NumberInput
                    label="Angkatan"
                    placeholder="Tahun Masuk"
                    value={formData.angkatan}
                    onChange={(value) => handleChange('angkatan', value)}
                    min={2000}
                    max={2100}
                    required
                  />
                </Grid.Col>
              )}

              {/* FIELD KHUSUS DOSEN (JABATAN) */}
              {formData.role === 'dosen' && (
                <Grid.Col span={12}>
                  <Select
                    label="Jabatan (Dosen)"
                    value={formData.jabatan || ''}
                    onChange={(value) => handleChange('jabatan', value)}
                    data={jabatanDosen}
                    placeholder="Pilih jabatan fungsional"
                    required
                  />
                </Grid.Col>
              )}
            </Grid>
            
          </Box>
          
          <Group justify="flex-end" mt="xl" pt="md" style={{ borderTop: '1px solid var(--mantine-color-gray-2)' }}>
            <Button variant="default" onClick={close}>
              Batal
            </Button>
            <Button type="submit" color="green" loading={loading}>
              Simpan Perubahan
            </Button>
          </Group>
        </form>
      )}

    </Modal>
  );
}

export default EditUserModal;