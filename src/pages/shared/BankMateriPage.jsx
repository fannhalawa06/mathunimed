// src/pages/shared/BankMateriPage.jsx
// (VERSI FINAL - DENGAN FITUR PENCARIAN)

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Button, Group, Box, Badge,
  Modal, TextInput, Textarea, FileInput, Select, Tabs, ActionIcon,
  Card, SimpleGrid, ThemeIcon, Loader, Alert, Container
} from '@mantine/core';
import { 
  IconUpload, IconFileDownload, IconTrash, 
  IconBook, IconFileText, IconHelp, IconAlertCircle, 
  IconSearch // (1) Import IconSearch
} from '@tabler/icons-react';
import axios from 'axios';
import { API, ASSETS_URL } from '../../config/api';

function BankMateriPage() {
  const [materiList, setMateriList] = useState([]);
  const [user, setUser] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // (2) State untuk Pencarian
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState('modul');
  const [deskripsi, setDeskripsi] = useState('');
  const [file, setFile] = useState(null);
  
  const [activeTab, setActiveTab] = useState('semua');

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    setUser(userData);
    fetchMateri();
  }, []);

  const fetchMateri = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      const res = await axios.get(API.BANK_MATERI.GET_ALL, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMateriList(res.data);
    } catch (err) {
      console.error(err);
      setError('Gagal memuat materi.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('judul', judul);
    formData.append('kategori', kategori);
    formData.append('deskripsi', deskripsi);
    formData.append('file_materi', file);

    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.BANK_MATERI.UPLOAD, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setUploadModalOpen(false);
      fetchMateri();
      setJudul(''); setFile(null); setDeskripsi('');
      alert("Materi berhasil diunggah!");
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal upload');
    }
  };

  const handleDelete = async (id) => {
    if(!confirm('Hapus materi ini?')) return;
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.BANK_MATERI.DELETE, { materi_id: id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMateri();
    } catch (err) {
      alert('Gagal hapus');
    }
  };

  // (3) Logika Filter Ganda (Tab + Search)
  const filteredList = materiList.filter(m => {
    // Filter 1: Sesuai Tab Kategori?
    const matchCategory = activeTab === 'semua' || m.kategori === activeTab;
    
    // Filter 2: Sesuai Kata Kunci? (Judul atau Deskripsi)
    const matchSearch = m.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (m.deskripsi && m.deskripsi.toLowerCase().includes(searchTerm.toLowerCase()));
                        
    return matchCategory && matchSearch;
  });

  const getIcon = (kat) => {
    if(kat === 'modul') return <IconBook size={24} />;
    if(kat === 'bank_soal') return <IconHelp size={24} />;
    return <IconFileText size={24} />;
  }

  if (loading) return <Loader />;
  if (error) return <Alert color="red">{error}</Alert>;

  return (
    <Box>
      <Group justify="space-between" mb="lg" align="center">
        <Title order={2}>Bank Materi & Referensi</Title>
        {/* Hanya Admin & Dosen yg bisa upload */}
        {(user?.role === 'admin' || user?.role === 'dosen') && (
          <Button leftSection={<IconUpload size={18}/>} onClick={() => setUploadModalOpen(true)}>
            Upload Materi Baru
          </Button>
        )}
      </Group>

      {/* (4) Input Pencarian */}
      <TextInput
        placeholder="Cari materi, modul, atau soal..."
        leftSection={<IconSearch size={16} />}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.currentTarget.value)}
        mb="lg"
        size="md"
        radius="md"
      />

      <Tabs value={activeTab} onChange={setActiveTab} mb="lg">
        <Tabs.List>
          <Tabs.Tab value="semua">Semua</Tabs.Tab>
          <Tabs.Tab value="modul">Modul & Diktat</Tabs.Tab>
          <Tabs.Tab value="bank_soal">Bank Soal</Tabs.Tab>
          <Tabs.Tab value="ebook">E-Book</Tabs.Tab>
          <Tabs.Tab value="jurnal">Jurnal</Tabs.Tab>
        </Tabs.List>
      </Tabs>

      {/* (5) Tampilan Hasil Pencarian */}
      {filteredList.length > 0 ? (
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
          {filteredList.map(item => (
            <Card key={item.materi_id} shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Badge color="blue" variant="light">{item.kategori.replace('_', ' ').toUpperCase()}</Badge>
                {(user?.role === 'admin' || user?.userId === item.uploaded_by) && (
                   <ActionIcon color="red" variant="subtle" onClick={() => handleDelete(item.materi_id)}>
                     <IconTrash size={16} />
                   </ActionIcon>
                )}
              </Group>
  
              <Group mb="md">
                 <ThemeIcon size="xl" radius="md" variant="light" color="blue">
                   {getIcon(item.kategori)}
                 </ThemeIcon>
                 <Box style={{flex: 1}}>
                   <Text fw={600} lineClamp={2} title={item.judul}>{item.judul}</Text>
                   <Text size="xs" c="dimmed">Oleh: {item.uploader}</Text>
                 </Box>
              </Group>
  
              <Text size="sm" c="dimmed" lineClamp={2} mb="md" h={40}>
                {item.deskripsi || 'Tidak ada deskripsi'}
              </Text>
  
              <Button 
                component="a" 
                href={`${ASSETS_URL}/${item.file_path}`} 
                target="_blank" 
                fullWidth 
                variant="light"
                leftSection={<IconFileDownload size={16}/>}
              >
                Download
              </Button>
            </Card>
          ))}
        </SimpleGrid>
      ) : (
        <Container py="xl">
            <Alert color="gray" variant="light" title="Tidak ditemukan" icon={<IconAlertCircle />}>
                Tidak ada materi yang cocok dengan pencarian "{searchTerm}" di kategori ini.
            </Alert>
        </Container>
      )}

      {/* MODAL UPLOAD */}
      <Modal opened={uploadModalOpen} onClose={() => setUploadModalOpen(false)} title="Upload ke Bank Materi" centered>
        <form onSubmit={handleUpload}>
          <TextInput label="Judul Materi" required value={judul} onChange={e => setJudul(e.target.value)} mb="sm" />
          <Select 
            label="Kategori" 
            data={[
              { value: 'modul', label: 'Modul / Diktat' },
              { value: 'bank_soal', label: 'Bank Soal' },
              { value: 'ebook', label: 'E-Book' },
              { value: 'jurnal', label: 'Jurnal / Artikel' },
            ]}
            value={kategori}
            onChange={setKategori}
            required
            mb="sm"
          />
          <Textarea label="Deskripsi Singkat" value={deskripsi} onChange={e => setDeskripsi(e.target.value)} mb="sm" />
          <FileInput label="File (PDF/DOCX)" required value={file} onChange={setFile} icon={<IconUpload size={16}/>} mb="lg" />
          
          <Button type="submit" fullWidth color="green">Upload Sekarang</Button>
        </form>
      </Modal>
    </Box>
  );
}

export default BankMateriPage;