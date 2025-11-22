// src/pages/dosen/RepositoryDosenPage.jsx

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Button, Group, Box, Badge, Table, 
  ActionIcon, Paper, Loader, Alert
} from '@mantine/core';
import { IconUpload, IconTrash, IconFileDownload } from '@tabler/icons-react';
import axios from 'axios';
import { API, ASSETS_URL } from '../../config/api';
import UploadRepositoryModal from './UploadRepositoryModal';

function RepositoryDosenPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      const res = await axios.get(API.REPOSITORY.GET_MY, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    if(!confirm("Hapus karya ini?")) return;
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.REPOSITORY.DELETE, { repository_id: id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (e) { alert("Gagal hapus"); }
  };

  const getStatusColor = (status) => {
    if (status === 'approved') return 'green';
    if (status === 'rejected') return 'red';
    return 'yellow';
  }

  // Fungsi untuk cek apakah boleh hapus
  const canDelete = (status) => {
    return status === 'pending' || status === 'rejected';
  }

  return (
    <Box>
      <UploadRepositoryModal 
        opened={modalOpen} 
        close={() => setModalOpen(false)} 
        onUploaded={fetchData} 
      />

      <Group justify="space-between" mb="lg">
        <Title order={2}>Repository & Publikasi Saya</Title>
        <Button leftSection={<IconUpload size={18}/>} onClick={() => setModalOpen(true)}>
          Unggah Karya Baru
        </Button>
      </Group>

      {loading ? <Loader /> : (
        <Paper withBorder radius="md">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Judul</Table.Th>
                <Table.Th>Tipe</Table.Th>
                <Table.Th>Tahun</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Aksi</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.length > 0 ? data.map(item => (
                <Table.Tr key={item.repository_id}>
                  <Table.Td>
                    <Text fw={500} lineClamp={1}>{item.judul}</Text>
                    <Text size="xs" c="dimmed">Upload: {new Date(item.tanggal_upload).toLocaleDateString('id-ID')}</Text>
                  </Table.Td>
                  <Table.Td><Badge variant="outline">{item.tipe}</Badge></Table.Td>
                  <Table.Td>{item.tahun}</Table.Td>
                  <Table.Td>
                    <Badge color={getStatusColor(item.status)}>{item.status}</Badge>
                    {item.status === 'rejected' && (
                      <Text size="xs" c="red" mt={4}>Karya ditolak, bisa dihapus atau upload ulang</Text>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <ActionIcon component="a" href={`${ASSETS_URL}/${item.file_path}`} target="_blank" color="blue" variant="light">
                        <IconFileDownload size={16} />
                      </ActionIcon>
                      {/* Dosen bisa hapus jika status pending ATAU rejected */}
                      {canDelete(item.status) && (
                        <ActionIcon color="red" variant="light" onClick={() => handleDelete(item.repository_id)}>
                          <IconTrash size={16} />
                        </ActionIcon>
                      )}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              )) : (
                <Table.Tr><Table.Td colSpan={5} align="center">Belum ada karya yang diunggah.</Table.Td></Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Paper>
      )}
    </Box>
  );
}

export default RepositoryDosenPage;