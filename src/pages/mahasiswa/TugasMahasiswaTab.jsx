import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Alert, Loader, Button, Group, Title, 
  Table, Badge, Tooltip 
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconUpload, IconFileDownload, IconClock } from '@tabler/icons-react';
import axios from 'axios';

import SubmitTugasModal from './SubmitTugasModal'; // <-- (1) Pastikan ini di-import

function TugasMahasiswaTab({ kelasId }) {
  const [tugasList, setTugasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [submitModalOpened, { open: openSubmitModal, close: closeSubmitModal }] = useDisclosure(false);
  const [tugasToSubmit, setTugasToSubmit] = useState(null); // <-- (2) State untuk menampung tugas

  const fetchTugas = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.TUGAS.GET_BY_KELAS}?kelas_id=${kelasId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setTugasList(response.data);
    } catch (err) {
      console.error("Error fetching tugas:", err);
      setError(err.response?.data?.message || 'Gagal memuat daftar tugas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTugas();
  }, [kelasId]);
  
  const handleSubmitted = () => fetchTugas();
  
  // Fungsi helper
  const getSubmitStatus = (tugas) => {
    const dl = new Date(tugas.tanggal_deadline);
    const now = new Date();
    const deadlineLewat = now > dl;
    
    if (tugas.pengumpulan_id) {
      if (tugas.status_kehadiran === 'telat') return { color: 'orange', text: 'Dikumpul Terlambat' };
      return { color: 'green', text: 'Telah Dikumpul' };
    }
    
    if (deadlineLewat) {
      return { color: 'red', text: 'Terlewat / Belum Dikumpul' };
    }
    
    return { color: 'blue', text: 'Belum Dikumpul' };
  };

  const isDeadlineLewat = (deadline) => new Date() > new Date(deadline);

  // Handler saat klik tombol Unggah/Revisi
  const handleUnggahClick = (tugas) => {
      setTugasToSubmit(tugas);
      openSubmitModal();
  };

  if (loading) return <Loader />;
  
  return (
    <Box>
      {/* Modal Submit Jawaban */}
      {tugasToSubmit && (
        <SubmitTugasModal 
          opened={submitModalOpened}
          close={closeSubmitModal}
          tugas={tugasToSubmit}
          onSubmitted={handleSubmitted}
        />
      )}
      
      <Title order={4} mb="lg">Daftar Tugas Anda</Title>
      
      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
          {error}
        </Alert>
      )}
      
      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Judul Tugas</Table.Th>
            <Table.Th>Batas Akhir</Table.Th>
            <Table.Th>Status Submit</Table.Th>
            <Table.Th>Nilai</Table.Th>
            <Table.Th>Aksi</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {tugasList.length > 0 ? (
            tugasList.map((tugas) => {
              const status = getSubmitStatus(tugas);
              const deadlineLewat = isDeadlineLewat(tugas.tanggal_deadline);
              
              return (
                <Table.Tr key={tugas.tugas_id}>
                  <Table.Td>
                    <Text fw={500}>{tugas.judul}</Text>
                    <Text size="xs" c="dimmed">{tugas.instruksi}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Group gap={4}>
                        {deadlineLewat && <IconClock size={14} color="red" />}
                        {new Date(tugas.tanggal_deadline).toLocaleString('id-ID')}
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={status.color}>{status.text}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={tugas.nilai ? 'blue' : 'gray'} variant="light">
                        {tugas.nilai || 'Belum Dinilai'}
                    </Badge>
                    {tugas.catatan_dosen && (
                        <Tooltip label={tugas.catatan_dosen} position="right">
                            <Text size="xs" c="dimmed" style={{ cursor: 'pointer' }}> (Lihat Feedback)</Text>
                        </Tooltip>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                        {/* Tombol Unduh File Soal */}
                        {tugas.file_lampiran && (
                            <Button size="xs" variant="light" component="a" href={`${ASSETS_URL}/${tugas.file_lampiran}`} target="_blank">Soal</Button>
                        )}
                        
                        {/* Tombol Unduh File Jawaban */}
                        {tugas.file_jawaban && (
                            <Button size="xs" variant="light" color="blue" component="a" href={`${ASSETS_URL}/${tugas.file_jawaban}`} target="_blank">Jawaban Saya</Button>
                        )}

                        {/* Tombol Unggah/Revisi Jawaban */}
                        {/* Hanya tampil jika belum melewati deadline ATAU sudah pernah submit (untuk revisi) */}
                        {(!deadlineLewat || tugas.pengumpulan_id) && (
                            <Button 
                              variant="filled" 
                              color="green"
                              size="xs"
                              leftSection={<IconUpload size={14}/>}
                              onClick={() => handleUnggahClick(tugas)} // <-- PANGGIL MODAL
                            >
                              {tugas.pengumpulan_id ? 'Revisi/Unggah Ulang' : 'Unggah Jawaban'}
                            </Button>
                        )}
                        
                    </Group>
                  </Table.Td>
                </Table.Tr>
              );
            })
          ) : (
            <Table.Tr>
              <Table.Td colSpan={5} align="center">
                <Text c="dimmed">Belum ada tugas yang diberikan di kelas ini.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Box>
  );
}

export default TugasMahasiswaTab;