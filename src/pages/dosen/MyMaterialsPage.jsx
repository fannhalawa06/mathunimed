// src/pages/dosen/MyMaterialsPage.jsx

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Button, Group, Box, Badge,
  Table, TextInput, ActionIcon, Paper, ScrollArea
} from '@mantine/core';
import { IconAlertCircle, IconSearch, IconFileDownload, IconTrash, IconBook, IconBuildingBank } from '@tabler/icons-react';
import axios from 'axios';
import { API, ASSETS_URL } from '../../config/api';

function MyMaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  // Fetch Data Gabungan
  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.MATERI.GET_MY_ALL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      console.log('API Response:', response.data); // Debug log
      
      // PERBAIKAN: Handle berbagai format response
      if (response.data && Array.isArray(response.data)) {
        setMaterials(response.data);
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        // Jika response format: { data: [], success: true }
        setMaterials(response.data.data);
      } else if (response.data && response.data.materials) {
        // Jika response format: { materials: [] }
        setMaterials(response.data.materials);
      } else {
        console.warn('Format response tidak dikenali:', response.data);
        setMaterials([]); // Default ke array kosong
      }
    } catch (err) {
      console.error('Error fetching materials:', err);
      setError('Gagal memuat daftar materi: ' + (err.response?.data?.message || err.message));
      setMaterials([]); // Pastikan materials selalu array
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  // Fungsi Hapus (Pintar: Cek asal materi)
  const handleDelete = async (id, type, judul) => {
    if(!confirm(`Hapus materi "${judul}"? File akan hilang permanen.`)) return;

    try {
      const token = localStorage.getItem('userToken');
      // Tentukan API delete berdasarkan tipe
      const deleteUrl = type === 'kelas' ? API.MATERI.DELETE : API.BANK_MATERI.DELETE;
      
      await axios.post(deleteUrl, { materi_id: id }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      fetchMaterials(); // Refresh
      alert("Materi berhasil dihapus.");
    } catch (err) {
      alert("Gagal menghapus materi: " + (err.response?.data?.message || err.message));
    }
  };

  // PERBAIKAN: Pastikan materials selalu array sebelum filter
  const filteredMaterials = Array.isArray(materials) 
    ? materials.filter(m => 
        m.judul?.toLowerCase().includes(search.toLowerCase()) ||
        m.source_label?.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  if (loading) return (
    <Box style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
      <Loader size="lg" />
    </Box>
  );

  return (
    <Box>
      <Title order={2} mb="md">Arsip Materi Pembelajaran Saya</Title>
      <Text c="dimmed" mb="xl">
        Semua materi yang pernah Anda unggah di Kelas maupun di Bank Materi.
      </Text>

      {error && (
        <Alert color="red" title="Error" icon={<IconAlertCircle />} mb="md">
          {error}
        </Alert>
      )}

      <Paper p="md" withBorder radius="md" mb="md">
        <Group justify="space-between">
          <TextInput 
            placeholder="Cari judul materi atau nama kelas..." 
            leftSection={<IconSearch size={16}/>}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            style={{ flex: 1 }}
          />
          <Button 
            onClick={fetchMaterials}
            variant="light"
          >
            Refresh
          </Button>
        </Group>
      </Paper>

      <Paper withBorder radius="md" style={{ overflow: 'hidden' }}>
        <ScrollArea>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Judul Materi</Table.Th>
                <Table.Th>Sumber / Kelas</Table.Th>
                <Table.Th>Tanggal Upload</Table.Th>
                <Table.Th>Aksi</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filteredMaterials.length > 0 ? (
                filteredMaterials.map((m) => (
                  <Table.Tr key={`${m.source_type}-${m.id}`}>
                    <Table.Td>
                      <Text fw={500}>{m.judul || 'No Title'}</Text>
                      <Text size="xs" c="dimmed" lineClamp={1}>
                        {m.deskripsi || 'No description'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge 
                        color={m.source_type === 'kelas' ? 'blue' : 'grape'}
                        leftSection={m.source_type === 'kelas' ? <IconBook size={12}/> : <IconBuildingBank size={12}/>}
                        variant="light"
                      >
                        {m.source_label || 'Unknown Source'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      {m.tanggal_upload 
                        ? new Date(m.tanggal_upload).toLocaleDateString('id-ID')
                        : 'Unknown Date'
                      }
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        {m.file_path && (
                          <ActionIcon 
                            component="a" 
                            href={`${ASSETS_URL}/${m.file_path}`} 
                            target="_blank"
                            variant="light" 
                            color="green" 
                            title="Download"
                          >
                            <IconFileDownload size={18} />
                          </ActionIcon>
                        )}
                        <ActionIcon 
                          variant="light" 
                          color="red" 
                          onClick={() => handleDelete(m.id, m.source_type, m.judul)}
                          title="Hapus Permanen"
                        >
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={4} align="center">
                    <Text c="dimmed" py="xl">
                      {search ? 'Tidak ada materi yang sesuai dengan pencarian.' : 'Tidak ada materi ditemukan.'}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </ScrollArea>
      </Paper>
    </Box>
  );
}

export default MyMaterialsPage;