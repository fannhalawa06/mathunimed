// src/pages/admin/AddUserModal.jsx
// (VERSI FINAL - DENGAN JENIS KELAMIN 'Laki-laki'/'Perempuan')

import { API } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, TextInput, PasswordInput, Select, 
  Alert, LoadingOverlay, Grid, NumberInput 
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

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

const initialFormState = {
  nomor_induk: '',
  nama_lengkap: '',
  email: '',
  password: '',
  role: 'mahasiswa',
  prodi_id: '',
  jabatan: '',
  angkatan: new Date().getFullYear(),
  jenis_kelamin: 'Laki-laki', // Default sesuai database
};

function AddUserModal({ opened, close, onUserAdded }) {
  
  const [formData, setFormData] = useState(initialFormState);
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ambil daftar prodi
  useEffect(() => {
    if (!opened) {
      setFormData(initialFormState);
      setError(null);
      return;
    }
    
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
      
      await axios.post(API.USERS.CREATE, formData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setLoading(false);
      onUserAdded(); 
      close(); 

    } catch (err) {
      console.error("Gagal tambah user:", err);
      setError(err.response?.data?.message || 'Gagal terhubung ke server.');
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title="Tambah User Baru" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Grid>
          <Grid.Col span={6}>
            <TextInput
              label="Username (NIM / NIP)"
              placeholder="NIM/NIP"
              value={formData.nomor_induk}
              onChange={(e) => handleChange('nomor_induk', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Nama Lengkap"
              placeholder="Nama..."
              value={formData.nama_lengkap}
              onChange={(e) => handleChange('nama_lengkap', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={6}>
             <TextInput
              label="Email"
              placeholder="email@unimed.ac.id"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <PasswordInput
              label="Password"
              placeholder="Password..."
              value={formData.password}
              onChange={(e) => handleChange('password', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          
          {/* FIELD JENIS KELAMIN - SESUAI DATABASE */}
          <Grid.Col span={6}>
            <Select
              label="Jenis Kelamin"
              value={formData.jenis_kelamin}
              onChange={(value) => handleChange('jenis_kelamin', value)}
              data={jenisKelamin}
              required
            />
          </Grid.Col>
          
          <Grid.Col span={6}>
            <Select
              label="Role"
              value={formData.role}
              onChange={(value) => handleChange('role', value)}
              data={[
                { value: 'mahasiswa', label: 'Mahasiswa' },
                { value: 'dosen', label: 'Dosen' },
                { value: 'admin', label: 'Admin' },
              ]}
              required
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Select
              label="Program Studi"
              value={formData.prodi_id}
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
                placeholder="Tahun Masuk (cth: 2023)"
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
                value={formData.jabatan}
                onChange={(value) => handleChange('jabatan', value)}
                data={jabatanDosen}
                placeholder="Pilih jabatan fungsional"
                required 
              />
            </Grid.Col>
          )}

        </Grid>
        
        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}
        
        <Button type="submit" color="green" mt="xl" fullWidth loading={loading}>
          Simpan User
        </Button>
      </form>
    </Modal>
  );
}

export default AddUserModal;