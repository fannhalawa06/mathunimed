import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, TextInput, Textarea, Alert, 
  LoadingOverlay, Group, Title 
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

function GiveNilaiModal({ opened, close, submission, onGraded }) {

  const [nilaiForm, setNilaiForm] = useState({ nilai: '', catatan_dosen: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Isi form dengan data submisi yang ada saat modal dibuka
  useEffect(() => {
    if (submission) {
      setNilaiForm({ 
        nilai: submission.nilai || '', 
        catatan_dosen: submission.catatan_dosen || '' 
      });
      setError(null);
    }
  }, [submission]);

  const handleChange = (name, value) => {
    setNilaiForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('userToken');

      await axios.post(API.TUGAS.GIVE_NILAI, 
        {
          pengumpulan_id: submission.pengumpulan_id,
          nilai: nilaiForm.nilai,
          catatan_dosen: nilaiForm.catatan_dosen,
        },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      setLoading(false);
      onGraded(); // Panggil fungsi refresh di parent
      close(); 

    } catch (err) {
      console.error("Gagal menyimpan nilai:", err);
      setError(err.response?.data?.message || 'Gagal menyimpan nilai.');
      setLoading(false);
    }
  };

  if (!submission) return null;

  return (
    <Modal 
      opened={opened} 
      onClose={close} 
      title={`Beri Nilai: ${submission.mahasiswa_nama}`} 
      centered
    >
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <TextInput
          label="Nilai"
          placeholder="A, 90, B+"
          value={nilaiForm.nilai}
          onChange={(e) => handleChange('nilai', e.currentTarget.value)}
          required
        />
        <Textarea
          label="Catatan/Feedback"
          placeholder="Berikan feedback untuk mahasiswa ini"
          value={nilaiForm.catatan_dosen}
          onChange={(e) => handleChange('catatan_dosen', e.currentTarget.value)}
          mt="md"
          autosize
        />

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={close}>Batal</Button>
          <Button type="submit" color="grape" loading={loading}>
            Simpan Nilai
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default GiveNilaiModal;