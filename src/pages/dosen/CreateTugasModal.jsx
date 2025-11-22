import { API, ASSETS_URL } from '../../config/api';
import React, { useState } from 'react';
import { 
  Modal, Button, TextInput, Alert, LoadingOverlay, 
  Textarea, Group, FileInput, Grid, Text
} from '@mantine/core';
import { DatePickerInput, TimeInput } from '@mantine/dates';
import { IconAlertCircle, IconUpload, IconFileCheck } from '@tabler/icons-react';
import axios from 'axios';

const initialFormState = {
  judul: '',
  instruksi: '',
  tanggal_deadline: null,
  waktu_deadline: '',
};

function CreateTugasModal({ opened, close, kelasId, onCreated }) {
  const [formData, setFormData] = useState(initialFormState);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (selectedFile) => {
    setFile(selectedFile);
    setError(null);
    
    // Validasi file size di frontend (max 10MB)
    if (selectedFile && selectedFile.size > 10 * 1024 * 1024) {
      setError('File terlalu besar. Maksimal 10MB.');
      setFile(null);
      return;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { judul, tanggal_deadline, waktu_deadline } = formData;

    // Validasi form
    if (!judul.trim()) {
      setError("Judul tugas wajib diisi.");
      setLoading(false);
      return;
    }

    if (!tanggal_deadline) {
      setError("Tanggal deadline wajib dipilih.");
      setLoading(false);
      return;
    }

    if (!waktu_deadline) {
      setError("Waktu deadline wajib diisi.");
      setLoading(false);
      return;
    }

    // Validasi file type jika ada file
    if (file) {
      const allowedTypes = ['.pdf', '.doc', '.docx'];
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      if (!allowedTypes.includes(fileExtension)) {
        setError('Format file tidak didukung. Hanya PDF, DOC, DOCX.');
        setLoading(false);
        return;
      }
    }

    try {
      const token = localStorage.getItem('userToken');
      const data = new FormData();
      
      // Handle tanggal deadline (bisa Date object atau string)
      let deadlineDate;
      if (tanggal_deadline instanceof Date) {
        deadlineDate = tanggal_deadline.toISOString().split('T')[0];
      } else if (typeof tanggal_deadline === 'string') {
        deadlineDate = tanggal_deadline;
      } else {
        throw new Error('Format tanggal tidak valid');
      }

      const deadlineDateTime = `${deadlineDate} ${waktu_deadline}:00`;

      data.append('kelas_id', kelasId);
      data.append('judul', judul.trim());
      data.append('instruksi', formData.instruksi.trim());
      data.append('tanggal_deadline', deadlineDateTime);

      if (file) {
        data.append('file_lampiran', file);
      }

      const response = await axios.post(API.TUGAS.CREATE, data, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
        timeout: 30000 // 30 detik timeout
      });

      console.log('✅ Tugas berhasil dibuat:', response.data);
      
      // Reset form dan close modal
      setFormData(initialFormState);
      setFile(null);
      setLoading(false);
      
      // Panggil callback dan close modal
      onCreated();
      close();

    } catch (err) {
      console.error('❌ Error buat tugas:', err);
      
      let errorMessage = 'Gagal membuat tugas. ';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.code === 'ECONNABORTED') {
        errorMessage = 'Timeout: Upload terlalu lama. Coba file yang lebih kecil.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData(initialFormState);
    setFile(null);
    setError(null);
    close();
  };

  return (
    <Modal 
      opened={opened} 
      onClose={handleClose} 
      title="Buat Tugas Baru" 
      centered 
      size="lg"
    >
      <LoadingOverlay visible={loading} />
      
      <form onSubmit={handleSubmit}>
        <TextInput
          label="Judul Tugas"
          placeholder="cth: Tugas Akhir Modul 1 - Aljabar Linear"
          value={formData.judul}
          onChange={(e) => handleChange('judul', e.currentTarget.value)}
          required
          withAsterisk
        />
        
        <Textarea
          label="Instruksi Tugas"
          placeholder="Jelaskan detail tugas, kriteria penilaian, dan ketentuan lainnya..."
          value={formData.instruksi}
          onChange={(e) => handleChange('instruksi', e.currentTarget.value)}
          mt="md"
          autosize
          minRows={3}
        />

        <Grid mt="md">
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <DatePickerInput
              label="Batas Akhir (Tanggal)"
              placeholder="Pilih tanggal"
              value={formData.tanggal_deadline}
              onChange={(date) => handleChange('tanggal_deadline', date)}
              minDate={new Date()}
              required
              withAsterisk
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TimeInput
              label="Batas Akhir (Jam)"
              placeholder="cth: 23:59"
              value={formData.waktu_deadline}
              onChange={(e) => handleChange('waktu_deadline', e.currentTarget.value)}
              required
              withAsterisk
            />
          </Grid.Col>
        </Grid>

        <FileInput
          label="Lampiran Soal (Opsional)"
          description="PDF, DOC, DOCX (Maksimal 10MB)"
          placeholder="Tambahkan file soal/contoh"
          value={file}
          onChange={handleFileChange}
          icon={<IconUpload size={16} />}
          accept=".pdf,.doc,.docx"
          mt="md"
          error={file && file.size > 10 * 1024 * 1024 ? 'File terlalu besar' : null}
        />

        {file && (
          <Text size="sm" c="green" mt="xs">
            <IconFileCheck size={14} style={{ marginRight: 5 }} />
            {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </Text>
        )}

        {error && (
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            title="Error!" 
            color="red" 
            mt="md"
            withCloseButton
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        )}

        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={handleClose} disabled={loading}>
            Batal
          </Button>
          <Button 
            type="submit" 
            color="green" 
            loading={loading}
            leftSection={<IconUpload size={16}/>}
            disabled={!formData.judul.trim() || !formData.tanggal_deadline || !formData.waktu_deadline}
          >
            Buat Tugas
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default CreateTugasModal;