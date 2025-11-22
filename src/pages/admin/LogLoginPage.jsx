import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Box, Badge, ScrollArea, Paper
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

function LogLoginPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fungsi fetch data
  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.STATS.LOGIN_LOGS, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setLogs(response.data);
    } catch (err) {
      console.error("Gagal fetch logs:", err);
      setError(err.response?.data?.message || 'Gagal mengambil data log login.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []); // [] = jalankan sekali

  if (loading) return <Loader />;

  return (
    <Box>
      <Title order={2} mb="lg">Log Login Pengguna</Title>
      <Text c="dimmed" mb="md">Menampilkan 100 aktivitas login terakhir dari semua pengguna.</Text>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}

      <Paper withBorder radius="md" style={{ overflow: 'hidden' }}>
        <ScrollArea>
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Waktu Login</Table.Th>
                <Table.Th>Nama Pengguna</Table.Th>
                <Table.Th>NIM / NIP</Table.Th>
                <Table.Th>Role</Table.Th>
                <Table.Th>IP Address</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <Table.Tr key={log.log_id}>
                    <Table.Td>{new Date(log.waktu_login).toLocaleString('id-ID')}</Table.Td>
                    <Table.Td>{log.nama_lengkap}</Table.Td>
                    <Table.Td>{log.nomor_induk}</Table.Td>
                    <Table.Td>
                      <Badge color={
                          log.role === 'admin' ? 'blue' :
                          log.role === 'dosen' ? 'grape' : 'teal'
                        }
                        variant="light"
                      >
                        {log.role}
                      </Badge>
                    </Table.Td>
                    <Table.Td>{log.ip_address}</Table.Td>
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={5} align="center">
                    <Text c="dimmed">Belum ada riwayat login.</Text>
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

export default LogLoginPage;