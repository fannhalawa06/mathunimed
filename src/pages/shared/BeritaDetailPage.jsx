import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  Image, Paper, Breadcrumbs, Anchor
} from '@mantine/core';
import { IconAlertCircle, IconArrowLeft } from '@tabler/icons-react';
import axios from 'axios';

function BeritaDetailPage() {
  const { pengumumanId } = useParams(); // (1) Ambil ID dari URL
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fungsi fetch data
  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('userToken');
        const response = await axios.get(`${API.PENGUMUMAN.GET_DETAILS}?id=${pengumumanId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setPost(response.data);
      } catch (err) {
        console.error("Gagal fetch post:", err);
        setError(err.response?.data?.message || 'Gagal mengambil data pengumuman.');
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [pengumumanId]); // [] = jalankan sekali

  if (loading) return <Loader />;

  if (error) {
    return (
      <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
        {error}
      </Alert>
    );
  }

  if (!post) {
    return <Alert color="yellow">Pengumuman tidak ditemukan.</Alert>
  }

  return (
    <Box>
      <Breadcrumbs mb="md">
        <Anchor component={Link} to="/dashboard/berita">Berita & Pengumuman</Anchor>
        <Text>Detail</Text>
      </Breadcrumbs>

      <Paper withBorder p="lg" radius="md">
        {/* (2) Tampilkan Gambar Penuh */}
        {post.gambar_path && (
          <Image
            src={`${ASSETS_URL}/${post.gambar_path}`}
            height={300}
            radius="md"
            alt={post.judul}
            mb="lg"
          />
        )}

        <Badge 
          color={post.tipe === 'berita' ? 'blue' : (post.tipe === 'kegiatan' ? 'grape' : 'gray')}
          variant="light"
          size="lg"
        >
          {post.tipe}
        </Badge>

        <Title order={2} mt="md">{post.judul}</Title>

        <Text c="dimmed" size="sm" mt={5}>
          Dipublikasi oleh: {post.author_nama} | Tanggal: {new Date(post.tanggal_publikasi).toLocaleDateString('id-ID')}
        </Text>

        {/* (3) Tampilkan Isi Lengkap (HTML) */}
        <Text mt="xl" dangerouslySetInnerHTML={{ __html: post.isi }} />

        <Button
          component={Link}
          to="/dashboard/berita"
          variant="outline"
          color="gray"
          mt="xl"
          leftSection={<IconArrowLeft size={14} />}
        >
          Kembali ke Daftar
        </Button>
      </Paper>
    </Box>
  );
}

export default BeritaDetailPage;