import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  Table, Modal, TextInput, Textarea, Card, LoadingOverlay
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconArrowBack, IconFileDownload, IconPencil } from '@tabler/icons-react';
import axios from 'axios';

function TugasSubmissionsPage() {
  const { tugasId, kelasId } = useParams(); 

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Nilai
  const [nilaiModalOpened, { open: openNilaiModal, close: closeNilaiModal }] = useDisclosure(false);
  const [submissionToGrade, setSubmissionToGrade] = useState(null);
  const [nilai, setNilai] = useState('');
  const [catatanDosen, setCatatanDosen] = useState('');
  const [loadingGrade, setLoadingGrade] = useState(false);

  const fetchSubmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.TUGAS.GET_SUBMISSIONS}?tugas_id=${tugasId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setSubmissions(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat daftar submisi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tugasId) {
      fetchSubmissions();
    }
  }, [tugasId]);

  const showNilaiModal = (submission) => {
    setSubmissionToGrade(submission);
    setNilai(submission.nilai || '');
    setCatatanDosen(submission.catatan_dosen || '');
    openNilaiModal();
  };

  const handleSubmitNilai = async (e) => {
    e.preventDefault();
    
    // Validasi input
    if (!nilai.trim()) {
      setError('Nilai tidak boleh kosong');
      return;
    }

    setLoadingGrade(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('userToken');

      const response = await axios.post(API.TUGAS.GIVE_NILAI, 
        {
          pengumpulan_id: submissionToGrade.pengumpulan_id,
          nilai: nilai.trim(),
          catatan_dosen: catatanDosen.trim(),
        },
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          } 
        }
      );

      if (response.data.message) {
        // Success
        setLoadingGrade(false);
        closeNilaiModal();
        fetchSubmissions(); // Refresh data
        setNilai('');
        setCatatanDosen('');
        setSubmissionToGrade(null);
      }

    } catch (err) {
      console.error('Error giving nilai:', err);
      setError(err.response?.data?.message || 'Gagal menyimpan nilai.');
      setLoadingGrade(false);
    }
  };

  const handleCloseModal = () => {
    closeNilaiModal();
    setNilai('');
    setCatatanDosen('');
    setSubmissionToGrade(null);
    setError(null);
  };

  if (loading) return (
    <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
      <Loader size="lg" />
    </Box>
  );

  return (
    <Box p="md">
      {/* Modal Beri Nilai */}
      <Modal 
        opened={nilaiModalOpened} 
        onClose={handleCloseModal} 
        title={`Beri Nilai: ${submissionToGrade?.mahasiswa_nama || ''}`} 
        centered
        size="md"
      >
        <LoadingOverlay visible={loadingGrade} />
        <form onSubmit={handleSubmitNilai}>
          <TextInput
            label="Nilai"
            placeholder="Contoh: A, 90, B+, 85.5"
            value={nilai}
            onChange={(e) => setNilai(e.target.value)}
            required
            mb="md"
          />
          <Textarea
            label="Catatan/Feedback"
            placeholder="Berikan feedback untuk mahasiswa..."
            value={catatanDosen}
            onChange={(e) => setCatatanDosen(e.target.value)}
            autosize
            minRows={3}
            mb="md"
          />
          
          {error && (
            <Alert color="red" mb="md" title="Error">
              {error}
            </Alert>
          )}
          
          <Group justify="flex-end">
            <Button variant="default" onClick={handleCloseModal} disabled={loadingGrade}>
              Batal
            </Button>
            <Button type="submit" color="grape" loading={loadingGrade}>
              Simpan Nilai
            </Button>
          </Group>
        </form>
      </Modal>

      {/* Header */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Submisi Tugas</Title>
        <Button 
          component={Link} 
          to={`/dashboard/dosen/kelas/${kelasId}`}
          variant="light"
          leftSection={<IconArrowBack size={14}/>}
        >
          Kembali ke Kelas
        </Button>
      </Group>

      {error && (
        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error!" 
          color="red" 
          mb="md"
          withCloseButton
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      {/* Info Card */}
      <Card shadow="sm" p="md" mb="md" withBorder>
        <Text size="sm" c="dimmed">
          Total Submisi: <Badge color="blue" size="lg">{submissions.length}</Badge>
        </Text>
      </Card>

      {/* Tabel Submisi */}
      <Card shadow="sm" withBorder>
        <LoadingOverlay visible={loading} />
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>NIM</Table.Th>
              <Table.Th>Nama Mahasiswa</Table.Th>
              <Table.Th>Tanggal Submit</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Nilai</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {submissions.length > 0 ? (
              submissions.map((sub) => (
                <Table.Tr key={sub.pengumpulan_id}>
                  <Table.Td>
                    <Text fw={500}>{sub.mahasiswa_nim}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text fw={500}>{sub.mahasiswa_nama}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {new Date(sub.tanggal_pengumpulan).toLocaleString('id-ID')}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={sub.status_kehadiran === 'telat' ? 'red' : 'green'}>
                      {sub.status_kehadiran === 'telat' ? 'Terlambat' : 'Tepat Waktu'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={sub.nilai ? 'blue' : 'gray'} size="lg">
                      {sub.nilai || 'Belum Dinilai'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <Button 
                        component="a"
                        href={`${ASSETS_URL}/${sub.file_path}`} 
                        target="_blank"
                        variant="light"
                        color="green"
                        size="xs"
                        leftSection={<IconFileDownload size={14} />}
                      >
                        Unduh
                      </Button>
                      <Button 
                        variant="light" 
                        color="grape"
                        size="xs"
                        leftSection={<IconPencil size={14}/>}
                        onClick={() => showNilaiModal(sub)}
                      >
                        Beri Nilai
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={6} style={{ textAlign: 'center' }}>
                  <Text c="dimmed" py="xl">
                    Belum ada submisi untuk tugas ini.
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Card>
    </Box>
  );
}

export default TugasSubmissionsPage;