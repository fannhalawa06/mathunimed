import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, TextInput, Select, Alert, 
  LoadingOverlay, Grid, FileInput, Group, Textarea, Image, Box, Text
} from '@mantine/core';
import { IconAlertCircle, IconUpload } from '@tabler/icons-react';
import axios from 'axios';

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

function EditPengumumanModal({ opened, close, pengumuman, onUpdated }) {

  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState(''); // (2) Pakai Textarea
  const [tipe, setTipe] = useState('berita');
  const [targetRole, setTargetRole] = useState('semua');
  const [targetProdi, setTargetProdi] = useState('');
  const [file, setFile] = useState(null); // File baru
  const [gambarLama, setGambarLama] = useState(null); // (3) Untuk nampilin gambar yg sudah ada

  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // (4) HAPUS 'useEditor'

  // Ambil daftar prodi & Isi Form
  useEffect(() => {
    if (!opened) {
      setError(null);
      return;
    }

    // (5) Isi form saat modal dibuka
    if (pengumuman) {
        setJudul(pengumuman.judul);
        setIsi(pengumuman.isi); // (Set isi Textarea)
        setTipe(pengumuman.tipe);
        setTargetRole(pengumuman.target_role);
        setTargetProdi(pengumuman.target_prodi_id || '');
        setGambarLama(pengumuman.gambar_path); // (Simpan path gambar lama)
        setFile(null); // Kosongkan input file baru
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
  }, [opened, pengumuman]);

  // (6) Handle Submit (Pakai FormData)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const data = new FormData();
    data.append('judul', judul);
    data.append('isi', isi);
    data.append('tipe', tipe);
    data.append('target_role', targetRole);
    data.append('target_prodi_id', targetProdi);
    if (file) {
      data.append('gambar', file); // (Kirim file baru jika ada)
    }
    // (Jika 'file' null, API PHP kita sudah pintar untuk tidak mengganti gambar)

    try {
      const token = localStorage.getItem('userToken');

      await axios.post(`${API.PENGUMUMAN.UPDATE}?id=${pengumuman.pengumuman_id}`, data, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data' 
        }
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
    <Modal opened={opened} onClose={close} title="Edit Postingan" size="lg" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Grid>
          <Grid.Col span={12}>
            <TextInput
              label="Judul Postingan"
              value={judul}
              onChange={(e) => setJudul(e.currentTarget.value)}
              required
            />
          </Grid.Col>

          <Grid.Col span={12}>
            <Textarea
              label="Isi Postingan"
              value={isi}
              onChange={(e) => setIsi(e.currentTarget.value)}
              required
              autosize
              minRows={4}
            />
          </Grid.Col>

          {/* (7) Input Gambar (Edit) */}
          <Grid.Col span={12}>
            <FileInput
              label="Ganti Gambar Utama (Opsional)"
              placeholder="Pilih gambar baru..."
              value={file}
              onChange={setFile}
              icon={<IconUpload size={16} />}
              accept="image/*"
            />
            {/* Tampilkan gambar lama jika ada */}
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
          Simpan Perubahan
        </Button>
      </form>
    </Modal>
  );
}

export default EditPengumumanModal;