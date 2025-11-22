import { API, ASSETS_URL } from '../../config/api';    
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Title, Text, Tabs, Box, Group, Breadcrumbs, Anchor, 
  Loader, Alert 
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

import MateriTab from './MateriTab'; 
import TugasMahasiswaTab from './TugasMahasiswaTab';
import PresensiMahasiswaTab from './PresensiMahasiswaTab'; // <-- (1) Impor
import ForumTab from '../forum/ForumTab';
     
const items = [
    { value: 'materi', label: 'Materi Ajar' },
    { value: 'tugas', label: 'Tugas & Laporan' },
    { value: 'presensi', label: 'Presensi QR' }, // <-- (2) Aktifkan
    { value: 'forum', label: 'Forum Diskusi'},
];

function KelasMahasiswaDetailPage() {
  const { kelasId } = useParams(); 
  const [kelasInfo, setKelasInfo] = useState(null); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- FUNGSI FETCH DETAIL KELAS ---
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
        <Anchor component={Link} to="/dashboard/mahasiswa/kelas">Kelas Saya</Anchor>
        <Text>{kelasInfo.nama_matkul}</Text>
      </Breadcrumbs>
      
      <Title order={2}>{kelasInfo.nama_matkul}</Title> 
      <Text c="dimmed" mb="lg">
        Kelas: {kelasInfo.nama_kelas} | Dosen: {kelasInfo.nama_dosen}
      </Text>

      <Tabs defaultValue="materi" variant="outline">
        <Tabs.List>
          {items.map(item => (
            <Tabs.Tab key={item.value} value={item.value} disabled={item.disabled}>
              {item.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        
        <Tabs.Panel value="materi" pt="md">
          <MateriTab kelasId={kelasId} /> 
        </Tabs.Panel>
        
        <Tabs.Panel value="tugas" pt="md">
          <TugasMahasiswaTab kelasId={kelasId} /> 
        </Tabs.Panel>
        
        <Tabs.Panel value="presensi" pt="md">
          <PresensiMahasiswaTab kelasId={kelasId} /> {/* <-- (3) Ganti */}
        </Tabs.Panel>
        
        <Tabs.Panel value="forum" pt="md">
          <ForumTab kelasId={kelasId} />
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}

export default KelasMahasiswaDetailPage;