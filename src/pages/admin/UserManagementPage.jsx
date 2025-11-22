import { API } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Table, Loader, Alert, Button, Group, Modal, LoadingOverlay, Box, 
  Badge, TextInput, Card, SimpleGrid, ActionIcon, Flex
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconSearch, IconUser, IconUserShield, IconSchool } from '@tabler/icons-react';
import axios from 'axios';

import AddUserModal from './AddUserModal';
import EditUserModal from './EditUserModal'; 

function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'admin', 'dosen', 'mahasiswa'

  const [addModalOpened, { open: openAddModal, close: closeAddModal }] = useDisclosure(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] = useDisclosure(false);
  const [userToEdit, setUserToEdit] = useState(null);

  // Fungsi fetch data
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      if (!token) throw new Error('Token tidak ditemukan.');

      const response = await axios.get(API.USERS.GET_ALL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setUsers(response.data);
      setFilteredUsers(response.data);
    } catch (err) {
      console.error("Gagal fetch users:", err);
      setError('Gagal mengambil data dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Fungsi untuk filter dan search
  useEffect(() => {
    let result = users;

    // Filter berdasarkan role
    if (activeFilter !== 'all') {
      result = result.filter(user => user.role === activeFilter);
    }

    // Filter berdasarkan search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(user => 
        user.nomor_induk?.toLowerCase().includes(query) ||
        user.nama_lengkap?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query) ||
        user.nama_prodi?.toLowerCase().includes(query)
      );
    }

    setFilteredUsers(result);
  }, [searchQuery, activeFilter, users]);

  // Statistik untuk tombol filter cepat
  const userStats = {
    all: users.length,
    admin: users.filter(user => user.role === 'admin').length,
    dosen: users.filter(user => user.role === 'dosen').length,
    mahasiswa: users.filter(user => user.role === 'mahasiswa').length,
  };

  const handleUserAdded = () => {
    fetchUsers(); 
  };

  const handleUserUpdated = () => {
    fetchUsers(); 
  };

  const showEditModal = (user) => {
    setUserToEdit(user); 
    openEditModal(); 
  };

  const showDeleteConfirm = (user) => {
    setUserToDelete(user); 
    openDeleteModal(); 
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setLoadingDelete(true);
    setError(null);
    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.USERS.DELETE, 
        { user_id: userToDelete.user_id },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setLoadingDelete(false);
      closeDeleteModal(); 
      fetchUsers();
      setUserToDelete(null); 
    } catch (err) {
      console.error("Gagal hapus user:", err);
      setError(err.response?.data?.message || 'Gagal menghapus user.');
      setLoadingDelete(false);
    }
  };

  // Fungsi reset filter
  const resetFilters = () => {
    setSearchQuery('');
    setActiveFilter('all');
  };

  if (loading && users.length === 0) return <Loader />; 

  return (
    <div>
      {/* Modal Tambah User */}
      <AddUserModal 
        opened={addModalOpened}
        close={closeAddModal}
        onUserAdded={handleUserAdded}
      />

      {/* Modal Edit User */}
      {userToEdit && (
        <EditUserModal 
          opened={editModalOpened}
          close={() => {
            closeEditModal();
            setUserToEdit(null); 
          }}
          user={userToEdit}
          onUserUpdated={handleUserUpdated}
        />
      )}

      {/* Modal Konfirmasi Nonaktifkan */}
      <Modal 
        opened={deleteModalOpened} 
        onClose={closeDeleteModal} 
        title="Konfirmasi Nonaktifkan User" 
        centered
      >
        <LoadingOverlay visible={loadingDelete} />
        <Text>
          Apakah Anda yakin ingin menonaktifkan user: 
          <Text fw={700} component="span" ml={5}>{userToDelete?.nama_lengkap}</Text>
          ({userToDelete?.nomor_induk})?
        </Text>
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={closeDeleteModal}>
            Batal
          </Button>
          <Button color="red" onClick={handleDeleteUser} loading={loadingDelete}>
            Ya, Nonaktifkan
          </Button>
        </Group>
      </Modal>

      {/* --- Konten Halaman --- */}
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen User</Title>
        <Button color="green" onClick={openAddModal}>
          Tambah User Baru
        </Button>
      </Group>

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}

      {/* --- Card Filter Cepat --- */}
      <Card shadow="sm" padding="lg" radius="md" withBorder mb="md">
        <Text fw={500} mb="sm">Filter Cepat</Text>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
          <Card 
            withBorder 
            padding="md" 
            style={{ 
              cursor: 'pointer',
              borderColor: activeFilter === 'all' ? '#228be6' : undefined,
              backgroundColor: activeFilter === 'all' ? '#f8f9fa' : undefined
            }}
            onClick={() => setActiveFilter('all')}
          >
            <Flex align="center" gap="sm">
              <ActionIcon variant="light" color="blue" size="lg">
                <IconUser size={20} />
              </ActionIcon>
              <div>
                <Text fw={600}>{userStats.all}</Text>
                <Text size="sm" c="dimmed">Semua User</Text>
              </div>
            </Flex>
          </Card>

          <Card 
            withBorder 
            padding="md"
            style={{ 
              cursor: 'pointer',
              borderColor: activeFilter === 'admin' ? '#fa5252' : undefined,
              backgroundColor: activeFilter === 'admin' ? '#fff5f5' : undefined
            }}
            onClick={() => setActiveFilter('admin')}
          >
            <Flex align="center" gap="sm">
              <ActionIcon variant="light" color="red" size="lg">
                <IconUserShield size={20} />
              </ActionIcon>
              <div>
                <Text fw={600}>{userStats.admin}</Text>
                <Text size="sm" c="dimmed">Admin</Text>
              </div>
            </Flex>
          </Card>

          <Card 
            withBorder 
            padding="md"
            style={{ 
              cursor: 'pointer',
              borderColor: activeFilter === 'dosen' ? '#40c057' : undefined,
              backgroundColor: activeFilter === 'dosen' ? '#f8fff9' : undefined
            }}
            onClick={() => setActiveFilter('dosen')}
          >
            <Flex align="center" gap="sm">
              <ActionIcon variant="light" color="green" size="lg">
                <IconUser size={20} />
              </ActionIcon>
              <div>
                <Text fw={600}>{userStats.dosen}</Text>
                <Text size="sm" c="dimmed">Dosen</Text>
              </div>
            </Flex>
          </Card>

          <Card 
            withBorder 
            padding="md"
            style={{ 
              cursor: 'pointer',
              borderColor: activeFilter === 'mahasiswa' ? '#7950f2' : undefined,
              backgroundColor: activeFilter === 'mahasiswa' ? '#f8f7ff' : undefined
            }}
            onClick={() => setActiveFilter('mahasiswa')}
          >
            <Flex align="center" gap="sm">
              <ActionIcon variant="light" color="violet" size="lg">
                <IconSchool size={20} />
              </ActionIcon>
              <div>
                <Text fw={600}>{userStats.mahasiswa}</Text>
                <Text size="sm" c="dimmed">Mahasiswa</Text>
              </div>
            </Flex>
          </Card>
        </SimpleGrid>
      </Card>

      {/* --- Search Bar --- */}
      <Card shadow="sm" padding="lg" radius="md" withBorder mb="md">
        <Group justify="space-between" mb="sm">
          <Text fw={500}>Pencarian User</Text>
          {(searchQuery !== '' || activeFilter !== 'all') && (
            <Button variant="light" color="gray" size="xs" onClick={resetFilters}>
              Reset Filter
            </Button>
          )}
        </Group>
        <TextInput
          placeholder="Cari berdasarkan NIM, NIP, nama, email, atau prodi..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.currentTarget.value)}
          leftSection={<IconSearch size={16} />}
        />
        {searchQuery !== '' && (
          <Text size="sm" c="dimmed" mt="xs">
            Menampilkan {filteredUsers.length} hasil untuk "{searchQuery}"
            {activeFilter !== 'all' && ` dalam kategori ${activeFilter}`}
          </Text>
        )}
      </Card>

      {/* --- Tabel User --- */}
      <Box style={{ position: 'relative' }}>
        <LoadingOverlay visible={loading} overlayProps={{ blur: 1 }} />
        
        {/* Info Filter Aktif */}
        {(activeFilter !== 'all' || searchQuery !== '') && (
          <Alert color="blue" mb="md">
            <Text size="sm">
              Menampilkan {filteredUsers.length} user 
              {activeFilter !== 'all' && ` dengan role ${activeFilter}`}
              {searchQuery !== '' && ` yang cocok dengan "${searchQuery}"`}
            </Text>
          </Alert>
        )}

        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>NIM / NIP</Table.Th>
              <Table.Th>Nama Lengkap</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Prodi</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <Table.Tr key={user.user_id}>
                  <Table.Td>{user.nomor_induk}</Table.Td>
                  <Table.Td>{user.nama_lengkap}</Table.Td>
                  <Table.Td>{user.email}</Table.Td>
                  <Table.Td>
                    <Badge 
                      color={
                        user.role === 'admin' ? 'red' : 
                        user.role === 'dosen' ? 'green' : 'violet'
                      }
                    >
                      {user.role}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{user.nama_prodi || '-'}</Table.Td>
                  <Table.Td>
                    <Badge color={user.status === 'aktif' ? 'green' : 'red'}>
                      {user.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button 
                      variant="light" 
                      size="xs" 
                      mr="xs"
                      onClick={() => showEditModal(user)}
                    >
                      Edit
                    </Button>

                    {user.status === 'aktif' && (
                      <Button 
                        variant="light" 
                        color="red" 
                        size="xs"
                        onClick={() => showDeleteConfirm(user)}
                      >
                        Nonaktifkan
                      </Button>
                    )}

                    {user.status === 'tidak_aktif' && (
                      <Button 
                        variant="light" 
                        color="blue" 
                        size="xs"
                        onClick={() => showEditModal(user)}
                      >
                        Aktifkan
                      </Button>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={7} align="center">
                  <Text c="dimmed">
                    {searchQuery !== '' || activeFilter !== 'all' 
                      ? 'Tidak ada user yang cocok dengan kriteria pencarian.' 
                      : 'Tidak ada data user.'
                    }
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>
    </div>
  );
}

export default UserManagementPage;