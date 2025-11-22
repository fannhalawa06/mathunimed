import { API, ASSETS_URL } from '../../config/api';
import React, { useState } from 'react';
import { 
  Modal, Button, Alert, LoadingOverlay, 
  FileInput, Text, Group, Notification
} from '@mantine/core';
import { IconAlertCircle, IconUpload, IconCheck } from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import axios from 'axios';

function SubmitTugasModal({ opened, close, tugas, onSubmitted }) {
  
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successOpened, { open: showSuccess, close: hideSuccess }] = useDisclosure(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    if (!file) {
        setError("Wajib melampirkan file jawaban.");
        setLoading(false);
        return;
    }
    
    // Validasi ukuran file client-side (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran file terlalu besar. Maksimal 10MB.");
      setLoading(false);
      return;
    }

    // Membuat FormData untuk mengirim file
    const data = new FormData();
    data.append('tugas_id', tugas.tugas_id);
    data.append('file_jawaban', file);

    try {
      const token = localStorage.getItem('userToken');
      
      // Panggilan API POST dengan header 'multipart/form-data'
      await axios.post(API.TUGAS.SUBMIT, data, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data' 
        }
      });
      
      setLoading(false);
      onSubmitted(); // Refresh list tugas
      showSuccess(); // Tampilkan notifikasi sukses
      
      // Auto close modal setelah 2 detik
      setTimeout(() => {
        close();
        setFile(null); // Reset file
        hideSuccess(); // Sembunyikan notifikasi
      }, 2000);

    } catch (err) {
      console.error("Gagal mengunggah jawaban:", err);
      setError(err.response?.data?.message || 'Gagal mengunggah jawaban. Pastikan file tidak terlalu besar.');
      setLoading(false);
    }
  };

  if (!tugas) return null;

  return (
    <>
      {/* Modal Unggah Tugas */}
      <Modal opened={opened} onClose={close} title={`Unggah Jawaban: ${tugas.judul}`} centered>
        <LoadingOverlay visible={loading} />
        
        {/* Notifikasi Sukses di dalam Modal */}
        {successOpened && (
          <Notification 
            icon={<IconCheck size="1.2rem" />} 
            color="teal" 
            title="Sukses!" 
            mb="md"
            withCloseButton={false}
          >
            Tugas berhasil diunggah
          </Notification>
        )}
        
        <form onSubmit={handleSubmit}>
          <Text size="sm" mb="md">
            Batas Akhir: <strong>{new Date(tugas.tanggal_deadline).toLocaleString('id-ID')}</strong>
          </Text>
          
          {tugas.pengumpulan_id && (
            <Alert color="orange" mb="md" variant="light">
              Anda sudah mengunggah jawaban. Unggahan baru akan <strong>menimpa</strong> file yang lama.
            </Alert>
          )}
          
          <FileInput
            label="Pilih File Jawaban Anda"
            description="Maksimal 10MB (PDF, DOC, DOCX, dll.)"
            placeholder="Klik untuk memilih file"
            value={file}
            onChange={setFile}
            icon={<IconUpload size={16} />}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.rar,.txt,.jpg,.jpeg,.png,.gif"
            required
            mt="md"
          />
          
          {file && (
            <Text size="sm" color="dimmed" mt={5}>
              File terpilih: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
            </Text>
          )}
          
          {error && (
            <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
              {error}
            </Alert>
          )}
          
          <Group justify="flex-end" mt="xl">
            <Button variant="default" onClick={close} disabled={loading}>
              Batal
            </Button>
            <Button 
              type="submit" 
              color="green" 
              loading={loading}
              leftSection={!loading && <IconUpload size={16}/>}
            >
              {tugas.pengumpulan_id ? 'Unggah Revisi' : 'Unggah Jawaban'}
            </Button>
          </Group>
        </form>
      </Modal>
    </>
  );
}

export default SubmitTugasModal;