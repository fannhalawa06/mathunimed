// src/pages/shared/BeritaPage.jsx
// (VERSI FINAL - FIX BASE_URL IS NOT DEFINED)

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  SimpleGrid, Paper, Card, Image, Grid, Skeleton
} from '@mantine/core';
import { IconAlertCircle, IconNews, IconActivity, IconSpeakerphone } from '@tabler/icons-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

// (1) IMPORT PUSAT KONTROL
import { API, ASSETS_URL } from '../../config/api';

// (Helper Ikon & Warna tetap sama)
const getIcon = (tipe) => {
    if (tipe === 'berita') return <IconNews size={20} />;
    if (tipe === 'kegiatan') return <IconActivity size={20} />;
    return <IconSpeakerphone size={20} />;
};
const getColor = (tipe) => {
    if (tipe === 'berita') return 'blue';
    if (tipe === 'kegiatan') return 'grape';
    return 'gray';
};

// --- Komponen Kartu Kecil (untuk Grid) ---
function PostCard({ post }) {
  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
      {post.gambar_path && (
        <Card.Section>
          {/* (2) GANTI BASE_URL ke ASSETS_URL */}
          <Image
            src={`${ASSETS_URL}/${post.gambar_path}`}
            height={160}
            alt={post.judul}
          />
        </Card.Section>
      )}
      
      <Group justify="space-between" mt="md">
         <Badge color={getColor(post.tipe)} variant="light">
           {post.tipe}
         </Badge>
         <Text size="xs" c="dimmed">
           {new Date(post.tanggal_publikasi).toLocaleDateString('id-ID')}
         </Text>
      </Group>
      
      <Title order={4} mt="sm" lineClamp={2}>{post.judul}</Title>
      
      <Text size="sm" c="dimmed" lineClamp={4} mt="sm" style={{ minHeight: '80px' }}>
        {post.isi.replace(/<[^>]+>/g, '')}
      </Text>
      
      <Button 
        component={Link}
        to={`/dashboard/berita/${post.pengumuman_id}`}
        variant="light" 
        color={getColor(post.tipe)} 
        fullWidth
        mt="md" 
        radius="md"
      >
        Baca Selengkapnya
      </Button>
    </Card>
  );
}

// --- Komponen Kartu Besar (Hero Post) ---
function HeroPost({ post }) {
  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder mb="xl">
      <Grid>
        <Grid.Col span={{ base: 12, md: 7 }}>
          {post.gambar_path && (
            // (3) GANTI BASE_URL ke ASSETS_URL (INI YANG ERROR TADI)
            <Image
              src={`${ASSETS_URL}/${post.gambar_path}`}
              height={350}
              radius="md"
              alt={post.judul}
            />
          )}
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Group justify="space-between">
             <Badge color={getColor(post.tipe)} variant="filled" size="lg">
               {post.tipe}
             </Badge>
             <Text size="sm" c="dimmed">
               {new Date(post.tanggal_publikasi).toLocaleDateString('id-ID')}
             </Text>
          </Group>
          <Title order={2} mt="lg">{post.judul}</Title>
          <Text size="sm" c="dimmed" mt="xs">Oleh: {post.author_nama}</Text>
          <Text size="md" c="dimmed" lineClamp={6} mt="lg" style={{ minHeight: '120px' }}>
            {post.isi.replace(/<[^>]+>/g, '')}
          </Text>
          <Button 
            component={Link}
            to={`/dashboard/berita/${post.pengumuman_id}`}
            variant="filled" 
            color={getColor(post.tipe)} 
            size="md"
            mt="md" 
            radius="md"
          >
            Baca Selengkapnya
          </Button>
        </Grid.Col>
      </Grid>
    </Card>
  );
}

// --- Halaman Utama ---
function BeritaPage() {
  const [heroPost, setHeroPost] = useState(null); 
  const [otherPosts, setOtherPosts] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fungsi fetch data
  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      // (4) GANTI URL HARDCODE JADI API.PENGUMUMAN.GET_ALL
      const response = await axios.get(API.PENGUMUMAN.GET_ALL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.data && response.data.length > 0) {
        setHeroPost(response.data[0]); 
        setOtherPosts(response.data.slice(1)); 
      }
      
    } catch (err) {
      console.error("Gagal fetch post:", err);
      setError(err.response?.data?.message || 'Gagal mengambil data pengumuman.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  if (loading) return <Loader />;

  if (error) {
    return (
      <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
        {error}
      </Alert>
    );
  }
  
  return (
    <Box>
      <Title order={2} mb="lg">Berita & Pengumuman Jurusan</Title>
      
      {/* Tampilkan Hero Post */}
      {heroPost ? (
        <HeroPost post={heroPost} />
      ) : (
         <Text c="dimmed">Belum ada pengumuman untuk Anda.</Text>
      )}
      
      {/* Tampilkan Sisa Postingan */}
      {otherPosts.length > 0 && (
        <>
          <Title order={3} mb="lg" mt="xl">Berita Lainnya</Title>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
            {otherPosts.map((post) => (
              <PostCard key={post.pengumuman_id} post={post} />
            ))}
          </SimpleGrid>
        </>
      )}
      
    </Box>
  );
}

export default BeritaPage;