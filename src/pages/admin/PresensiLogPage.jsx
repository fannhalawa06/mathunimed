import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Box, Badge, ScrollArea,
  Paper, Group, Button, Container, Stack
} from '@mantine/core';
import { IconAlertCircle, IconRefresh, IconDownload } from '@tabler/icons-react';
import axios from 'axios';

// Helper
const getStatusColor = (status) => {
    if (status === 'hadir') return 'green';
    if (status === 'telat') return 'orange';
    if (status === 'alpha') return 'red';
    if (status === 'izin') return 'blue';
    if (status === 'sakit') return 'yellow';
    return 'gray'; 
};

const getStatusText = (status) => {
    const statusMap = {
        'hadir': 'Hadir',
        'telat': 'Terlambat',
        'alpha': 'Alpha',
        'izin': 'Izin',
        'sakit': 'Sakit'
    };
    return statusMap[status] || status;
};

function PresensiLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fungsi fetch data
  const fetchLogs = async () => {
    setRefreshing(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.PRESENSI.GET_ALL_LOGS_ADMIN, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setLogs(response.data);
    } catch (err) {
      console.error("Gagal fetch logs:", err);
      setError(err.response?.data?.message || 'Gagal mengambil data log presensi.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Fungsi export data
  const handleExport = () => {
    const csvContent = [
      ['Waktu Scan', 'Nama Mahasiswa', 'NIM', 'Mata Kuliah', 'Kelas', 'Pertemuan', 'Status', 'Dosen'],
      ...logs.map(log => [
        new Date(log.waktu_scan).toLocaleString('id-ID'),
        log.nama_mahasiswa,
        log.nim_mahasiswa,
        log.nama_matkul,
        log.nama_kelas,
        log.pertemuan_ke,
        getStatusText(log.status_kehadiran),
        log.nama_dosen
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `log-presensi-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <Container>
        <Loader size="lg" />
        <Text ml="md">Memuat data presensi...</Text>
      </Container>
    );
  }

  return (
    <Container size="xl">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between">
          <div>
            <Title order={2}>Log & Monitoring Presensi QR</Title>
            <Text c="dimmed">
              Menampilkan {logs.length} log presensi terbaru dari semua kelas
            </Text>
          </div>
          <Group>
            <Button
              variant="light"
              leftSection={<IconDownload size={16} />}
              onClick={handleExport}
              disabled={logs.length === 0}
            >
              Export CSV
            </Button>
            <Button
              variant="filled"
              leftSection={<IconRefresh size={16} />}
              onClick={fetchLogs}
              loading={refreshing}
            >
              Refresh
            </Button>
          </Group>
        </Group>

        {/* Error Alert */}
        {error && (
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            title="Error!" 
            color="red" 
            withCloseButton
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        )}

        {/* Table */}
        <Paper withBorder radius="md" style={{ overflow: 'hidden' }}>
          <ScrollArea>
            <Table striped highlightOnHover withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Waktu Scan</Table.Th>
                  <Table.Th>Mahasiswa</Table.Th>
                  <Table.Th>NIM</Table.Th>
                  <Table.Th>Mata Kuliah</Table.Th>
                  <Table.Th>Kelas</Table.Th>
                  <Table.Th>Pert. Ke-</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Dosen</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {logs.length > 0 ? (
                  logs.map((log) => (
                    <Table.Tr key={log.log_id}>
                      <Table.Td>
                        <Text size="sm">
                          {new Date(log.waktu_scan).toLocaleDateString('id-ID')}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {new Date(log.waktu_scan).toLocaleTimeString('id-ID')}
                        </Text>
                      </Table.Td>
                      <Table.Td>{log.nama_mahasiswa}</Table.Td>
                      <Table.Td>
                        <Badge variant="light" color="blue">
                          {log.nim_mahasiswa}
                        </Badge>
                      </Table.Td>
                      <Table.Td>{log.nama_matkul}</Table.Td>
                      <Table.Td>
                        <Badge variant="outline">
                          {log.nama_kelas}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Badge variant="light" color="grape">
                          {log.pertemuan_ke}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Badge 
                          color={getStatusColor(log.status_kehadiran)}
                          variant="filled"
                        >
                          {getStatusText(log.status_kehadiran)}
                        </Badge>
                      </Table.Td>
                      <Table.Td>{log.nama_dosen}</Table.Td>
                    </Table.Tr>
                  ))
                ) : (
                  <Table.Tr>
                    <Table.Td colSpan={8}>
                      <Box py="xl" ta="center">
                        <Text c="dimmed" size="lg">
                          Belum ada riwayat presensi
                        </Text>
                        <Text c="dimmed" size="sm" mt="xs">
                          Data presensi akan muncul setelah mahasiswa melakukan scan QR
                        </Text>
                      </Box>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Paper>

        {/* Statistics */}
        {logs.length > 0 && (
          <Paper withBorder p="md" radius="md">
            <Title order={4} mb="md">Statistik Presensi</Title>
            <Group>
              <Badge size="lg" color="green">
                Hadir: {logs.filter(log => log.status_kehadiran === 'hadir').length}
              </Badge>
              <Badge size="lg" color="orange">
                Telat: {logs.filter(log => log.status_kehadiran === 'telat').length}
              </Badge>
              <Badge size="lg" color="blue">
                Izin: {logs.filter(log => log.status_kehadiran === 'izin').length}
              </Badge>
              <Badge size="lg" color="yellow">
                Sakit: {logs.filter(log => log.status_kehadiran === 'sakit').length}
              </Badge>
              <Badge size="lg" color="red">
                Alpha: {logs.filter(log => log.status_kehadiran === 'alpha').length}
              </Badge>
            </Group>
          </Paper>
        )}
      </Stack>
    </Container>
  );
}

export default PresensiLogPage;