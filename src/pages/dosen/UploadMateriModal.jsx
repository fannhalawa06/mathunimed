import { API, ASSETS_URL } from '../../config/api';
import React, { useState } from 'react';
import { 
  Modal, Button, TextInput, Alert, LoadingOverlay, 
  Textarea, Group, FileInput, Text
} from '@mantine/core';
import { IconAlertCircle, IconUpload, IconFileCheck } from '@tabler/icons-react';
import axios from 'axios';

const initialFormState = {
  judul: '',
  deskripsi: '',
};

function UploadMateriModal({ opened, close, kelasId, onUploaded }) {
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
    
    // Validasi file size di frontend juga
    if (selectedFile && selectedFile.size > 10 * 1024 * 1024) { // 10MB
      setError('File terlalu besar. Maksimal 10MB.');
      setFile(null);
      return;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validasi form
    if (!formData.judul.trim()) {
      setError("Judul materi wajib diisi.");
      setLoading(false);
      return;
    }

    if (!file) {
      setError("File materi wajib dilampirkan.");
      setLoading(false);
      return;
    }

    // Validasi file type
    const allowedTypes = ['.pdf', '.ppt', '.pptx', '.doc', '.docx', '.txt'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowedTypes.includes(fileExtension)) {
      setError('Format file tidak didukung. Hanya PDF, PPT, DOC, TXT.');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('userToken');
      const data = new FormData();
      data.append('kelas_id', kelasId);
      data.append('judul', formData.judul.trim());
      data.append('deskripsi', formData.deskripsi.trim());
      data.append('file_materi', file);

      const response = await axios.post(API.MATERI.UPLOAD, data, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
        timeout: 30000 // 30 detik timeout
      });

      console.log('✅ Upload berhasil:', response.data);
      
      // Reset form dan close modal
      setFormData(initialFormState);
      setFile(null);
      setLoading(false);
      
      // Panggil callback dan close modal
      onUploaded();
      close();

    } catch (err) {
      console.error('❌ Upload error:', err);
      
      let errorMessage = 'Gagal mengunggah file. ';
      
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
      title="Unggah Materi Ajar" 
      centered
      size="lg"
    >
      <LoadingOverlay visible={loading} />
      
      <form onSubmit={handleSubmit}>
        <TextInput
          label="Judul Materi"
          placeholder="cth: Slide Pertemuan 1 - Konsep Dasar"
          value={formData.judul}
          onChange={(e) => handleChange('judul', e.currentTarget.value)}
          required
          withAsterisk
        />
        
        <Textarea
          label="Deskripsi"
          placeholder="Penjelasan singkat tentang materi ini..."
          value={formData.deskripsi}
          onChange={(e) => handleChange('deskripsi', e.currentTarget.value)}
          mt="md"
          autosize
          minRows={3}
        />
        
        <FileInput
          label="File Materi"
          description="PDF, PPT, DOC, TXT (Maksimal 10MB)"
          placeholder="Pilih file materi"
          value={file}
          onChange={handleFileChange}
          icon={<IconUpload size={16} />}
          accept=".pdf,.ppt,.pptx,.doc,.docx,.txt"
          required
          withAsterisk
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
            disabled={!formData.judul.trim() || !file}
          >
            Unggah Materi
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default UploadMateriModal;