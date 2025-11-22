// src/pages/dosen/MahasiswaKelasTab.jsx

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Loader, Table, Group, Avatar, Badge, 
  Card, Title, Alert 
} from '@mantine/core';
import { IconUsers, IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';
import { API } from '../../config/api'; // Import Pusat Kontrol

function MahasiswaKelasTab({ kelasId }) {
  const [mahasiswaList, setMahasiswaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMahasiswa = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('userToken');
        // Kita pakai API yang sudah ada
        const response = await axios.get(`${API.KELAS.GET_MAHASISWA}?kelas_id=${kelasId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setMahasiswaList(response.data);
      } catch (err) {
        console.error("Gagal fetch mahasiswa:", err);
        setError('Gagal memuat daftar mahasiswa.');
      } finally {
        setLoading(false);
      }
    };

    fetchMahasiswa();
  }, [kelasId]);

  if (loading) return <Loader />;

  if (error) {
    return (
      <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Card withBorder shadow="sm" radius="md">
        <Group mb="md">
          <IconUsers size={24} color="blue" />
          <Title order={4}>Daftar Peserta Kelas ({mahasiswaList.length})</Title>
        </Group>

        {mahasiswaList.length > 0 ? (
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Profil</Table.Th>
                <Table.Th>NIM</Table.Th>
                <Table.Th>Nama Lengkap</Table.Th>
                <Table.Th>Prodi</Table.Th>
                <Table.Th>Email</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {mahasiswaList.map((mhs) => (
                <Table.Tr key={mhs.user_id}>
                  <Table.Td>
                    <Avatar color="blue" radius="xl">
                      {mhs.nama_lengkap.charAt(0).toUpperCase()}
                    </Avatar>
                  </Table.Td>
                  <Table.Td>
                    <Text fw={500}>{mhs.nomor_induk}</Text>
                  </Table.Td>
                  <Table.Td>{mhs.nama_lengkap}</Table.Td>
                  <Table.Td>
                    <Badge color="cyan" variant="light">
                      {mhs.nama_prodi || '-'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">{mhs.email}</Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        ) : (
          <Text c="dimmed" ta="center" py="xl">
            Belum ada mahasiswa yang terdaftar di kelas ini.
          </Text>
        )}
      </Card>
    </Box>
  );
}

export default MahasiswaKelasTab;