import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, TextInput, Select, Alert, 
  LoadingOverlay, Grid, FileInput, Group, Textarea
} from '@mantine/core';
import { IconAlertCircle, IconUpload } from '@tabler/icons-react';
import axios from 'axios';
import { API, ASSETS_URL } from '../../config/api';

const tipeOptions = [
  { value: 'berita', label: 'Berita' },
  { value: 'pengumuman', label: 'Pengumuman' },
  { value: 'kegiatan', label: 'Kegiatan' },
];
const roleOptions = [
  { value: 'semua', label: 'Semua (Dosen & Mahasiswa)' },
  { value: 'dosen', label: 'Hanya Dosen' },
  { value: 'mahasiswa', label: 'Hanya Mahasiswa' },
];

function AddPengumumanModal({ opened, close, onAdded }) {

  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState(''); // (3) State baru untuk Textarea
  const [tipe, setTipe] = useState('berita');
  const [targetRole, setTargetRole] = useState('semua');
  const [targetProdi, setTargetProdi] = useState('');
  const [file, setFile] = useState(null); 

  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // (4) HAPUS 'useEditor'

  // Ambil daftar prodi
  useEffect(() => {
    if (!opened) {
      // Reset form saat modal ditutup
      setJudul('');
      setIsi(''); // (5) Reset isi
      setTipe('berita');
      setTargetRole('semua');
      setTargetProdi('');
      setFile(null);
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
        setProdiList([
          { value: '', label: 'Semua Prodi (Umum Jurusan)' },
          ...formattedProdi
        ]);
      } catch (err) {
        setError("Gagal memuat daftar prodi.");
      }
    };
    fetchProdi();
  }, [opened]);

  // Handle Submit (Pakai FormData)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // (6) Buat FormData
    const data = new FormData();
    data.append('judul', judul);
    data.append('isi', isi); // (7) Ambil 'isi' dari state
    data.append('tipe', tipe);
    data.append('target_role', targetRole);
    data.append('target_prodi_id', targetProdi);
    if (file) {
      data.append('gambar', file); 
    }

    try {
      const token = localStorage.getItem('userToken');

      await axios.post(API.PENGUMUMAN.CREATE, data, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data' 
        }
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
    <Modal opened={opened} onClose={close} title="Buat Postingan Baru" size="lg" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Grid>
          <Grid.Col span={12}>
            <TextInput
              label="Judul Postingan"
              placeholder="Judul..."
              value={judul}
              onChange={(e) => setJudul(e.currentTarget.value)}
              required
            />
          </Grid.Col>

          {/* (8) Ganti RichTextEditor jadi Textarea biasa */}
          <Grid.Col span={12}>
            <Textarea
              label="Isi Postingan"
              placeholder="Tulis isi..."
              value={isi}
              onChange={(e) => setIsi(e.currentTarget.value)}
              required
              autosize
              minRows={4}
            />
          </Grid.Col>

          {/* (9) Input Gambar (Tetap ada) */}
          <Grid.Col span={12}>
            <FileInput
              label="Gambar Utama (Opsional)"
              placeholder="Pilih gambar..."
              value={file}
              onChange={setFile}
              icon={<IconUpload size={16} />}
              accept="image/*"
            />
          </Grid.Col>

          <Grid.Col span={4}>
            <Select
              label="Tipe"
              value={tipe}
              onChange={setTipe}
              data={tipeOptions}
              required
            />
          </Grid.Col>
          <Grid.Col span={4}>
            <Select
              label="Target Role"
              value={targetRole}
              onChange={setTargetRole}
              data={roleOptions}
              required
            />
          </Grid.Col>
           <Grid.Col span={4}>
            <Select
              label="Target Prodi"
              value={targetProdi}
              onChange={setTargetProdi}
              data={prodiList}
              placeholder="Pilih target"
              clearable
            />
          </Grid.Col>
        </Grid>

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Button type="submit" color="green" mt="xl" fullWidth loading={loading}>
          Publikasikan
        </Button>
      </form>
    </Modal>
  );
}

export default AddPengumumanModal;