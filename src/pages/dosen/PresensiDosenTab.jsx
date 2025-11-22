import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Box, Text, Alert, Button, Group, Title, 
  Table, Badge, NumberInput, Paper, Center, Grid,
  Card, Stack, ActionIcon, Select, Tabs
} from '@mantine/core';
import { 
  IconAlertCircle, 
  IconClock, 
  IconQrcode,
  IconPlayerPlay, 
  IconPlayerStop,
  IconRefresh,
  IconUsers,
  IconClipboardList
} from '@tabler/icons-react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import PresensiManualPage from './PresensiManualPage';

// Key untuk local storage
const STORAGE_KEY = 'presensi_sesi_aktif';

function PresensiDosenTab({ kelasId }) {
  const [activeTab, setActiveTab] = useState('qr-scanner');
  
  // State yang terpisah untuk memudahkan management
  const [pertemuanKe, setPertemuanKe] = useState(1);
  const [durasiMenit, setDurasiMenit] = useState(15);
  const [sesiAktif, setSesiAktif] = useState(null);
  const [daftarHadir, setDaftarHadir] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [waktuTersisa, setWaktuTersisa] = useState(0);

  const intervalRef = useRef(null);
  const fetchLogRef = useRef(null);

  // Options untuk durasi
  const durasiOptions = [
    { value: '5', label: '5 Menit' },
    { value: '10', label: '10 Menit' },
    { value: '15', label: '15 Menit' },
    { value: '20', label: '20 Menit' },
    { value: '30', label: '30 Menit' },
    { value: '45', label: '45 Menit' },
    { value: '60', label: '1 Jam' },
  ];

  // Load state dari local storage saat pertama render
  const loadInitialState = useCallback(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        
        // Cek apakah sesi masih valid (belum expired) dan untuk kelas yang sama
        if (parsed.kelasId === kelasId && parsed.sesiAktif) {
          const waktuTutup = new Date(parsed.sesiAktif.waktu_tutup);
          const sekarang = new Date();
          
          if (waktuTutup > sekarang) {
            setPertemuanKe(parsed.pertemuanKe || 1);
            setDurasiMenit(parsed.durasiMenit || 15);
            setSesiAktif(parsed.sesiAktif);
            setDaftarHadir(parsed.daftarHadir || []);
            console.log('State loaded from localStorage:', parsed);
            return true;
          } else {
            // Sesi sudah expired, hapus dari storage
            console.log('Sesi expired, cleaning localStorage');
            localStorage.removeItem(STORAGE_KEY);
          }
        }
      }
    } catch (err) {
      console.error('Error loading from localStorage:', err);
      localStorage.removeItem(STORAGE_KEY);
    }
    return false;
  }, [kelasId]);

  // Save state ke local storage
  const saveStateToStorage = useCallback(() => {
    const stateToSave = {
      pertemuanKe,
      durasiMenit,
      sesiAktif,
      daftarHadir,
      kelasId
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    console.log('State saved to localStorage:', stateToSave);
  }, [pertemuanKe, durasiMenit, sesiAktif, daftarHadir, kelasId]);

  // Effect untuk load initial state
  useEffect(() => {
    loadInitialState();
  }, [loadInitialState]);

  // Effect untuk save state ketika ada perubahan
  useEffect(() => {
    if (sesiAktif) {
      saveStateToStorage();
    }
  }, [sesiAktif, daftarHadir, saveStateToStorage]);

  // --- Cleanup Intervals ---
  const cleanupIntervals = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (fetchLogRef.current) {
      clearInterval(fetchLogRef.current);
      fetchLogRef.current = null;
    }
  }, []);

  // --- Cleanup Frontend State ---
  const cleanupFrontendState = useCallback(() => {
    cleanupIntervals();
    setSesiAktif(null);
    setDaftarHadir([]);
    localStorage.removeItem(STORAGE_KEY);
  }, [cleanupIntervals]);

  // Fetch log presensi
  const fetchLogPresensi = useCallback(async () => {
    if (!sesiAktif?.sesi_id) return;
    
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(`${API.PRESENSI.GET_LOG}?sesi_id=${sesiAktif.sesi_id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.data && Array.isArray(response.data)) {
        setDaftarHadir(response.data);
        console.log('Data presensi updated:', response.data.length, 'records');
      }
    } catch (err) {
      console.warn("Gagal fetch log presensi:", err);
    }
  }, [sesiAktif]);

  // --- Timer Countdown ---
  useEffect(() => {
    if (sesiAktif && sesiAktif.waktu_tutup) {
      const updateTimer = () => {
        const now = new Date();
        const waktuTutup = new Date(sesiAktif.waktu_tutup);
        const sisa = Math.floor((waktuTutup - now) / 1000);
        
        setWaktuTersisa(sisa > 0 ? sisa : 0);
        
        // Auto tutup sesi hanya jika waktu benar-benar habis
        if (sisa <= 0) {
          console.log('Sesi expired automatically');
          cleanupFrontendState();
          setSuccess('Sesi presensi telah berakhir secara otomatis.');
        }
      };
      
      // Initial update
      updateTimer();
      
      // Start interval
      intervalRef.current = setInterval(updateTimer, 1000);
      
      // Cleanup
      return () => {
        cleanupIntervals();
      };
    }
  }, [sesiAktif, cleanupIntervals, cleanupFrontendState]);

  // --- Auto Refresh Daftar Hadir ---
  useEffect(() => {
    if (sesiAktif && waktuTersisa > 0) {
      // Fetch immediately
      fetchLogPresensi();
      
      // Then set up interval
      fetchLogRef.current = setInterval(fetchLogPresensi, 3000); // Refresh setiap 3 detik
      
      return () => {
        if (fetchLogRef.current) {
          clearInterval(fetchLogRef.current);
        }
      };
    }
  }, [sesiAktif, waktuTersisa, fetchLogPresensi]);

  // --- Cek Sesi Aktif dari Backend saat Load ---
  useEffect(() => {
    const checkSesiAktifFromBackend = async () => {
      if (sesiAktif?.sesi_id) {
        try {
          const token = localStorage.getItem('userToken');
          // Cek apakah sesi masih aktif di backend
          const response = await axios.get(`${API.PRESENSI.GET_LOG}?sesi_id=${sesiAktif.sesi_id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          // Jika berhasil fetch, sesi masih ada
          console.log('Sesi masih aktif di backend');
          
          // Update daftar hadir dengan data terbaru
          if (response.data && Array.isArray(response.data)) {
            setDaftarHadir(response.data);
          }
        } catch (err) {
          // Jika error, mungkin sesi sudah dihapus/ditutup di backend
          console.log('Sesi tidak ditemukan di backend, reset state');
          cleanupFrontendState();
        }
      }
    };

    if (sesiAktif) {
      checkSesiAktifFromBackend();
    }
  }, [sesiAktif, cleanupFrontendState]);

  const handleBukaSesi = async () => {
    if (!pertemuanKe || pertemuanKe < 1) {
      setError('Pertemuan harus diisi dengan angka positif');
      return;
    }

    if (!durasiMenit || durasiMenit < 1) {
      setError('Durasi harus diisi dengan angka positif');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const token = localStorage.getItem('userToken');
      
      console.log('Membuka sesi presensi:', {
        kelas_id: kelasId, 
        pertemuan_ke: pertemuanKe,
        durasi_menit: durasiMenit
      });

      const response = await axios.post(API.PRESENSI.BUKA_SESI, 
        { 
          kelas_id: kelasId, 
          pertemuan_ke: pertemuanKe,
          durasi_menit: durasiMenit
        },
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          } 
        }
      );
      
      const sessionData = response.data;
      console.log('Sesi berhasil dibuka:', sessionData);
      
      setSesiAktif(sessionData);
      setDaftarHadir([]);
      setSuccess(`Sesi presensi pertemuan ${pertemuanKe} berhasil dibuka untuk ${durasiMenit} menit!`);
      
      // Immediately start fetching logs
      setTimeout(() => {
        fetchLogPresensi();
      }, 1000);
      
    } catch (err) {
      console.error('Error buka sesi:', err);
      setError(err.response?.data?.message || 'Gagal membuka sesi presensi.');
    } finally {
      setLoading(false);
    }
  };

  // Dalam komponen PresensiDosenTab, perbaiki handleTutupSesi:

const handleTutupSesi = async () => {
  if (loading) return; // Prevent double click
  
  setLoading(true);
  setError(null);
  setSuccess(null);
  
  try {
    const token = localStorage.getItem('userToken');
    
    if (sesiAktif?.sesi_id) {
      console.log('🔄 Menutup sesi:', sesiAktif.sesi_id);
      
      const response = await axios.post(API.PRESENSI.TUTUP_SESI, 
        { sesi_id: sesiAktif.sesi_id },
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      console.log('✅ Response dari server:', response.data);
      
      // Handle response berdasarkan status already_closed
      if (response.data?.success) {
        // Berhasil menutup sesi
        setSuccess(response.data.message || 'Sesi presensi berhasil ditutup!');
        cleanupFrontendState();
      } else if (response.data?.already_closed) {
        // Sesi sudah ditutup sebelumnya
        setError(response.data.message || 'Sesi ini telah ditutup sebelumnya.');
        cleanupFrontendState();
      } else {
        // Response tidak expected
        console.warn('⚠️ Response tidak expected:', response.data);
        setSuccess('Sesi presensi telah ditutup.');
        cleanupFrontendState();
      }
      
    } else {
      throw new Error('Sesi ID tidak valid');
    }
    
  } catch (err) {
    console.error('❌ Error tutup sesi:', err);
    
    let errorMessage = 'Gagal menutup sesi';
    
    if (err.response?.status === 404) {
      errorMessage = 'Error 404: Endpoint tidak ditemukan.';
    } else if (err.code === 'ECONNABORTED') {
      errorMessage = 'Timeout: Server tidak merespons.';
    } else if (err.response?.data?.message) {
      errorMessage = err.response.data.message;
    } else if (err.message) {
      errorMessage = err.message;
    }
    
    setError(`${errorMessage} Sesi telah ditutup di aplikasi.`);
    cleanupFrontendState();
  } finally {
    setLoading(false);
  }
};

  const handleRefreshManual = async () => {
    if (!sesiAktif) return;
    
    try {
      await fetchLogPresensi();
      setSuccess('Data berhasil di-refresh!');
      
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err) {
      setError('Gagal refresh data');
    }
  };

  const formatWaktu = (detik) => {
    const menit = Math.floor(detik / 60);
    const sisaDetik = detik % 60;
    return `${menit}:${sisaDetik.toString().padStart(2, '0')}`;
  };

  const getStatusWarna = (waktuTersisa) => {
    if (waktuTersisa > 300) return 'green';
    if (waktuTersisa > 60) return 'orange';
    return 'red';
  };

  // Reset messages
  const resetMessages = () => {
    setError(null);
    setSuccess(null);
  };

  // Cleanup local storage ketika komponen unmount atau kelas berubah
  useEffect(() => {
    return () => {
      cleanupIntervals();
    };
  }, [kelasId, cleanupIntervals]);

  // Effect untuk handle tab change - refresh data ketika kembali ke tab QR
  useEffect(() => {
    if (activeTab === 'qr-scanner' && sesiAktif) {
      // Refresh data ketika kembali ke tab QR Scanner
      fetchLogPresensi();
    }
  }, [activeTab, sesiAktif, fetchLogPresensi]);

  // Komponen QR Scanner
  const QRScannerTab = () => {
    if (!sesiAktif) {
      return (
        <Box p="md">
          <Card shadow="sm" p="lg" radius="md" withBorder>
            <Title order={3} mb="lg">📊 Presensi QR Code - Kelas {kelasId}</Title>
            
            {error && (
              <Alert icon={<IconAlertCircle size="1rem" />} color="red" mb="md" withCloseButton onClose={resetMessages}>
                {error}
              </Alert>
            )}
            
            {success && (
              <Alert color="green" mb="md" withCloseButton onClose={resetMessages}>
                {success}
              </Alert>
            )}

            <Stack gap="md">
              <NumberInput
                label="Pertemuan Ke-"
                description="Masukkan nomor pertemuan saat ini"
                value={pertemuanKe}
                onChange={(value) => setPertemuanKe(Number(value) || 1)}
                min={1}
                max={16}
                required
              />

              <Select
                label="Durasi Sesi Presensi"
                description="Pilih berapa lama QR code akan aktif"
                value={durasiMenit.toString()}
                onChange={(value) => setDurasiMenit(Number(value) || 15)}
                data={durasiOptions}
                required
              />
              
              <Card withBorder p="md" bg="blue.0">
                <Group>
                  <IconClock size={20} color="blue" />
                  <Box>
                    <Text fw={500}>Durasi Sesi: {durasiMenit} Menit</Text>
                    <Text size="sm" c="dimmed">
                      QR code akan otomatis expired setelah {durasiMenit} menit
                    </Text>
                  </Box>
                </Group>
              </Card>

              <Button 
                color="green" 
                size="lg"
                onClick={handleBukaSesi} 
                loading={loading}
                leftSection={<IconPlayerPlay size={20} />}
                fullWidth
              >
                Buka Sesi Presensi ({durasiMenit} Menit)
              </Button>
            </Stack>
          </Card>
        </Box>
      );
    }

    return (
      <Box p="md">
        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} color="red" mb="md" withCloseButton onClose={resetMessages}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert color="green" mb="md" withCloseButton onClose={resetMessages}>
            {success}
          </Alert>
        )}

        <Grid gutter="lg">
          {/* QR Code Panel */}
          <Grid.Col span={{ base: 12, md: 5 }}>
            <Card shadow="sm" p="lg" radius="md" withBorder>
              <Group justify="space-between" mb="md">
                <Title order={4}>QR Code Presensi</Title>
                <Badge color={getStatusWarna(waktuTersisa)} size="lg">
                  {formatWaktu(waktuTersisa)}
                </Badge>
              </Group>

              <Center>
                <Paper withBorder p="md" radius="md" bg="white">
                  <QRCodeSVG 
                    value={sesiAktif.token_qr} 
                    size={220}
                    level="H"
                    includeMargin={true}
                  />
                </Paper>
              </Center>

              <Text ta="center" c="dimmed" size="sm" mt="md">
                Pertemuan {pertemuanKe} • Sesi ID: {sesiAktif.sesi_id} • Expires in: {formatWaktu(waktuTersisa)}
              </Text>

              <Group justify="center" mt="lg">
                <Button 
                  color="red" 
                  onClick={handleTutupSesi}
                  leftSection={<IconPlayerStop size={16} />}
                  loading={loading}
                >
                  Tutup Sesi Manual
                </Button>
                
                <Button 
                  variant="light"
                  onClick={handleRefreshManual}
                  leftSection={<IconRefresh size={16} />}
                >
                  Refresh
                </Button>
              </Group>
            </Card>
          </Grid.Col>

          {/* Daftar Hadir Panel */}
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Card shadow="sm" p="lg" radius="md" withBorder>
              <Group justify="space-between" mb="md">
                <Group>
                  <IconUsers size={20} />
                  <Title order={4}>Daftar Hadir</Title>
                </Group>
                
                <Group>
                  <ActionIcon 
                    variant="light" 
                    color="blue" 
                    onClick={handleRefreshManual}
                    title="Refresh manual"
                    disabled={loading}
                  >
                    <IconRefresh size={16} />
                  </ActionIcon>
                  
                  <Badge color="blue" size="lg">
                    {daftarHadir.length} Mahasiswa
                  </Badge>
                </Group>
              </Group>

              <Box style={{ maxHeight: 400, overflowY: 'auto' }}>
                {daftarHadir.length > 0 ? (
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>NIM</Table.Th>
                        <Table.Th>Nama</Table.Th>
                        <Table.Th>Status</Table.Th>
                        <Table.Th>Waktu Scan</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {daftarHadir.map((log) => (
                        <Table.Tr key={log.log_id || log.mahasiswa_nim}>
                          <Table.Td>
                            <Text fw={500}>{log.mahasiswa_nim}</Text>
                          </Table.Td>
                          <Table.Td>{log.mahasiswa_nama}</Table.Td>
                          <Table.Td>
                            <Badge 
                              color={log.status_kehadiran === 'hadir' ? 'green' : 'red'}
                              variant="light"
                            >
                              {log.status_kehadiran === 'hadir' ? 'Tepat Waktu' : 'Terlambat'}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">
                              {log.waktu_scan ? new Date(log.waktu_scan).toLocaleTimeString('id-ID') : '-'}
                            </Text>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                ) : (
                  <Center py="xl">
                    <Text c="dimmed">Belum ada mahasiswa yang melakukan presensi</Text>
                  </Center>
                )}
              </Box>

              {/* Summary */}
              <Group justify="space-between" mt="md" p="md" bg="gray.0" style={{ borderRadius: '8px' }}>
                <Group gap="xs">
                  <Text size="sm" component="span">Tepat Waktu:</Text>
                  <Badge color="green">
                    {daftarHadir.filter(log => log.status_kehadiran === 'hadir').length}
                  </Badge>
                </Group>
                
                <Group gap="xs">
                  <Text size="sm" component="span">Terlambat:</Text>
                  <Badge color="red">
                    {daftarHadir.filter(log => log.status_kehadiran === 'telat').length}
                  </Badge>
                </Group>
                
                <Group gap="xs">
                  <Text size="sm" component="span">Total:</Text>
                  <Badge color="blue">
                    {daftarHadir.length}
                  </Badge>
                </Group>
              </Group>
            </Card>
          </Grid.Col>
        </Grid>
      </Box>
    );
  };

  return (
    <Box>
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab 
            value="qr-scanner" 
            leftSection={<IconQrcode size={16} />}
            rightSection={sesiAktif ? (
              <Badge color="green" size="xs" circle>●</Badge>
            ) : null}
          >
            QR Scanner {sesiAktif && '(Aktif)'}
          </Tabs.Tab>
          <Tabs.Tab value="kelola-manual" leftSection={<IconClipboardList size={16} />}>
            Kelola Manual
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="qr-scanner" pt="md">
          <QRScannerTab />
        </Tabs.Panel>

        <Tabs.Panel value="kelola-manual" pt="md">
          <PresensiManualPage kelasId={kelasId} />
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}

export default PresensiDosenTab;