// src/pages/admin/AddKelasModal.jsx
// (VERSI FINAL - PAKAI API.JS)

import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, TextInput, Select, Alert, 
  LoadingOverlay, Grid, Group 
} from '@mantine/core'; 
import { TimeInput } from '@mantine/dates'; 
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

const initialFormState = {
  matkul_id: '',
  dosen_id: '',
  nama_kelas: '',
  jadwal_hari: '',
  jadwal_waktu: '',
};

function AddKelasModal({ opened, close, onAdded }) {

  const [formData, setFormData] = useState(initialFormState);
  const [dosenList, setDosenList] = useState([]);
  const [matkulList, setMatkulList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ambil daftar Dosen & Matkul
  useEffect(() => {
    if (!opened) {
      setFormData(initialFormState);
      setError(null);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null); // Reset error sebelum fetch
      try {
        const token = localStorage.getItem('userToken');

        // 1. Ambil Dosen (Pakai API.USERS.GET_DOSEN_LIST)
        // (Pastikan API.js kamu punya key: GET_DOSEN_LIST: `${BASE_URL}/admin/get_all_users.php?role=dosen`)
        const dosenRes = await axios.get(API.USERS.GET_DOSEN_LIST, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        // Cek apakah data array valid
        if (Array.isArray(dosenRes.data)) {
             const formattedDosen = dosenRes.data.map(dosen => ({
              value: dosen.user_id.toString(),
              label: `${dosen.nama_lengkap} (${dosen.nomor_induk})`,
            }));
            setDosenList(formattedDosen);
        } else {
             setDosenList([]); // Set kosong jika bukan array
        }

        // 2. Ambil Mata Kuliah
        const matkulRes = await axios.get(API.MATKUL.GET_ALL, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (Array.isArray(matkulRes.data)) {
             const formattedMatkul = matkulRes.data.map(mk => ({
              value: mk.matkul_id.toString(),
              label: `${mk.nama_matkul} (Smt ${mk.semester}) - ${mk.nama_prodi}`,
            }));
            setMatkulList(formattedMatkul);
        } else {
            setMatkulList([]);
        }

      } catch (err) {
        console.error("Gagal fetch data:", err);
        setError("Gagal memuat data Dosen/Mata Kuliah. Pastikan API terkait ada CORS.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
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

      await axios.post(API.KELAS.CREATE, formData, {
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
    <Modal opened={opened} onClose={close} title="Buka Kelas Baru" size="lg" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Grid>
          <Grid.Col span={12}>
            <Select
              label="Mata Kuliah"
              value={formData.matkul_id}
              onChange={(value) => handleChange('matkul_id', value)}
              data={matkulList}
              placeholder="Pilih mata kuliah yang akan dibuka"
              searchable
              required
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Select
              label="Dosen Pengampu"
              value={formData.dosen_id}
              onChange={(value) => handleChange('dosen_id', value)}
              data={dosenList}
              placeholder="Pilih dosen yang akan mengajar"
              searchable
              required
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <TextInput
              label="Nama Kelas"
              placeholder="cth: Ilmu Komputer C 2023"
              value={formData.nama_kelas}
              onChange={(e) => handleChange('nama_kelas', e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={6}>
             <Select
              label="Hari (Opsional)"
              value={formData.jadwal_hari}
              onChange={(value) => handleChange('jadwal_hari', value)}
              data={['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']}
              placeholder="Pilih hari"
              clearable
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TimeInput
              label="Jam (Opsional)"
              value={formData.jadwal_waktu}
              onChange={(e) => handleChange('jadwal_waktu', e.currentTarget.value)}
              placeholder="cth: 10:30"
            />
          </Grid.Col>
        </Grid>

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Button type="submit" color="green" mt="xl" fullWidth loading={loading}>
          Simpan Kelas
        </Button>
      </form>
    </Modal>
  );
}

export default AddKelasModal;