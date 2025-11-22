// src/pages/dosen/TugasDosenPage.jsx

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Loader, Alert, Group, Box, Badge,
  Table, Button, Paper, SimpleGrid, ThemeIcon
} from '@mantine/core';
import { 
  IconAlertCircle, IconChecklist, IconClock, IconAlertTriangle, IconArrowRight 
} from '@tabler/icons-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { API } from '../../config/api';

function TugasDosenPage() {
  const [tugasList, setTugasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('userToken');
        const response = await axios.get(API.TUGAS.GET_DOSEN_OVERVIEW, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setTugasList(response.data);
      } catch (err) {
        setError('Gagal memuat data tugas.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader />;
  if (error) return <Alert color="red" title="Error" icon={<IconAlertCircle/>}>{error}</Alert>;

  // Hitung Statistik Ringkas
  const totalTugas = tugasList.length;
  const totalPerluDinilai = tugasList.reduce((acc, curr) => acc + parseInt(curr.belum_dinilai), 0);

  return (
    <Box>
      <Title order={2} mb="lg">Manajemen Tugas & Penilaian</Title>
      
      {/* Kartu Statistik */}
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg" mb="xl">
         <Paper withBorder p="md" radius="md">
            <Group>
                <ThemeIcon size="xl" radius="md" variant="light" color="blue">
                    <IconChecklist size={28} />
                </ThemeIcon>
                <Box>
                    <Text c="dimmed" size="xs" tt="uppercase" fw={700}>Total Tugas Diberikan</Text>
                    <Text fw={700} size="xl">{totalTugas}</Text>
                </Box>
            </Group>
         </Paper>
         <Paper withBorder p="md" radius="md">
            <Group>
                <ThemeIcon size="xl" radius="md" variant="light" color={totalPerluDinilai > 0 ? 'red' : 'green'}>
                    <IconAlertTriangle size={28} />
                </ThemeIcon>
                <Box>
                    <Text c="dimmed" size="xs" tt="uppercase" fw={700}>Submission Belum Dinilai</Text>
                    <Text fw={700} size="xl" c={totalPerluDinilai > 0 ? 'red' : 'green'}>{totalPerluDinilai}</Text>
                </Box>
            </Group>
         </Paper>
      </SimpleGrid>

      <Paper withBorder radius="md" overflow="hidden">
        <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
                <Table.Tr>
                    <Table.Th>Judul Tugas</Table.Th>
                    <Table.Th>Kelas</Table.Th>
                    <Table.Th>Deadline</Table.Th>
                    <Table.Th>Total Masuk</Table.Th>
                    <Table.Th>Perlu Dinilai</Table.Th>
                    <Table.Th>Aksi</Table.Th>
                </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
                {tugasList.length > 0 ? (
                    tugasList.map(tugas => (
                        <Table.Tr key={tugas.tugas_id}>
                            <Table.Td>
                                <Text fw={500}>{tugas.judul}</Text>
                            </Table.Td>
                            <Table.Td>
                                <Text size="sm">{tugas.nama_matkul}</Text>
                                <Badge size="xs" color="gray" variant="outline">{tugas.nama_kelas}</Badge>
                            </Table.Td>
                            <Table.Td>
                                <Group gap={4}>
                                    <IconClock size={14} color="gray"/>
                                    <Text size="sm">{new Date(tugas.tanggal_deadline).toLocaleDateString('id-ID')}</Text>
                                </Group>
                            </Table.Td>
                            <Table.Td>
                                <Badge variant="light" color="blue">{tugas.total_submisi}</Badge>
                            </Table.Td>
                            <Table.Td>
                                {parseInt(tugas.belum_dinilai) > 0 ? (
                                    <Badge variant="filled" color="red">{tugas.belum_dinilai} Belum</Badge>
                                ) : (
                                    <Badge variant="light" color="green">Selesai</Badge>
                                )}
                            </Table.Td>
                            <Table.Td>
                                <Button 
                                    component={Link}
                                    // Link langsung ke halaman penilaian yang sudah kita buat sebelumnya
                                    to={`/dashboard/dosen/kelas/${tugas.kelas_id}/tugas/${tugas.tugas_id}/submissions`}
                                    size="xs"
                                    variant="light"
                                    rightSection={<IconArrowRight size={14}/>}
                                >
                                    Periksa
                                </Button>
                            </Table.Td>
                        </Table.Tr>
                    ))
                ) : (
                    <Table.Tr>
                        <Table.Td colSpan={6} align="center">Belum ada tugas yang dibuat.</Table.Td>
                    </Table.Tr>
                )}
            </Table.Tbody>
        </Table>
      </Paper>
    </Box>
  );
}

export default TugasDosenPage;