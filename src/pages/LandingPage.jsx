import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Title, Text, Paper, Box, Group, useMantineTheme,
  Button, Image, rem, ActionIcon, Container,
  Card, Stack, Badge, Grid, Center, SimpleGrid, Divider,
  Loader, Alert
} from '@mantine/core';
import { useMediaQuery, useDisclosure } from '@mantine/hooks';
import { 
  IconArrowRight, IconNews, IconLogin,
  IconSchool, IconUsers, IconBook, IconAward, IconMapPin, IconExternalLink,
  IconChevronRight, IconWorld, IconStar, IconAlertCircle
} from '@tabler/icons-react';
import { motion } from 'framer-motion';
import LoginFormModal from './LoginFormModal'; // IMPORT MODAL LOGIN
import JurusanSection from './JurusanSection';
import StatistikJurusanSection from './StatistikJurusanSection';
import { API, ASSETS_URL } from '../config/api';

// Komponen NewsCard dengan design Jurusan Matematika
const NewsCard = ({ item, fallbackSrc }) => (
  <Paper 
    radius="md" 
    p="md" 
    withBorder 
    style={{ 
      background: 'var(--mantine-color-body)',
      border: '1px solid var(--mantine-color-gray-3)',
      height: '100%'
    }}
  >
    <Image 
      src={item.gambar_path ? `${ASSETS_URL}/${item.gambar_path}` : fallbackSrc} 
      alt={item.judul} 
      fit="cover"
      height={140}
      radius="sm"
      mb="sm"
      fallbackSrc={fallbackSrc}
    />
    <Badge color="green" variant="light" size="sm" mb="xs">
      {item.tipe || 'Berita'}
    </Badge>
    <Title order={5} lineClamp={2} mb={8} style={{ fontSize: rem(16) }}>
      {item.judul}
    </Title>
    <Text size="xs" c="dimmed" mb="md">
      {new Date(item.tanggal_publikasi).toLocaleDateString('id-ID') || 'Tanggal tidak tersedia'}
    </Text>
    <Text size="sm" c="dimmed" lineClamp={3} mb="md">
      {item.isi}
    </Text>
    <Button 
      component={Link} 
      to={`/berita/${item.pengumuman_id}`} 
      size="xs" 
      variant="light" 
      color="green" 
      fullWidth
      rightSection={<IconArrowRight size={14} />}
    >
      Baca Selengkapnya
    </Button>
  </Paper>
);

// Komponen Layanan Card
const ServiceCard = ({ icon, title, description, color = 'green' }) => (
  <Card 
    p="lg" 
    radius="md" 
    withBorder
    style={{ 
      background: 'var(--mantine-color-body)',
      height: '100%',
      borderLeft: `4px solid var(--mantine-color-${color}-6)`
    }}
  >
    <Group mb="sm">
      <ActionIcon color={color} variant="light" size="lg">
        {icon}
      </ActionIcon>
      <Text fw={600} size="sm">{title}</Text>
    </Group>
    <Text size="xs" c="dimmed">
      {description}
    </Text>
  </Card>
);

// Komponen Map Section
const MapSection = () => {
  const theme = useMantineTheme();
  const isMobile = useMediaQuery('(max-width: 768px)');

  return (
    <Card withBorder radius="md" style={{ height: '100%' }}>
      <Title order={4} mb="md">Lokasi Kampus</Title>
      
      {/* Google Maps Embed */}
      <Box 
        style={{ 
          height: rem(300),
          borderRadius: 'sm',
          overflow: 'hidden',
          border: '1px solid var(--mantine-color-gray-3)',
          marginBottom: 'md'
        }}
      >
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3981.914183077854!2d98.71313497403428!3d3.607115350168762!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3031316e2fcf5a29%3A0x3166d778fe0f69bb!2sJl.%20William%20Iskandar%20Ps.%20V%20No.104%2C%20Kenangan%20Baru%2C%20Kec.%20Percut%20Sei%20Tuan%2C%20Kabupaten%20Deli%20Serdang%2C%20Sumatera%20Utara%2020371!5e0!3m2!1sid!2sid!4v1762885512088!5m2!1sid!2sid"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Lokasi Jurusan Matematika UNIMED"
        />
      </Box>

      {/* Map Info */}
      <Stack gap="xs">
        <Group gap="sm">
          <IconMapPin size={16} color={theme.colors.green[6]} />
          <Text size="sm" fw={500}>Alamat:</Text>
        </Group>
        <Text size="sm" c="dimmed" style={{ lineHeight: 1.4 }}>
          Jl. William Iskandar Ps. V No.104, Kenangan Baru, <br />
          Kec. Percut Sei Tuan, Kabupaten Deli Serdang, <br />
          Sumatera Utara 20371
        </Text>

        {/* Rating */}
        <Group gap="xs" mt="sm">
          {[1, 2, 3, 4, 5].map((star) => (
            <IconStar key={star} size={16} fill="currentColor" color="#fbbf24" />
          ))}
          <Text size="sm" fw={500}>5.0</Text>
          <Text size="sm" c="dimmed">(1,234 reviews)</Text>
        </Group>

        {/* Action Buttons */}
        <Group gap="sm" mt="md">
          <Button 
            variant="light" 
            color="green" 
            size="sm"
            leftSection={<IconExternalLink size={14} />}
            component="a"
            href="https://maps.google.com/?q=Jl.+William+Iskandar+Ps.+V+No.104,+Kenangan+Baru,+Kec.+Percut+Sei+Tuan,+Kabupaten+Deli+Serdang,+Sumatera+Utara+20371"
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka di Google Maps
          </Button>
          <Button 
            variant="subtle" 
            color="gray" 
            size="sm"
            component="a"
            href="https://maps.google.com/?q=Jl.+William+Iskandar+Ps.+V+No.104,+Kenangan+Baru,+Kec.+Percut+Sei+Tuan,+Kabupaten+Deli+Serdang,+Sumatera+Utara+20371"
            target="_blank"
            rel="noopener noreferrer"
          >
            Dapatkan Arahan
          </Button>
        </Group>

        {/* Additional Info */}
        <Box mt="md" p="sm" style={{ 
          background: 'var(--mantine-color-gray-0)', 
          borderRadius: 'sm',
          border: '1px solid var(--mantine-color-gray-2)'
        }}>
          <Text size="xs" c="dimmed">
            <strong>Jam Operasional:</strong> Senin - Jumat, 08:00 - 16:00 WIB
          </Text>
        </Box>
      </Stack>
    </Card>
  );
};

// Komponen Header
const Header = ({ scrolled, isMobile, onLoginClick, onJelajahiClick }) => {
  const headerStyle = {
    backgroundColor: scrolled ? 'var(--mantine-color-body)' : 'transparent',
    backdropFilter: scrolled ? 'blur(20px)' : 'none',
    boxShadow: scrolled ? '0 2px 10px rgba(0, 0, 0, 0.1)' : 'none',
    transition: 'all 0.3s ease-out',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    padding: scrolled ? rem(10) : rem(15),
    borderBottom: scrolled ? '1px solid var(--mantine-color-gray-3)' : 'none'
  };

  return (
    <motion.header 
      style={headerStyle}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Container size="lg">
        <Group justify="space-between" align="center">
          <Group gap="md">
            {/* Logo UNIMED */}
            <Box
              style={{
                width: isMobile ? rem(40) : rem(50),
                height: isMobile ? rem(40) : rem(50),
                borderRadius: '50%',
                overflow: 'hidden',
                background: 'white',
                border: 'none'
              }}
            >
              <Image 
                src="/images/FMIPA.png"
                alt="Logo UNIMED"
                width="100%"
                height="100%"
                fit="contain"
              />
            </Box>
            
            <Box>
              <Text 
                fw={700} 
                size={isMobile ? "sm" : "lg"}
                style={{ 
                  color: scrolled ? 'var(--mantine-color-green-7)' : 'white',
                  lineHeight: 1.2
                }}
              >
                JURUSAN MATEMATIKA
              </Text>
              <Text 
                size="xs" 
                style={{ 
                  color: scrolled ? 'var(--mantine-color-gray-6)' : 'rgba(255,255,255,0.8)'
                }}
              >
                Universitas Negeri Medan
              </Text>
            </Box>
          </Group>

          <Group gap="md">
            {/* Desktop Navigation */}
            {!isMobile && (
              <>
                {scrolled && (
                  <Group gap="lg">
                    {['Profil', 'Berita', 'Layanan', 'Kontak'].map((item) => (
                      <Text 
                        key={item}
                        component={Link} 
                        to={`/${item.toLowerCase()}`} 
                        c="dimmed" 
                        fw={500}
                        size="sm"
                        style={{ textDecoration: 'none' }}
                      >
                        {item}
                      </Text>
                    ))}
                  </Group>
                )}
                
                <Button 
                  onClick={onLoginClick}
                  size="sm"
                  variant={scrolled ? "filled" : "white"}
                  color={scrolled ? "green" : "dark"}
                  leftSection={<IconLogin size={16} />}
                >
                  Sign in
                </Button>
              </>
            )}
          </Group>
        </Group>
      </Container>
    </motion.header>
  );
};

// Komponen Hero Section
const HeroSection = ({ isMobile, onLoginClick, onJelajahiClick }) => {
  const theme = useMantineTheme();

  return (
    <Box 
      style={{ 
        background: `linear-gradient(135deg, ${theme.colors.green[7]} 0%, ${theme.colors.teal[6]} 100%)`, 
        color: 'white', 
        paddingTop: rem(100),
        paddingBottom: rem(60),
        position: 'relative',
        overflow: 'hidden'
      }}
    >

      {/* Background Pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)
        `,
        zIndex: 1
      }} />
      
      <Container size="lg" style={{ position: 'relative', zIndex: 2 }}>
        <Stack gap="xl" align="center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            style={{ textAlign: 'center', width: '100%' }}
          >
            <Badge 
              size="lg" 
              variant="light" 
              color="white" 
              mb="lg"
              style={{ background: 'rgba(255,255,255,0.2)' }}
            >
              JURUSAN MATEMATIKA UNIMED
            </Badge>
            
            <Title 
              order={1} 
              ta="center"
              style={{ 
                fontSize: isMobile ? rem(28) : rem(42), 
                lineHeight: 1.3,
                marginBottom: rem(20)
              }}
            >
              Selamat Datang di Jurusan Matematika
            </Title>
            
            <Text 
              size={isMobile ? "md" : "lg"} 
              ta="center" 
              style={{ opacity: 0.9, maxWidth: rem(600), margin: '0 auto' }}
              mb={40}
            >
              Universitas Negeri Medan - "Character Building University"
            </Text>

            <Group justify="center" gap="md">
              <Button 
                size={isMobile ? "md" : "lg"}
                variant="white"
                color="dark"
                rightSection={<IconArrowRight size={18} />}
                onClick={onJelajahiClick}
              >
                Jelajahi Jurusan
              </Button>
              <Button 
                size={isMobile ? "md" : "lg"}
                variant="light"
                color="white"
                leftSection={<IconLogin size={18} />}
                onClick={onLoginClick}
              >
                Portal Akademik
              </Button>
            </Group>
          </motion.div>
        </Stack>
      </Container>
    </Box>
  );
};

// Komponen Berita Section
const BeritaSection = ({ berita, loading, error }) => {
  const theme = useMantineTheme();

  // Fallback data jika tidak ada berita
  const fallbackNews = [
    {
      pengumuman_id: 1,
      judul: "PILMAPRES Unimed 2024",
      tipe: "Prestasi",
      isi: "Pengumuman mengenai pemilihan mahasiswa berprestasi UNIMED 2024",
      thumbnail_url: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    },
    {
      pengumuman_id: 2,
      judul: "Workshop Penelitian Matematika",
      tipe: "Academik",
      isi: "Jurusan Matematika menyelenggarakan workshop penelitian untuk dosen dan mahasiswa",
      thumbnail_url: "https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    }
  ];

  const displayNews = berita.length > 0 ? berita : fallbackNews;

  return (
    <Box py={60} style={{ background: 'var(--mantine-color-body)' }}>
      <Container size="lg">
        <Stack gap="xl">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Box 
              style={{ 
                background: `linear-gradient(135deg, ${theme.colors.green[1]} 0%, ${theme.colors.teal[0]} 100%)`,
                padding: rem(30),
                borderRadius: 'md',
                textAlign: 'center'
              }}
            >
              <Title order={2} mb="md" c="green.8">
                BERITA & PENGUMUMAN
              </Title>
              <Text size="lg" c="dimmed">
                Update terbaru dari Jurusan Matematika UNIMED
              </Text>
            </Box>
          </motion.div>

          {/* Loading State */}
          {loading && (
            <Center py={40}>
              <Stack align="center" gap="md">
                <Loader size="lg" />
                <Text c="dimmed">Memuat berita...</Text>
              </Stack>
            </Center>
          )}

          {/* Error State */}
          {error && (
            <Alert color="red" title="Error" icon={<IconAlertCircle />}>
              {error}
            </Alert>
          )}

          {/* News Grid */}
          {!loading && !error && (
            <SimpleGrid 
              cols={{ base: 1, sm: 2, md: 3 }}
              spacing="lg"
            >
              {displayNews.map((item, index) => (
                <motion.div
                  key={item.pengumuman_id || index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <NewsCard 
                    item={item} 
                    fallbackSrc="https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                  />
                </motion.div>
              ))}
            </SimpleGrid>
          )}

          {/* View More Button */}
          <Center>
            <Button 
              variant="light" 
              color="green" 
              rightSection={<IconChevronRight size={16} />}
              size="md"
            >
              Lihat Semua Berita
            </Button>
          </Center>
        </Stack>
      </Container>
    </Box>
  );
};

// Komponen Layanan Section
const LayananSection = () => {
  // Data layanan
  const services = [
    {
      icon: <IconSchool size={20} />,
      title: "SiManTep Matematika",
      description: "Sistem Manajemen Teaching dan Learning",
      color: "green"
    },
    {
      icon: <IconUsers size={20} />,
      title: "SIMPEG",
      description: "Sistem Informasi Kepegawaian",
      color: "teal"
    },
    {
      icon: <IconBook size={20} />,
      title: "AKAD",
      description: "Sistem Akademik Terpadu",
      color: "lime"
    },
    {
      icon: <IconAward size={20} />,
      title: "SIPDA Matematika",
      description: "Sistem Informasi Pendidikan",
      color: "orange"
    },
    {
      icon: <IconWorld size={20} />,
      title: "Digital Library",
      description: "Perpustakaan Digital Matematika",
      color: "cyan"
    }
  ];

  return (
    <Box py={60} style={{ background: 'var(--mantine-color-gray-0)' }}>
      <Container size="lg">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <Stack gap="xl">
            <Box ta="center">
              <Title order={2} mb="md">
                Layanan Jurusan Matematika
              </Title>
              <Text c="dimmed" size="lg">
                Akses berbagai layanan digital untuk mendukung kegiatan akademik
              </Text>
            </Box>

            <SimpleGrid 
              cols={{ base: 1, sm: 2, md: 3 }}
              spacing="lg"
            >
              {services.map((service, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <ServiceCard {...service} />
                </motion.div>
              ))}
            </SimpleGrid>
          </Stack>
        </motion.div>
      </Container>
    </Box>
  );
};

// Komponen Kontak Section
const KontakSection = () => {
  const theme = useMantineTheme();

  return (
    <Box py={60} style={{ background: 'var(--mantine-color-body)' }}>
      <Container size="lg">
        <Grid gutter="xl">
          <Grid.Col span={{ base: 12, md: 6 }}>
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <Stack gap="lg">
                <Title order={3} mb="md">
                  JURUSAN MATEMATIKA UNIMED
                </Title>
                
                <Text size="sm" c="dimmed" style={{ fontStyle: 'italic' }}>
                  "Character Building University"
                </Text>
                
                <Group gap="sm" align="flex-start">
                  <IconMapPin size={18} color={theme.colors.green[6]} style={{ marginTop: rem(2) }} />
                  <Text size="sm">
                    Jl. William Iskandar Ps. V No.104, Kenangan Baru, <br />
                    Kec. Percut Sei Tuan, Kabupaten Deli Serdang, <br />
                    Sumatera Utara 20371
                  </Text>
                </Group>

                <Box>
                  <Title order={5} mb="sm">Layanan Lainnya</Title>
                  <SimpleGrid cols={2} spacing="xs">
                    {[
                      "SiManTep Matematika", "SIMPEG", "AKAD", "SIPDA Matematika",
                      "Unimed Official", "LPPMP", "LPPM", "Pendaftaran PPG",
                      "Digital Library"
                    ].map((service, index) => (
                      <Group key={index} gap="xs">
                        <div style={{
                          width: rem(6),
                          height: rem(6),
                          borderRadius: '50%',
                          background: 'var(--mantine-color-green-6)'
                        }} />
                        <Text size="sm" c="dimmed">{service}</Text>
                      </Group>
                    ))}
                  </SimpleGrid>
                </Box>

                {/* Contact Info */}
                <Box mt="md">
                  <Title order={5} mb="sm">Kontak</Title>
                  <Stack gap="xs">
                    <Text size="sm"><strong>Email:</strong> matematika@unimed.ac.id</Text>
                    <Text size="sm"><strong>Telepon:</strong> (061) 1234567</Text>
                    <Text size="sm"><strong>Website:</strong> matematika.unimed.ac.id</Text>
                  </Stack>
                </Box>
              </Stack>
            </motion.div>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 6 }}>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <MapSection />
            </motion.div>
          </Grid.Col>
        </Grid>
      </Container>
    </Box>
  );
};

// Komponen Footer
const Footer = () => {
  return (
    <Box py={40} style={{ background: 'var(--mantine-color-green-7)', color: 'white' }}>
      <Container size="lg">
        <Stack gap="md">
          <Group justify="space-between" wrap="wrap">
            <Box>
              <Title order={4} mb="xs" c="white">
                JURUSAN MATEMATIKA UNIMED
              </Title>
              <Text size="sm" c="gray.2">
                Fakultas Matematika dan Ilmu Pengetahuan Alam<br />
                Universitas Negeri Medan
              </Text>
            </Box>
            
            <Stack gap="xs">
              <Text size="sm" fw={500} c="white">Tautan Cepat</Text>
              {['Profil', 'Berita', 'Layanan', 'Kontak'].map((item) => (
                <Text 
                  key={item}
                  component={Link} 
                  to={`/${item.toLowerCase()}`} 
                  size="sm" 
                  c="gray.2"
                  style={{ textDecoration: 'none' }}
                >
                  {item}
                </Text>
              ))}
            </Stack>
          </Group>
          
          <Divider color="green.6" />
          
          <Group justify="space-between" wrap="wrap">
            <Text size="sm" c="gray.2">
              © {new Date().getFullYear()} Jurusan Matematika UNIMED. All rights reserved.
            </Text>
            <Text size="sm" c="gray.2">
              matematika.unimed.ac.id
            </Text>
          </Group>
        </Stack>
      </Container>
    </Box>
  );
};

// Komponen Utama LandingPage
function LandingPage() {
  const theme = useMantineTheme();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [scrolled, setScrolled] = useState(false);
  const [berita, setBerita] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loginModalOpened, { open: openLoginModal, close: closeLoginModal }] = useDisclosure(false);
  const jurusanRef = useRef(null);

  // Fungsi untuk ambil data dari API PHP
  useEffect(() => {
    const fetchBerita = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(API.BERITA.LANDING);
        setBerita(response.data);

      } catch (err) {
        console.error("Gagal fetch berita:", err);
        setError('Gagal mengambil data dari server.');
      } finally {
        setLoading(false);
      }
    };

    fetchBerita();
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLoginClick = () => {
    openLoginModal();  // BUKA MODAL LOGIN
  };

  const handleJelajahiClick = (e) => {
    e.preventDefault();
    jurusanRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Box style={{ background: 'var(--mantine-color-gray-0)' }}>
      {/* Header */}
      <Header 
        scrolled={scrolled}
        isMobile={isMobile}
        onLoginClick={handleLoginClick}
        onJelajahiClick={handleJelajahiClick}
      />

      {/* Hero Section */}
      <HeroSection 
        isMobile={isMobile}
        onLoginClick={handleLoginClick}
        onJelajahiClick={handleJelajahiClick}
      />

      <div ref={jurusanRef} id="jelajahi-jurusan">
        <JurusanSection />
      </div>
      <StatistikJurusanSection />
      
      {/* Berita Section */}
      <BeritaSection 
        berita={berita}
        loading={loading}
        error={error}
      />

      {/* Layanan Section */}
      <LayananSection />

      {/* Kontak Section */}
      <KontakSection />

      {/* Footer */}
      <Footer />

      {/* Modal Login */}
      <LoginFormModal 
        opened={loginModalOpened} 
        close={closeLoginModal} 
      />
    </Box>
  );
}

export default LandingPage;