import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Box, Badge,
  Modal, LoadingOverlay 
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconCheck, IconX, IconFileDownload } from '@tabler/icons-react';
import axios from 'axios';

function RepositoryManagementPage() {
  const [repoList, setRepoList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Modal Verifikasi
  const [verifModalOpened, { open: openVerifModal, close: closeVerifModal }] = useDisclosure(false);
  const [submissionToVerif, setSubmissionToVerif] = useState(null);
  const [loadingVerif, setLoadingVerif] = useState(false);

  // Fungsi fetch data
  const fetchRepository = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.REPOSITORY.GET_ADMIN, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setRepoList(response.data);
    } catch (err) {
      console.error("Gagal fetch repository:", err);
      setError('Gagal mengambil data repository dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepository();
  }, []);

  // --- Handlers ---
  const handleVerifikasi = (submission, status) => {
    setSubmissionToVerif({ ...submission, status_baru: status });
    openVerifModal();
  };

  const executeVerifikasi = async () => {
    if (!submissionToVerif) return;
    setLoadingVerif(true);
    setError(null);

    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.REPOSITORY.VERIFIKASI, 
        {
          repository_id: submissionToVerif.repository_id,
          status_baru: submissionToVerif.status_baru
        }, 
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      setLoadingVerif(false);
      closeVerifModal();
      await fetchRepository(); // Refresh tabel
      setSubmissionToVerif(null);

    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan verifikasi.');
      setLoadingVerif(false);
    }
  };

  const getColor = (status) => {
    if (status === 'approved') return 'green';
    if (status === 'rejected') return 'red';
    return 'yellow';
  };

  if (loading && repoList.length === 0) return <Loader />;

  return (
    <div>
      {/* Modal Konfirmasi Verifikasi */}
      <Modal 
        opened={verifModalOpened} 
        onClose={closeVerifModal} 
        title={`Verifikasi Karya: ${submissionToVerif?.status_baru}`} 
        centered
      >
        <LoadingOverlay visible={loadingVerif} />
        <Text>
          Anda akan mengubah status karya **"{submissionToVerif?.judul}"** menjadi **{submissionToVerif?.status_baru}**. Lanjutkan?
        </Text>

        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={closeVerifModal}>Batal</Button>
          <Button 
            color={submissionToVerif?.status_baru === 'approved' ? 'green' : 'red'}
            onClick={executeVerifikasi}
            loading={loadingVerif}
          >
            Ya, {submissionToVerif?.status_baru}
          </Button>
        </Group>
      </Modal>

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Repository Penelitian</Title>
        <Text c="dimmed">{repoList.filter(r => r.status === 'pending').length} Submisi Menunggu</Text>
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}

      <Box style={{ position: 'relative' }}>
        <LoadingOverlay visible={loading} overlayProps={{ blur: 1 }} />
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Judul & Tipe</Table.Th>
              <Table.Th>Penulis</Table.Th>
              <Table.Th>Prodi / Tahun</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>File</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {repoList.length > 0 ? (
              repoList.map((repo) => (
                <Table.Tr key={repo.repository_id}>
                  <Table.Td>
                    <Text fw={500}>{repo.judul}</Text>
                    <Text size="xs" c="dimmed">({repo.tipe_karya})</Text>
                  </Table.Td>
                  <Table.Td>{repo.author_nama}</Table.Td>
                  <Table.Td>{repo.nama_prodi} / {repo.tahun}</Table.Td>
                  <Table.Td>
                    <Badge color={getColor(repo.status)}>{repo.status}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button
                      component="a"
                      href={`${ASSETS_URL}/${repo.file_path}`} 
                      target="_blank"
                      variant="light"
                      color="blue"
                      size="xs"
                      leftSection={<IconFileDownload size={14} />}
                    >
                      Lihat
                    </Button>
                  </Table.Td>
                  <Table.Td>
                    {repo.status === 'pending' ? (
                      <Group gap="xs">
                        <Button 
                          color="green" 
                          size="xs"
                          onClick={() => handleVerifikasi(repo, 'approved')}
                        >
                          <IconCheck size={14} />
                        </Button>
                        <Button 
                          color="red" 
                          size="xs"
                          onClick={() => handleVerifikasi(repo, 'rejected')}
                        >
                          <IconX size={14} />
                        </Button>
                      </Group>
                    ) : (
                      <Text size="xs" c="dimmed">{repo.status} (by Admin)</Text>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={6} align="center">
                  <Text c="dimmed">Belum ada karya ilmiah yang diunggah.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default RepositoryManagementPage;