// src/pages/mahasiswa/MateriMahasiswaPage.jsx
// (VERSI FINAL - CLEAN)

import React, { useState, useEffect } from 'react';
import { Title, Text, Loader, Alert, Table, ActionIcon, TextInput, Paper, ScrollArea, Center, Tooltip } from '@mantine/core';
import { IconSearch, IconFileDownload, IconAlertCircle, IconDatabaseOff, IconFileOff } from '@tabler/icons-react';
import axios from 'axios';
import { API, ASSETS_URL } from '../../config/api';

function MateriMahasiswaPage() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('userToken');
        const response = await axios.get(API.MATERI.GET_ALL_MHS, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        // Handle berbagai format response
        let materialsData = [];
        
        if (Array.isArray(response.data)) {
          materialsData = response.data;
        } 
        else if (response.data.data && Array.isArray(response.data.data)) {
          materialsData = response.data.data;
        }
        else if (Array.isArray(response.data.materials)) {
          materialsData = response.data.materials;
        }
        
        // Filter materials
        const validMaterials = materialsData.filter(m => 
          m.file_path && m.file_path.trim() !== ''
        );
        
        setMaterials(validMaterials);
        
      } catch (err) {
        console.error('Error fetching materials:', err);
        setError('Gagal memuat materi.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = materials.filter(m => {
    const searchLower = search.toLowerCase();
    const judul = m.judul ? m.judul.toLowerCase() : '';
    const matkul = m.nama_matkul ? m.nama_matkul.toLowerCase() : '';
    return judul.includes(searchLower) || matkul.includes(searchLower);
  });

  const handleDownload = async (material) => {
    if (!material.file_path) {
      alert('File tidak ditemukan!');
      return;
    }

    try {
      const fileUrl = `${ASSETS_URL}/${material.file_path}`;
      window.open(fileUrl, '_blank');
    } catch (err) {
      console.error('Download error:', err);
      alert('File tidak dapat diakses. Silakan hubungi admin.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? '-' : date.toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  if (loading) return (
    <Center style={{ height: '200px' }}>
      <Loader size="lg" />
    </Center>
  );
  
  return (
    <Paper p="md" shadow="sm" radius="md" withBorder>
      <Title order={2} mb="md">Semua Materi Kuliah</Title>
      
      {error && (
        <Alert color="red" icon={<IconAlertCircle/>} mb="md">
          {error}
        </Alert>
      )}
      
      <TextInput 
        placeholder="Cari judul materi atau nama mata kuliah..." 
        mb="lg" 
        leftSection={<IconSearch size={16}/>}
        value={search} 
        onChange={(e) => setSearch(e.currentTarget.value)}
      />
      
      <ScrollArea>
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Mata Kuliah</Table.Th>
              <Table.Th>Judul Materi</Table.Th>
              <Table.Th>Dosen</Table.Th>
              <Table.Th>Tanggal</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filtered.length > 0 ? (
              filtered.map((m, index) => (
                <Table.Tr key={`${m.materi_id}-${index}`}>
                  <Table.Td>
                    <Text fw={600} size="sm">{m.nama_matkul || 'Tanpa Nama Matkul'}</Text>
                    <Text size="xs" c="dimmed">{m.nama_kelas || '-'}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text fw={500}>{m.judul || 'Tanpa Judul'}</Text>
                    <Text size="xs" c="dimmed" lineClamp={1}>{m.deskripsi || '-'}</Text>
                  </Table.Td>
                  <Table.Td>{m.nama_dosen || '-'}</Table.Td>
                  <Table.Td>{formatDate(m.tanggal_upload)}</Table.Td>
                  <Table.Td>
                    {m.file_path ? (
                      <Tooltip label="Download Materi">
                        <ActionIcon 
                          onClick={() => handleDownload(m)}
                          variant="light" 
                          color="blue"
                        >
                          <IconFileDownload size={18}/>
                        </ActionIcon>
                      </Tooltip>
                    ) : (
                      <Tooltip label="File Tidak Tersedia">
                        <ActionIcon variant="subtle" color="red" disabled>
                          <IconFileOff size={18}/>
                        </ActionIcon>
                      </Tooltip>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={5}>
                  <Center py="xl" style={{ flexDirection: 'column' }}>
                    <IconDatabaseOff size={40} color="gray" />
                    <Text c="dimmed" mt="sm">
                      {materials.length > 0 
                        ? `Tidak ditemukan materi dengan kata kunci "${search}"` 
                        : "Belum ada materi yang diunggah dosen di kelas Anda."}
                    </Text>
                  </Center>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </ScrollArea>
    </Paper>
  );
}

export default MateriMahasiswaPage;