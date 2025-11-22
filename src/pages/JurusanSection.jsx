import { API, ASSETS_URL } from '../config/api';
import React, { useState, useEffect, useCallback, forwardRef } from 'react';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  SimpleGrid, Paper, Card, Image, Container, Tabs, List, ThemeIcon,
  Accordion,
  Center,
  ActionIcon
} from '@mantine/core';
import { 
  IconAlertCircle, IconSchool, IconUser, IconCertificate, 
  IconBook, IconNews, IconWorld
} from '@tabler/icons-react';
import axios from 'axios';
// --- 6 Komponen Tab (Sesuai Idemu) ---

// 1. Tab Visi Misi
function VisiMisiTab({ prodi }) {
  return (
    <Box>
      <Title order={4} mb="sm">Profil {prodi.nama_prodi}</Title>
      <Text mb="lg" dangerouslySetInnerHTML={{ __html: prodi.deskripsi || 'Deskripsi belum tersedia.' }} />
      
      <Title order={4} mb="sm">Visi</Title>
      <Text mb="lg" dangerouslySetInnerHTML={{ __html: prodi.visi || 'Visi belum tersedia.' }} />
      
      <Title order={4} mb="sm">Misi</Title>
      <Text style={{ whiteSpace: 'pre-wrap' }} dangerouslySetInnerHTML={{ __html: prodi.misi || 'Misi belum tersedia.' }} />
    </Box>
  );
}

// 2. Tab Dosen (VERSI REVISI - DENGAN LABEL NIP & JABATAN)
function DosenTab({ prodiId }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    axios.get(`${API.PUBLIC.DOSEN}?prodi_id=${prodiId}`)
      .then(res => setData(res.data))
      .catch(err => console.error("Gagal fetch dosen", err))
      .finally(() => setLoading(false));
  }, [prodiId]);
  
  if (loading) return <Loader />;
  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
      {data.length > 0 ? data.map(dosen => (
        <Paper key={dosen.nama_lengkap} p="md" withBorder radius="md">
          <Group>
            <Image 
              src={dosen.foto_path ? `${ASSETS_URL}/${dosen.foto_path}` : 'https://via.placeholder.com/100?text=Foto'} 
              alt={dosen.nama_lengkap} 
              radius="50%" 
              h={80} 
              w={80} 
              fit="cover"
            />
            <Box style={{ flex: 1 }}>
              {/* NAMA DOSEN - LEBIH TEBAL */}
              <Text fw={700} size="md">{dosen.nama_lengkap}</Text>
              
              {/* NIP - DENGAN LABEL */}
              <Text fw={600} size="sm" c="dimmed">
                NIP: {dosen.nomor_induk || 'Belum diisi'}
              </Text>
              
              {/* JABATAN - DENGAN LABEL */}
              <Text fw={600} size="xs" c="blue">
                Jabatan: {dosen.jabatan || 'Belum diisi'}
              </Text>
              
              {/* BIDANG KEAHLIAN */}
              <Text fw={500} size="xs" c="dimmed">
                Bidang: {dosen.ahli_bidang || '-'}
              </Text>
            </Box>
          </Group>
          
          {/* --- LINK SINTA & SCHOLAR --- */}
          {(dosen.link_sinta || dosen.link_google_scholar) && (
            <Group mt="sm" pt="sm" style={{ borderTop: '1px solid var(--mantine-color-gray-2)' }}>
              {dosen.link_sinta && (
                <Button 
                  component="a" 
                  href={dosen.link_sinta} 
                  target="_blank" 
                  variant="light" 
                  color="blue" 
                  size="xs" 
                  leftSection={<IconWorld size={14} />}
                >
                  SINTA
                </Button>
              )}
              {dosen.link_google_scholar && (
                <Button 
                  component="a" 
                  href={dosen.link_google_scholar} 
                  target="_blank" 
                  variant="light" 
                  color="gray" 
                  size="xs" 
                  leftSection={<IconWorld size={14} />}
                >
                  Scholar
                </Button>
              )}
            </Group>
          )}
        </Paper>
      )) : <Text c="dimmed">Data dosen belum tersedia.</Text>}
    </SimpleGrid>
  );
}

// 3. Tab Lulusan
function LulusanTab({ prodiId }) {
   const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    axios.get(`${API.PUBLIC.LULUSAN}?prodi_id=${prodiId}`)
      .then(res => setData(res.data))
      .catch(err => console.error("Gagal fetch lulusan", err))
      .finally(() => setLoading(false));
  }, [prodiId]);
  
  if (loading) return <Loader />;
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
       {data.length > 0 ? data.map(lulusan => (
        <Paper key={lulusan.lulusan_id} p="md" withBorder radius="md">
          <Group>
             <Image 
              src={lulusan.foto_path ? `${ASSETS_URL}/${lulusan.foto_path}` : 'https://via.placeholder.com/100?text=Foto'} 
              alt={lulusan.nama_lulusan} 
              radius="50%" 
              h={60} 
              w={60} 
              fit="cover"
            />
            <Box>
              <Text fw={700}>{lulusan.nama_lulusan}</Text>
              <Text fw={600} c="dimmed" size="sm">Angkatan {lulusan.angkatan}</Text>
              <Badge color="blue" variant="light" mt={4}>{lulusan.pekerjaan || 'Alumni'}</Badge>
            </Box>
          </Group>
          <Text fw={500} c="dimmed" size="sm" mt="sm" italic>
            "{lulusan.testimoni || 'Testimoni belum tersedia.'}"
          </Text>
        </Paper>
      )) : <Text c="dimmed">Data profil lulusan belum tersedia.</Text>}
    </SimpleGrid>
  );
}

// 4. Tab Mata Kuliah
function MatkulTab({ prodiId }) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    axios.get(`${API.PUBLIC.MATKUL}?prodi_id=${prodiId}`)
      .then(res => {
        // Kelompokkan per semester
        const grouped = res.data.reduce((acc, mk) => {
          const semester = mk.semester || 'Lainnya';
          (acc[semester] = acc[semester] || []).push(mk);
          return acc;
        }, {});
        setData(grouped);
      })
      .catch(err => console.error("Gagal fetch matkul", err))
      .finally(() => setLoading(false));
  }, [prodiId]);
  
  if (loading) return <Loader />;
  return (
    <Accordion variant="separated" defaultValue="1">
      {Object.keys(data).length > 0 ? Object.entries(data).map(([semester, listMatkul]) => (
        <Accordion.Item key={semester} value={semester.toString()}>
          <Accordion.Control>
            <Text fw={600}>Semester {semester}</Text>
          </Accordion.Control>
          <Accordion.Panel>
            <List size="sm" spacing="xs">
              {listMatkul.map(mk => (
                <List.Item key={mk.kode_matkul}>
                  <Text fw={500}>
                    <strong>{mk.kode_matkul}</strong> - {mk.nama_matkul}
                  </Text>
                </List.Item>
              ))}
            </List>
          </Accordion.Panel>
        </Accordion.Item>
      )) : <Text c="dimmed">Data mata kuliah belum tersedia.</Text>}
    </Accordion>
  );
}

// 5. Tab Berita
function BeritaTab({ prodiId }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    axios.get(`${API.PUBLIC.BERITA}?prodi_id=${prodiId}`)
      .then(res => setData(res.data))
      .catch(err => console.error("Gagal fetch berita", err))
      .finally(() => setLoading(false));
  }, [prodiId]);
  
  if (loading) return <Loader />;
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
      {data.length > 0 ? data.map(post => (
         <Card key={post.pengumuman_id} shadow="sm" padding="lg" radius="md" withBorder>
          {post.gambar_path && (
            <Card.Section>
              <Image src={`${ASSETS_URL}/${post.gambar_path}`} height={160} alt={post.judul} />
            </Card.Section>
          )}
          <Group justify="space-between" mt="md">
             <Badge color={post.tipe === 'berita' ? 'blue' : 'grape'} variant="light">{post.tipe}</Badge>
             <Text size="xs" c="dimmed">{new Date(post.tanggal_publikasi).toLocaleDateString('id-ID')}</Text>
          </Group>
          <Title order={5} mt="sm" lineClamp={2} fw={600}>{post.judul}</Title>
          <Text size="sm" c="dimmed" lineClamp={3} mt="xs" fw={500}>
            {post.isi.replace(/<[^>]+>/g, '')}
          </Text>
        </Card>
      )) : <Text c="dimmed">Data berita belum tersedia.</Text>}
    </SimpleGrid>
  );
}

// --- Komponen Detail (Gabungan Tab) ---
function ProdiDetailTabs({ prodi }) {
  return (
    <Paper withBorder radius="md" p="md" mt="xl" shadow="md">
      <Title order={3} mb="lg" fw={700}>Detail Program Studi: {prodi.nama_prodi}</Title>
      <Tabs defaultValue="profil" variant="outline" color="green">
        <Tabs.List>
          <Tabs.Tab value="profil" leftSection={<IconSchool size={14}/>}>
            <Text fw={600}>Profil, Visi & Misi</Text>
          </Tabs.Tab>
          <Tabs.Tab value="dosen" leftSection={<IconUser size={14}/>}>
            <Text fw={600}>Dosen & Staff</Text>
          </Tabs.Tab>
          <Tabs.Tab value="lulusan" leftSection={<IconCertificate size={14}/>}>
            <Text fw={600}>Profil Lulusan</Text>
          </Tabs.Tab>
          <Tabs.Tab value="matkul" leftSection={<IconBook size={14}/>}>
            <Text fw={600}>Mata Kuliah</Text>
          </Tabs.Tab>
          <Tabs.Tab value="berita" leftSection={<IconNews size={14}/>}>
            <Text fw={600}>Berita Terkait</Text>
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="profil" pt="lg"><VisiMisiTab prodi={prodi} /></Tabs.Panel>
        <Tabs.Panel value="dosen" pt="lg"><DosenTab prodiId={prodi.prodi_id} /></Tabs.Panel>
        <Tabs.Panel value="lulusan" pt="lg"><LulusanTab prodiId={prodi.prodi_id} /></Tabs.Panel>
        <Tabs.Panel value="matkul" pt="lg"><MatkulTab prodiId={prodi.prodi_id} /></Tabs.Panel>
        <Tabs.Panel value="berita" pt="lg"><BeritaTab prodiId={prodi.prodi_id} /></Tabs.Panel>
      </Tabs>
    </Paper>
  );
}

// --- Komponen UTAMA: JurusanSection ---
const JurusanSection = forwardRef((props, ref) => {
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProdi, setSelectedProdi] = useState(null); 

  // Ambil 4 kartu prodi
  useEffect(() => {
    axios.get(API.PUBLIC.PRODI)
      .then(res => {
        setProdiList(res.data);
      })
      .catch(err => {
        setError('Gagal memuat data program studi.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  
  const handleProdiClick = (prodi) => {
    setSelectedProdi(prev => (prev?.prodi_id === prodi.prodi_id ? null : prodi));
  };

  if (loading) return <Container py={60}><Center><Loader /></Center></Container>;

  return (
    // (Ini "Jangkar" kita, yang dituju oleh 'ref')
    <Box py={60} style={{ background: 'var(--mantine-color-gray-0)' }} ref={ref}>
      <Container size="lg">
        <Box ta="center" mb="xl">
          <Title order={2} mb="md" fw={700}>
            Jelajahi Program Studi Kami
          </Title>
          <Text c="dimmed" size="lg" fw={500}>
            Temukan program studi yang sesuai dengan minat dan bakat Anda di Jurusan Matematika.
          </Text>
        </Box>
        
        {error && (
          <Alert color="red" title="Error" icon={<IconAlertCircle />}>{error}</Alert>
        )}
        
        {/* 4 Kartu Prodi */}
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
          {prodiList.map((prodi) => (
            <Card 
              key={prodi.prodi_id} 
              shadow="sm" 
              padding="lg" 
              radius="md" 
              withBorder
              onClick={() => handleProdiClick(prodi)}
              style={{ 
                  cursor: 'pointer',
                  borderColor: selectedProdi?.prodi_id === prodi.prodi_id ? 'var(--mantine-color-green-6)' : 'var(--mantine-color-gray-3)',
                  borderWidth: selectedProdi?.prodi_id === prodi.prodi_id ? '2px' : '1px'
              }}
            >
              <Card.Section>
                <Image
                  src={prodi.gambar_prodi_path ? `${ASSETS_URL}/${prodi.gambar_prodi_path}` : 'https://via.placeholder.com/400x200?text=Gambar+Prodi'}
                  height={160}
                  alt={prodi.nama_prodi}
                />
              </Card.Section>
              <Title order={5} mt="md" fw={700}>{prodi.nama_prodi}</Title>
              <Text size="sm" c="dimmed" lineClamp={2} mt={5} fw={500}>
                {prodi.deskripsi || 'Klik untuk melihat detail'}
              </Text>
            </Card>
          ))}
        </SimpleGrid>
        
        {/* Tampilkan Detail Tabs JIKA prodi dipilih */}
        {selectedProdi && (
          <ProdiDetailTabs prodi={selectedProdi} />
        )}
        
      </Container>
    </Box>
  );
});

export default JurusanSection;