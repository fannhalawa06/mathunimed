import { API, ASSETS_URL } from '../../config/api';
import React, { useState } from 'react';
import { 
  Modal, Button, TextInput, Alert, LoadingOverlay, 
  Textarea, Group 
} from '@mantine/core';
import { IconAlertCircle, IconPlus } from '@tabler/icons-react';
import axios from 'axios';

const initialFormState = {
  judul: '',
  isi_postingan: '',
};

function CreateThreadModal({ opened, close, kelasId, onCreated }) {

  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('userToken');

      await axios.post(API.FORUM.CREATE_THREAD, 
        {
          ...formData,
          kelas_id: kelasId
        }, 
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      setLoading(false);
      onCreated(); // Refresh list thread
      close(); 
      setFormData(initialFormState); // Reset form

    } catch (err) {
      setError(err.response?.data?.message || 'Gagal membuat topik baru.');
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title="Buat Topik Diskusi Baru" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <TextInput
          label="Judul Topik"
          placeholder="cth: Pertanyaan Kuis Minggu Depan"
          value={formData.judul}
          onChange={(e) => handleChange('judul', e.currentTarget.value)}
          required
        />
        <Textarea
          label="Isi Postingan (Opsional)"
          placeholder="Jelaskan detail topik diskusinya..."
          value={formData.isi_postingan}
          onChange={(e) => handleChange('isi_postingan', e.currentTarget.value)}
          mt="md"
          autosize
          minRows={3}
        />

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={close}>Batal</Button>
          <Button type="submit" color="blue" loading={loading} leftSection={<IconPlus size={16}/>}>
            Buat Topik
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default CreateThreadModal;