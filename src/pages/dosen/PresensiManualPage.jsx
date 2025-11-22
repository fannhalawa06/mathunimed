import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box, Title, Text, Card, Table, Badge, Button, Group,
  Alert, Loader, Modal, Select, Stack, ActionIcon,
  Paper, Grid, Container, Tabs, NumberInput
} from '@mantine/core';
import { 
  IconArrowBack, IconEdit, IconUsers, IconCalendar,
  IconCheck, IconX, IconClipboardList, IconDatabase,
  IconPlus, IconTrash, IconBug, IconRefresh
} from '@tabler/icons-react';
import axios from 'axios';

function PresensiManualPage() {
  const { kelasId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [dataPresensi, setDataPresensi] = useState(null);
  const [activeTab, setActiveTab] = useState('rekap');
  const [selectedPertemuan, setSelectedPertemuan] = useState(1);

  // SUPER DEBUG SYSTEM
  const superDebug = {
    log: (message, data = null) => {
      const timestamp = new Date().toLocaleString('id-ID');
      console.log(`🔵 [${timestamp}] ${message}`, data || '');
    },
    error: (message, error = null) => {
      const timestamp = new Date().toLocaleString('id-ID');
      console.error(`❌ [${timestamp}] ${message}`, error || '');
    },
    warn: (message, data = null) => {
      const timestamp = new Date().toLocaleString('id-ID');
      console.warn(`⚠️ [${timestamp}] ${message}`, data || '');
    },
    table: (message, data) => {
      console.log(`📊 ${message}:`);
      console.table(data);
    }
  };

  // Fetch data riwayat presensi
  const fetchRiwayatPresensi = async () => {
    setLoading(true);
    setError(null);
    superDebug.log('🔄 Memulai fetch riwayat presensi', { kelasId });
    
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.PRESENSI.GET_RIWAYAT}?kelas_id=${kelasId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      superDebug.log('✅ Fetch riwayat berhasil', { 
        jumlahMahasiswa: response.data?.mahasiswa?.length,
        jumlahPresensi: Object.keys(response.data?.presensi || {}).length 
      });

      // DEBUG DETAIL: Check data yang diterima
      if (response.data?.presensi) {
        superDebug.log('📦 DATA PRESENSI DITERIMA:', {
          keys: Object.keys(response.data.presensi),
          mahasiswa17: response.data.presensi[17] ? Object.keys(response.data.presensi[17]) : 'Tidak ada',
          mahasiswa18: response.data.presensi[18] ? Object.keys(response.data.presensi[18]) : 'Tidak ada'
        });

        // Check status khusus untuk debugging
        if (response.data.presensi[17] && response.data.presensi[17][15]) {
          superDebug.log('🎯 STATUS MHS-17 P-15:', {
            status: response.data.presensi[17][15].status_kehadiran,
            waktu: response.data.presensi[17][15].waktu_scan,
            shouldBe: 'hadir' // Expected value
          });
        }
      }
      
      setDataPresensi(response.data);

      // DEBUG SET STATE
      superDebug.log('🎯 SET DATA PRESENSI DONE', {
        hasData: !!response.data,
        mahasiswaCount: response.data?.mahasiswa?.length
      });

    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Gagal memuat data presensi';
      superDebug.error('❌ Fetch riwayat gagal', { error: errorMsg });
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Handle update status presensi - SUPER DEBUG VERSION
  const handleUpdateStatus = async (mahasiswaId, pertemuanKe, statusBaru) => {
    superDebug.log('🎯🎯🎯 HANDLE UPDATE DIPANGGIL!', {
      mahasiswaId,
      pertemuanKe, 
      statusBaru,
      currentStatus: dataPresensi?.presensi[mahasiswaId]?.[pertemuanKe]?.status_kehadiran,
      waktu: new Date().toLocaleString('id-ID')
    });

    // ⚠️ CEGAH UPDATE JIKA STATUS SAMA
    const currentStatus = dataPresensi?.presensi[mahasiswaId]?.[pertemuanKe]?.status_kehadiran || 'alpha';
    if (currentStatus === statusBaru) {
      superDebug.warn('⚠️ Status sama, skip update', { currentStatus, statusBaru });
      return;
    }

    try {
      const token = localStorage.getItem('userToken');
      
      superDebug.log('🔄 Mengirim request ke backend...', {
        endpoint: API.PRESENSI.UPDATE_STATUS_MANUAL,
        payload: {
          mahasiswa_id: mahasiswaId,
          pertemuan_ke: pertemuanKe,
          status_kehadiran: statusBaru,
          kelas_id: parseInt(kelasId)
        }
      });

      const response = await axios.post(API.PRESENSI.UPDATE_STATUS_MANUAL, 
        {
          mahasiswa_id: mahasiswaId,
          pertemuan_ke: pertemuanKe,
          status_kehadiran: statusBaru,
          kelas_id: parseInt(kelasId)
        },
        {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      superDebug.log('✅✅✅ RESPONSE BACKEND BERHASIL', response.data);

      // ⚠️ PERBAIKAN: Refresh data dari server
      superDebug.log('🔄 Refresh data dari server setelah update');
      await fetchRiwayatPresensi();

      setSuccess(`Status pertemuan ${pertemuanKe} berhasil diupdate dari ${currentStatus} → ${statusBaru}!`);
      setTimeout(() => setSuccess(null), 3000);

    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Gagal mengupdate status';
      superDebug.error('❌❌❌ ERROR UPDATE GAGAL', {
        error: errorMsg,
        response: err.response?.data,
        fullError: err
      });
      setError(errorMsg);
    }
  };

  // Get badge color berdasarkan status
  const getStatusColor = (status) => {
    switch (status) {
      case 'hadir': return 'green';
      case 'telat': return 'orange';
      case 'izin': return 'blue';
      case 'sakit': return 'yellow';
      case 'alpha': return 'red';
      default: return 'gray';
    }
  };

  // Get status label
  const getStatusLabel = (status) => {
    switch (status) {
      case 'hadir': return 'Hadir';
      case 'telat': return 'Terlambat';
      case 'izin': return 'Izin';
      case 'sakit': return 'Sakit';
      case 'alpha': return 'Alpha';
      default: return '-';
    }
  };

  // Hitung statistik per mahasiswa
  const getStatistikMahasiswa = (mahasiswaId) => {
    if (!dataPresensi?.presensi[mahasiswaId]) {
      return { hadir: 0, izin: 0, sakit: 0, alpha: 0, total: 0 };
    }

    const stats = { hadir: 0, telat: 0, izin: 0, sakit: 0, alpha: 0 };
    
    for (let pertemuan = 1; pertemuan <= 16; pertemuan++) {
      const presensi = dataPresensi.presensi[mahasiswaId][pertemuan];
      const status = presensi?.status_kehadiran || 'alpha';
      stats[status] = (stats[status] || 0) + 1;
    }

    stats.total = 16; // Total pertemuan
    return stats;
  };

  // Hitung persentase kehadiran
  const getPersentaseKehadiran = (stats) => {
    const hadir = stats.hadir + stats.telat; // Telat masih dianggap hadir
    return ((hadir / stats.total) * 100).toFixed(1);
  };

  // Effect untuk initial load
  useEffect(() => {
    superDebug.log('🚀 KOMPONEN MOUNT/UPDATE', { 
      kelasId, 
      waktu: new Date().toLocaleString('id-ID'),
      hasDataPresensi: !!dataPresensi 
    });
    fetchRiwayatPresensi();
  }, [kelasId]);

  // Effect untuk debug ketika dataPresensi berubah
  useEffect(() => {
    if (dataPresensi) {
      superDebug.log('📦 DATA PRESENSI UPDATED', {
        mahasiswaCount: dataPresensi.mahasiswa?.length,
        presensiKeys: Object.keys(dataPresensi.presensi || {})
      });
    }
  }, [dataPresensi]);

  if (loading) {
    return (
      <Container>
        <Group justify="center" style={{ height: '200px' }}>
          <Loader size="lg" />
          <Text>Memuat data presensi...</Text>
        </Group>
      </Container>
    );
  }

  return (
    <Container size="xl" p="md">
      {/* Header */}
      <Group justify="space-between" mb="lg">
        <Group>
          <Button 
            component={Link} 
            to={`/dashboard/dosen/kelas/${kelasId}`}
            variant="light"
            leftSection={<IconArrowBack size={16} />}
          >
            Kembali ke Kelas
          </Button>
          <Title order={2}>
            <Group>
              <IconClipboardList size={28} />
              <Text>Kelola Presensi Manual - Kelas {kelasId}</Text>
            </Group>
          </Title>
        </Group>
        
        {/* Debug Actions */}
        <Group>
          <Button
            variant="outline"
            color="blue"
            leftSection={<IconRefresh size={16} />}
            onClick={fetchRiwayatPresensi}
          >
            Refresh Data
          </Button>
          <Button
            variant="outline"
            color="orange"
            leftSection={<IconBug size={16} />}
            onClick={() => {
              superDebug.log('🔧 MANUAL DEBUG CHECK', {
                dataPresensi: !!dataPresensi,
                mahasiswaCount: dataPresensi?.mahasiswa?.length,
                selectedPertemuan,
                currentTime: new Date().toLocaleString('id-ID'),
                // Check specific data
                mhs17P15: dataPresensi?.presensi?.[17]?.[15] || 'Tidak ada',
                mhs18P15: dataPresensi?.presensi?.[18]?.[15] || 'Tidak ada'
              });
            }}
          >
            Debug Check
          </Button>
        </Group>
      </Group>

      {error && (
        <Alert color="red" mb="md" withCloseButton onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert color="green" mb="md" withCloseButton onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="rekap" leftSection={<IconDatabase size={16} />}>
            Rekap Presensi
          </Tabs.Tab>
          <Tabs.Tab value="per-pertemuan" leftSection={<IconCalendar size={16} />}>
            Per Pertemuan
          </Tabs.Tab>
        </Tabs.List>

        {/* Tab 1: Rekap Presensi */}
        <Tabs.Panel value="rekap" pt="md">
          <Card shadow="sm" p="lg" radius="md" withBorder>
            <Title order={3} mb="md">
              <Group>
                <IconUsers size={24} />
                <Text>Rekap Presensi Mahasiswa</Text>
              </Group>
            </Title>

            {dataPresensi?.mahasiswa?.length > 0 ? (
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>NIM</Table.Th>
                    <Table.Th>Nama Mahasiswa</Table.Th>
                    <Table.Th>Hadir</Table.Th>
                    <Table.Th>Telat</Table.Th>
                    <Table.Th>Izin</Table.Th>
                    <Table.Th>Sakit</Table.Th>
                    <Table.Th>Alpha</Table.Th>
                    <Table.Th>Persentase</Table.Th>
                    <Table.Th>Aksi</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {dataPresensi.mahasiswa.map((mahasiswa) => {
                    const stats = getStatistikMahasiswa(mahasiswa.mahasiswa_id);
                    const persentase = getPersentaseKehadiran(stats);
                    
                    // Debug render
                    superDebug.log(`📊 RENDER MAHASISWA: ${mahasiswa.nama}`, {
                      mhsId: mahasiswa.mahasiswa_id,
                      stats,
                      persentase
                    });

                    return (
                      <Table.Tr key={mahasiswa.mahasiswa_id}>
                        <Table.Td>
                          <Text fw={500}>{mahasiswa.nim}</Text>
                        </Table.Td>
                        <Table.Td>{mahasiswa.nama}</Table.Td>
                        <Table.Td>
                          <Badge color="green" variant="light">
                            {stats.hadir}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge color="orange" variant="light">
                            {stats.telat}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge color="blue" variant="light">
                            {stats.izin}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge color="yellow" variant="light">
                            {stats.sakit}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge color="red" variant="light">
                            {stats.alpha}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge color={persentase >= 75 ? 'green' : 'red'} variant="light">
                            {persentase}%
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Button
                            size="xs"
                            leftSection={<IconEdit size={14} />}
                            onClick={() => {
                              setActiveTab('per-pertemuan');
                              superDebug.log('🔀 Pindah ke tab edit untuk:', mahasiswa.nama);
                            }}
                            variant="light"
                            color="blue"
                          >
                            Edit
                          </Button>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            ) : (
              <Paper p="xl" withBorder>
                <Text ta="center" c="dimmed">
                  Belum ada mahasiswa di kelas ini
                </Text>
              </Paper>
            )}
          </Card>
        </Tabs.Panel>

        {/* Tab 2: Per Pertemuan */}
        <Tabs.Panel value="per-pertemuan" pt="md">
          <Card shadow="sm" p="lg" radius="md" withBorder>
            <Group justify="space-between" mb="md">
              <Title order={3}>
                <Group>
                  <IconCalendar size={24} />
                  <Text>Presensi Per Pertemuan</Text>
                </Group>
              </Title>
              
              <Group>
                <Text size="sm">Pertemuan:</Text>
                <NumberInput
                  value={selectedPertemuan}
                  onChange={(value) => {
                    superDebug.log('🔀 Ganti pertemuan:', { dari: selectedPertemuan, ke: value });
                    setSelectedPertemuan(value);
                  }}
                  min={1}
                  max={16}
                  size="sm"
                  style={{ width: '80px' }}
                />
              </Group>
            </Group>

            {dataPresensi?.mahasiswa?.length > 0 ? (
              <Table striped>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>NIM</Table.Th>
                    <Table.Th>Nama Mahasiswa</Table.Th>
                    <Table.Th>Status Saat Ini</Table.Th>
                    <Table.Th>Update Status</Table.Th>
                    <Table.Th>Debug Info</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {dataPresensi.mahasiswa.map((mahasiswa) => {
                    const currentStatus = dataPresensi.presensi[mahasiswa.mahasiswa_id]?.[selectedPertemuan]?.status_kehadiran || 'alpha';
                    const waktuScan = dataPresensi.presensi[mahasiswa.mahasiswa_id]?.[selectedPertemuan]?.waktu_scan;
                    
                    // SUPER DEBUG RENDER
                    superDebug.log(`🎯 RENDER ROW: ${mahasiswa.nama} P${selectedPertemuan}`, {
                      mhsId: mahasiswa.mahasiswa_id,
                      pertemuan: selectedPertemuan,
                      currentStatus,
                      waktuScan,
                      dataExists: !!dataPresensi.presensi[mahasiswa.mahasiswa_id]?.[selectedPertemuan]
                    });

                    return (
                      <Table.Tr key={mahasiswa.mahasiswa_id}>
                        <Table.Td>
                          <Text fw={500}>{mahasiswa.nim}</Text>
                        </Table.Td>
                        <Table.Td>{mahasiswa.nama}</Table.Td>
                        <Table.Td>
                          <Badge 
                            color={getStatusColor(currentStatus)}
                            variant="light"
                          >
                            {getStatusLabel(currentStatus)}
                          </Badge>
                          {waktuScan && (
                            <Text size="xs" c="dimmed" mt={4}>
                              {new Date(waktuScan).toLocaleString('id-ID')}
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Select
                            size="sm"
                            value={currentStatus}
                            onChange={(value) => {
                              superDebug.log('🎯 SELECT ONCHANGE DIPANGGIL!', { 
                                mahasiswa: mahasiswa.nama, 
                                mhsId: mahasiswa.mahasiswa_id,
                                pertemuan: selectedPertemuan,
                                dari: currentStatus, 
                                ke: value 
                              });
                              handleUpdateStatus(mahasiswa.mahasiswa_id, selectedPertemuan, value);
                            }}
                            data={[
                              { value: 'hadir', label: 'Hadir' },
                              { value: 'telat', label: 'Terlambat' },
                              { value: 'izin', label: 'Izin' },
                              { value: 'sakit', label: 'Sakit' },
                              { value: 'alpha', label: 'Alpha' },
                            ]}
                            style={{ width: '140px' }}
                          />
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs" c="dimmed">
                            ID: {mahasiswa.mahasiswa_id}
                            <br />
                            P: {selectedPertemuan}
                            <br />
                            Status: {currentStatus}
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            ) : (
              <Paper p="xl" withBorder>
                <Text ta="center" c="dimmed">
                  Belum ada mahasiswa di kelas ini
                </Text>
              </Paper>
            )}

            {/* Legend */}
            <Paper p="md" mt="md" withBorder bg="gray.0">
              <Text fw={500} mb="xs">Keterangan Status:</Text>
              <Group gap="lg">
                <Group gap="xs">
                  <Badge color="green">Hadir</Badge>
                  <Text size="sm">- Mahasiswa hadir tepat waktu</Text>
                </Group>
                <Group gap="xs">
                  <Badge color="orange">Terlambat</Badge>
                  <Text size="sm">- Hadir tapi terlambat</Text>
                </Group>
                <Group gap="xs">
                  <Badge color="blue">Izin</Badge>
                  <Text size="sm">- Tidak hadir dengan izin</Text>
                </Group>
                <Group gap="xs">
                  <Badge color="yellow">Sakit</Badge>
                  <Text size="sm">- Tidak hadir karena sakit</Text>
                </Group>
                <Group gap="xs">
                  <Badge color="red">Alpha</Badge>
                  <Text size="sm">- Tidak hadir tanpa keterangan</Text>
                </Group>
              </Group>
            </Paper>
          </Card>
        </Tabs.Panel>
      </Tabs>
    </Container>
  );
}

export default PresensiManualPage;