// src/pages/mahasiswa/TugasMahasiswaPage.jsx
// (VERSI FINAL - FIX FILTER IS NOT A FUNCTION)

import React, { useState, useEffect } from 'react';
import { Title, Text, Loader, Alert, Badge, SimpleGrid, Card, Group, Button, Tabs, Box } from '@mantine/core';
import { IconClock, IconCheck, IconUpload, IconFileDownload, IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';
import { API, ASSETS_URL } from '../../config/api';
import SubmitTugasModal from './SubmitTugasModal';

function TugasMahasiswaPage() {
  const [tasks, setTasks] = useState([]); // Default harus array kosong []
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const res = await axios.get(API.TUGAS.GET_ALL_MHS, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // PENJAGA: Pastikan data adalah Array
      if (Array.isArray(res.data)) {
        setTasks(res.data);
      } else {
        console.error("Data bukan array:", res.data);
        setTasks([]); // Set kosong jika data aneh
      }
    } catch (err) { 
      console.error(err);
      setError("Gagal memuat daftar tugas.");
      setTasks([]); // Set kosong jika error
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleOpenModal = (task) => {
    setSelectedTask(task);
    setModalOpen(true);
  };

  // (1) PASTIKAN TASKS ADALAH ARRAY SEBELUM DI-FILTER
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  
  const pendingTasks = safeTasks.filter(t => !t.pengumpulan_id);
  const submittedTasks = safeTasks.filter(t => t.pengumpulan_id);

  const TaskCard = ({ t }) => {
    const isLate = new Date() > new Date(t.tanggal_deadline);
    return (
      <Card shadow="sm" p="lg" radius="md" withBorder mb="sm">
        <Group justify="space-between" mb="xs">
          <Badge color="blue" variant="light">{t.nama_matkul}</Badge>
          {t.nilai ? <Badge color="green">Nilai: {t.nilai}</Badge> : 
           (isLate && !t.pengumpulan_id ? <Badge color="red">Terlewat</Badge> : 
           (t.pengumpulan_id ? <Badge color="teal">Sudah Dikumpul</Badge> : <Badge color="yellow">Belum Dikumpul</Badge>))}
        </Group>
        <Text fw={700} size="lg" mt="xs">{t.judul}</Text>
        <Text size="sm" c="dimmed" lineClamp={2} mb="md">{t.instruksi}</Text>
        
        <Group justify="space-between" mt="md">
          <Group gap="xs">
             <IconClock size={16} color="gray"/>
             <Text size="sm" c={isLate ? 'red' : 'dimmed'}>
               Deadline: {new Date(t.tanggal_deadline).toLocaleString('id-ID')}
             </Text>
          </Group>
          <Group>
             {t.file_lampiran && (
               <Button component="a" href={`${ASSETS_URL}/${t.file_lampiran}`} target="_blank" size="xs" variant="default" leftSection={<IconFileDownload size={14}/>}>Soal</Button>
             )}
             {(!isLate || t.pengumpulan_id) && (
               <Button size="xs" onClick={() => handleOpenModal(t)} leftSection={<IconUpload size={14}/>}>
                 {t.pengumpulan_id ? 'Revisi' : 'Kumpul'}
               </Button>
             )}
          </Group>
        </Group>
      </Card>
    );
  };

  if(loading) return <Loader />;
  
  return (
    <Box>
      {error && <Alert color="red" icon={<IconAlertCircle/>} mb="md">{error}</Alert>}
      
      <SubmitTugasModal opened={modalOpen} close={() => setModalOpen(false)} tugas={selectedTask} onSubmitted={fetchData} />
      <Title order={2} mb="lg">Tugas Saya</Title>
      
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List mb="md">
          <Tabs.Tab value="pending" leftSection={<IconClock size={16}/>}>Belum Dikerjakan ({pendingTasks.length})</Tabs.Tab>
          <Tabs.Tab value="submitted" leftSection={<IconCheck size={16}/>}>Riwayat / Selesai ({submittedTasks.length})</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="pending">
          {pendingTasks.length > 0 ? pendingTasks.map(t => <TaskCard key={t.tugas_id} t={t}/>) : <Text c="dimmed">Hore! Tidak ada tugas pending.</Text>}
        </Tabs.Panel>
        <Tabs.Panel value="submitted">
          {submittedTasks.length > 0 ? submittedTasks.map(t => <TaskCard key={t.tugas_id} t={t}/>) : <Text c="dimmed">Belum ada riwayat tugas.</Text>}
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}
export default TugasMahasiswaPage;