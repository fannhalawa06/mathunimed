import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Alert, Loader, Button, Group, Title, 
  Paper, ThemeIcon, Stack, ActionIcon, Tooltip
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconPlus, IconMessageDots, IconTrash } from '@tabler/icons-react';
import { modals } from '@mantine/modals'; // (1) Import Mantine Modals
import axios from 'axios';
import { Link } from 'react-router-dom';

// Import modal (yang ada di folder 'dosen')
import CreateThreadModal from '../dosen/CreateThreadModal';

// Fungsi helper untuk mendapatkan data user
const getUserData = () => {
    const userString = localStorage.getItem('userData');
    return userString ? JSON.parse(userString) : null;
};

function ForumTab({ kelasId }) {
  const [threadList, setThreadList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  const [createModalOpened, { open: openCreateModal, close: closeCreateModal }] = useDisclosure(false);

  // Fungsi fetch data
  const fetchThreads = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.FORUM.GET_THREADS}?kelas_id=${kelasId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setThreadList(response.data);
    } catch (err) {
      console.error("Error fetching threads:", err);
      setError(err.response?.data?.message || 'Gagal memuat topik forum.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setUser(getUserData());
    fetchThreads();
  }, [kelasId]);

  const handleThreadCreated = () => fetchThreads();

  // (3) Fungsi Hapus Topik
  const handleDeleteThread = (thread) => {
    modals.openConfirmModal({
      title: 'Hapus Topik Diskusi?',
      centered: true,
      children: (
        <Text size="sm">
          Anda yakin ingin menghapus topik: **"{thread.judul}"**?
          <Text c="red" fw={700} mt="sm">Semua balasan di dalamnya juga akan terhapus permanen.</Text>
        </Text>
      ),
      labels: { confirm: 'Ya, Hapus Topik', cancel: 'Batal' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('userToken');
          await axios.post(API.FORUM.DELETE_THREAD, { thread_id: thread.thread_id }, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          fetchThreads(); // Refresh list
        } catch (err) {
          setError(err.response?.data?.message || 'Gagal menghapus topik.');
        }
      },
    });
  };

  if (loading) return <Loader />;

  return (
    <Box>
      {/* Modal Buat Topik (HANYA UNTUK DOSEN) */}
      {user?.role === 'dosen' && (
        <CreateThreadModal
          opened={createModalOpened}
          close={closeCreateModal}
          kelasId={kelasId}
          onCreated={handleThreadCreated}
        />
      )}

      <Group justify="space-between" mb="lg">
        <Title order={4}>Topik Diskusi Kelas</Title>
        {user?.role === 'dosen' && (
          <Button color="blue" onClick={openCreateModal} leftSection={<IconPlus size={16}/>}>
            Buat Topik Baru
          </Button>
        )}
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
          {error}
        </Alert>
      )}

      <Stack gap="md">
        {threadList.length > 0 ? (
          threadList.map((thread) => (
            <Paper key={thread.thread_id} withBorder p="md" radius="md" shadow="xs">
              <Group justify="space-between">
                {/* Link Utama */}
                <Group 
                  component={Link} 
                  to={`/dashboard/forum/thread/${thread.thread_id}`}
                  style={{ textDecoration: 'none', flex: 1 }}
                >
                  <ThemeIcon size="lg" variant="light" color="blue">
                    <IconMessageDots size={24} />
                  </ThemeIcon>
                  <Box style={{ flex: 1 }}>
                    <Text fw={700}>{thread.judul}</Text>
                    <Text size="xs" c="dimmed">
                      Oleh: {thread.author_nama} | {new Date(thread.tanggal_posting).toLocaleString('id-ID')}
                    </Text>
                  </Box>
                </Group>

                {/* (4) Tombol Hapus (Hanya untuk Dosen Pembuat) */}
                {user?.role === 'dosen' && user?.nama === thread.author_nama && (
                  <Tooltip label="Hapus Topik">
                    <ActionIcon 
                      color="red" 
                      variant="light"
                      onClick={() => handleDeleteThread(thread)}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </Group>
            </Paper>
          ))
        ) : (
          <Text c="dimmed">Belum ada topik diskusi di kelas ini.</Text>
        )}
      </Stack>
    </Box>
  );
}

export default ForumTab;