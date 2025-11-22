import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Modal, Button, TextInput, Alert, LoadingOverlay, 
  Textarea, Group, FileInput, Image, Box, Text, Grid,
  Select
} from '@mantine/core';
import { IconAlertCircle, IconUpload, IconWorld } from '@tabler/icons-react';
import axios from 'axios';

// Data Jabatan Dosen (bisa kamu lengkapi)
const jabatanDosen = [
  'Asisten Ahli', 
  'Lektor', 
  'Lektor Kepala', 
  'Guru Besar'
];

function EditProfilDosenModal({ opened, close, dosen, onUpdated }) {

  const [formData, setFormData] = useState({
    jabatan: '',
    ahli_bidang: '',
    link_sinta: '',
    link_google_scholar: ''
  });
  const [file, setFile] = useState(null); // File baru
  const [gambarLama, setGambarLama] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Isi form saat modal dibuka
  useEffect(() => {
    if (dosen) {
      setFormData({
        jabatan: dosen.jabatan || '',
        ahli_bidang: dosen.ahli_bidang || '',
        link_sinta: dosen.link_sinta || '',
        link_google_scholar: dosen.link_google_scholar || '',
      });
      setGambarLama(dosen.foto_path);
      setFile(null);
      setError(null);
    }
  }, [dosen, opened]);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle Submit (Pakai FormData)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const data = new FormData();
    data.append('user_id', dosen.user_id);
    data.append('jabatan', formData.jabatan);
    data.append('ahli_bidang', formData.ahli_bidang);
    data.append('link_sinta', formData.link_sinta);
    data.append('link_google_scholar', formData.link_google_scholar);
    if (file) {
      data.append('foto_dosen', file); // 'foto_dosen' sesuai $_FILES
    }

    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.USERS.UPDATE_DOSEN_PROFILE, data, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setLoading(false);
      onUpdated(); // Refresh tabel di belakang
      close(); 

    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan perubahan.');
      setLoading(false);
    }
  };

  if (!dosen) return null;

  return (
    <Modal opened={opened} onClose={close} title={`Edit Profil Dosen: ${dosen?.nama_lengkap}`} size="lg" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Grid>
            <Grid.Col span={6}>
                <Select
                  label="Jabatan Fungsional"
                  placeholder="Pilih jabatan"
                  value={formData.jabatan}
                  onChange={(value) => handleChange('jabatan', value)}
                  data={jabatanDosen}
                  searchable
                  creatable
                />
            </Grid.Col>
            <Grid.Col span={6}>
                <TextInput
                  label="Bidang Keahlian"
                  placeholder="cth: Data Mining, Aljabar..."
                  value={formData.ahli_bidang}
                  onChange={(e) => handleChange('ahli_bidang', e.currentTarget.value)}
                />
            </Grid.Col>
            <Grid.Col span={6}>
                <TextInput
                  label="Link SINTA"
                  placeholder="https://sinta.kemdikbud.go.id/..."
                  value={formData.link_sinta}
                  onChange={(e) => handleChange('link_sinta', e.currentTarget.value)}
                  leftSection={<IconWorld size={16} />}
                />
            </Grid.Col>
            <Grid.Col span={6}>
                <TextInput
                  label="Link Google Scholar"
                  placeholder="https://scholar.google.com/..."
                  value={formData.link_google_scholar}
                  onChange={(e) => handleChange('link_google_scholar', e.currentTarget.value)}
                  leftSection={<IconWorld size={16} />}
                />
            </Grid.Col>
            <Grid.Col span={12}>
                <FileInput
                  label="Ganti Foto Profil (Opsional)"
                  placeholder="Pilih foto..."
                  value={file}
                  onChange={setFile}
                  icon={<IconUpload size={16} />}
                  accept="image/*"
                />
                {!file && gambarLama && (
                  <Box mt="xs">
                    <Text size="xs" c="dimmed" mb={4}>Foto saat ini:</Text>
                    <Image
                      src={`${ASSETS_URL}/${gambarLama}`}
                      height={100}
                      w="auto"
                      radius="sm"
                      alt="Foto lama"
                    />
                  </Box>
                )}
            </Grid.Col>
        </Grid>

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={close}>Batal</Button>
          <Button type="submit" color="green" loading={loading}>
            Simpan Profil Dosen
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default EditProfilDosenModal;