// src/pages/dosen/KelasDosenDetailPage.jsx
// (VERSI FINAL - DENGAN TAB KELOLA MAHASISWA)
    
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Title, Text, Tabs, Box, Group, Breadcrumbs, Anchor, 
  Loader, Alert 
} from '@mantine/core';
import { 
  IconAlertCircle, IconBook, IconChecklist, IconClock, 
  IconMessage, IconUsers 
} from '@tabler/icons-react';
import axios from 'axios';
import { API } from '../../config/api'; // Pastikan import API ada

// Import semua tab
import MateriDosenTab from './MateriDosenTab'; 
import TugasDosenTab from './TugasDosenTab'; 
import PresensiDosenTab from './PresensiDosenTab'; 
import ForumTab from '../forum/ForumTab'; 
import MahasiswaKelasTab from './MahasiswaKelasTab'; // <-- (1) Import Tab Baru

function KelasDosenDetailPage() {
  const { kelasId } = useParams(); 
  const [kelasInfo, setKelasInfo] = useState(null); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch Detail Kelas
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('userToken');
        const response = await axios.get(`${API.KELAS.GET_DETAILS}?id=${kelasId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setKelasInfo(response.data);
      } catch (err) {
        console.error("Gagal fetch detail kelas:", err);
        setError(err.response?.data?.message || 'Gagal memuat detail kelas.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [kelasId]);

  if (loading) return <Loader />;
  if (error) return <Alert title="Error!" color="red">{error}</Alert>;
  if (!kelasInfo) return <Alert color="yellow">Kelas tidak ditemukan.</Alert>;
  
  return (
    <Box>
      <Breadcrumbs mb="md">
        <Anchor component={Link} to="/dashboard/dosen/kelas">Kelas Ajar Saya</Anchor>
        <Text>{kelasInfo.nama_matkul}</Text>
      </Breadcrumbs>
      
      <Title order={2}>{kelasInfo.nama_matkul}</Title> 
      <Text c="dimmed" mb="lg">
        Kelas: {kelasInfo.nama_kelas} | Dosen: {kelasInfo.nama_dosen}
      </Text>

      <Tabs defaultValue="materi" variant="outline">
        <Tabs.List>
          <Tabs.Tab value="materi" leftSection={<IconBook size={16}/>}>Materi Ajar</Tabs.Tab>
          <Tabs.Tab value="tugas" leftSection={<IconChecklist size={16}/>}>Tugas & Nilai</Tabs.Tab>
          <Tabs.Tab value="presensi" leftSection={<IconClock size={16}/>}>Presensi Kelas</Tabs.Tab>
          <Tabs.Tab value="forum" leftSection={<IconMessage size={16}/>}>Forum Diskusi</Tabs.Tab>
          {/* (2) Tab Baru */}
          <Tabs.Tab value="mahasiswa" leftSection={<IconUsers size={16}/>}>Peserta Kelas</Tabs.Tab>
        </Tabs.List>
        
        <Tabs.Panel value="materi" pt="md">
          <MateriDosenTab kelasId={kelasId} /> 
        </Tabs.Panel>
        
        <Tabs.Panel value="tugas" pt="md">
          <TugasDosenTab kelasId={kelasId} /> 
        </Tabs.Panel>
        
        <Tabs.Panel value="presensi" pt="md">
          <PresensiDosenTab kelasId={kelasId} /> 
        </Tabs.Panel>
        
        <Tabs.Panel value="forum" pt="md">
          <ForumTab kelasId={kelasId} /> 
        </Tabs.Panel>

        {/* (3) Panel Baru */}
        <Tabs.Panel value="mahasiswa" pt="md">
          <MahasiswaKelasTab kelasId={kelasId} />
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}

export default KelasDosenDetailPage;