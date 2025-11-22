import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  Paper, ThemeIcon, Stack, Textarea, LoadingOverlay, ActionIcon, Tooltip
} from '@mantine/core';
import { modals } from '@mantine/modals'; // (1) Import Modals
import { IconAlertCircle, IconArrowBack, IconMessageCircle, IconSend, IconTrash } from '@tabler/icons-react';
import axios from 'axios';

// Fungsi helper untuk mendapatkan data user
const getUserData = () => {
    const userString = localStorage.getItem('userData');
    return userString ? JSON.parse(userString) : null;
};

function ForumThreadPage() {
  const { threadId } = useParams(); 

  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newReply, setNewReply] = useState("");
  const [loadingReply, setLoadingReply] = useState(false);
  const [user, setUser] = useState(null);

  const intervalRef = useRef(null); // Ref for auto-refresh

  // Fungsi fetch data
  const fetchReplies = async () => {
    // (Jangan set loading true saat auto-refresh, agar tidak berkedip)
    // setLoading(true); 
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.FORUM.GET_REPLIES}?thread_id=${threadId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setReplies(response.data);
    } catch (err) {
      console.error("Gagal fetch balasan:", err);
      setError(err.response?.data?.message || 'Gagal mengambil data balasan.');
      clearInterval(intervalRef.current); // Stop refresh jika error
    } finally {
      setLoading(false);
    }
  };

  // (3) UseEffect untuk Auto-Refresh (Real-time)
  useEffect(() => {
    setUser(getUserData());
    fetchReplies(); // Panggil sekali di awal

    // Panggil setiap 10 detik
    intervalRef.current = setInterval(fetchReplies, 10000); 

    // Bersihkan interval saat halaman ditutup
    return () => clearInterval(intervalRef.current); 
  }, [threadId]); 

  // Fungsi kirim balasan
  const handleSendReply = async () => {
    if (!newReply) return;

    setLoadingReply(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.FORUM.CREATE_REPLY, 
        { thread_id: threadId, isi_balasan: newReply },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setNewReply(""); 
      fetchReplies(); // (4) Langsung refresh setelah kirim (tidak nunggu 10 detik)
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengirim balasan.');
    } finally {
      setLoadingReply(false);
    }
  };

  // (5) Fungsi Hapus Balasan
  const handleDeleteReply = (reply) => {
     modals.openConfirmModal({
      title: 'Hapus Balasan?',
      centered: true,
      children: (
        <Text size="sm">
          Anda yakin ingin menghapus balasan ini: **"{reply.isi_balasan.substring(0, 50)}..."**?
        </Text>
      ),
      labels: { confirm: 'Ya, Hapus', cancel: 'Batal' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('userToken');
          await axios.post(API.FORUM.DELETE_REPLY, { reply_id: reply.reply_id }, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          fetchReplies(); // Refresh list
        } catch (err) {
          setError(err.response?.data?.message || 'Gagal menghapus balasan.');
        }
      },
    });
  };

  if (loading) return <Loader />;

  return (
    <Box>
      <Button 
        component={Link} 
        to={-1} // Kembali ke halaman sebelumnya
        variant="light"
        leftSection={<IconArrowBack size={14}/>}
        mb="md"
      >
        Kembali ke Daftar Topik
      </Button>

      <Title order={2} mb="lg">Diskusi Topik (ID: {threadId})</Title>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}

      {/* Daftar Balasan */}
      <Stack gap="md" mb="xl">
        {replies.length > 0 ? (
          replies.map((reply) => (
            <Paper key={reply.reply_id} withBorder p="md" radius="md" shadow="xs">
              <Group justify="space-between">
                <Group>
                  <ThemeIcon 
                    variant="light" 
                    color={reply.author_role === 'dosen' ? 'grape' : 'blue'}
                  >
                    <IconMessageCircle size={20} />
                  </ThemeIcon>
                  <Box>
                    <Text fw={700}>{reply.author_nama}</Text>
                    <Text size="xs" c="dimmed">
                      {reply.author_role} | {new Date(reply.tanggal_balasan).toLocaleString('id-ID')}
                    </Text>
                  </Box>
                </Group>

                {/* (6) Tombol Hapus Balasan */}
                {/* (Muncul jika user adalah Dosen ATAU user adalah Pemilik) */}
                {(user?.role === 'dosen' || user?.nama === reply.author_nama) && (
                   <Tooltip label="Hapus Balasan">
                    <ActionIcon 
                      color="red" 
                      variant="light"
                      onClick={() => handleDeleteReply(reply)}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </Group>
              <Text mt="sm" pl={46}>
                {reply.isi_balasan}
              </Text>
            </Paper>
          ))
        ) : (
          !loading && (
            <Text c="dimmed">Belum ada balasan di topik ini. Jadilah yang pertama!</Text>
          )
        )}
      </Stack>

      {/* Form Kirim Balasan */}
      <Box pos="relative">
        <LoadingOverlay visible={loadingReply} />
        <Textarea
          label="Tulis Balasan Anda"
          placeholder="Ketik balasan Anda di sini..."
          value={newReply}
          onChange={(e) => setNewReply(e.currentTarget.value)}
          autosize
          minRows={3}
        />
        <Button 
          mt="md" 
          onClick={handleSendReply} 
          loading={loadingReply}
          disabled={!newReply}
          leftSection={<IconSend size={16} />}
        >
          Kirim Balasan
        </Button>
      </Box>
    </Box>
  );
}

export default ForumThreadPage;