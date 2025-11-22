// src/pages/mahasiswa/PresensiSayaPage.jsx
// (VERSI JSQR - SCANNER MANUAL YANG RINGAN)

import React, { useState, useEffect, useRef } from 'react';
import { 
  Title, Text, Loader, Alert, Table, Badge, Paper, ScrollArea, 
  Box, Button, Group, Card, Collapse, Center, ThemeIcon
} from '@mantine/core';
import { 
  IconAlertCircle, IconQrcode, IconHistory, IconCheck, IconX, IconCamera 
} from '@tabler/icons-react';
import axios from 'axios';
import { useDisclosure } from '@mantine/hooks';
import jsQR from 'jsqr'; // (1) Kita pakai jsQR

import { API } from '../../config/api';

function PresensiSayaPage() {
  // State Data
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State Scanner
  const [scannerOpen, { toggle: toggleScanner }] = useDisclosure(false);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  // Refs untuk Kamera Manual
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null); // Menyimpan akses kamera
  const requestRef = useRef(null); // Menyimpan loop scanning

  // 1. Fetch Riwayat Presensi
  const fetchRiwayat = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.get(API.PRESENSI.GET_MY_HISTORY, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setRiwayat(response.data);
    } catch (err) {
      setError('Gagal memuat riwayat presensi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiwayat();
  }, []);

  // 2. Fungsi Kirim ke Backend
  const submitPresensi = async (tokenQr) => {
    // Hentikan scanning sementara
    stopCamera();
    setScanLoading(true);
    setScanResult(null);

    try {
      const token = localStorage.getItem('userToken');
      const response = await axios.post(API.PRESENSI.SCAN, 
        { token_qr: tokenQr },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      setScanResult({ status: 'success', message: response.data.message });
      fetchRiwayat(); // Refresh tabel
      
      // Tutup scanner otomatis
      setTimeout(() => {
           if(scannerOpen) toggleScanner(); // Tutup panel
           setScanResult(null);
           setScanLoading(false);
      }, 2000);

    } catch (err) {
      const msg = err.response?.data?.message || 'QR Code tidak valid atau kadaluarsa.';
      setScanResult({ status: 'error', message: msg });
      setScanLoading(false);
    }
  };

  // 3. Logika Kamera Manual (jsQR)
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } // Pakai kamera belakang
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Mulai scanning saat video siap
        videoRef.current.setAttribute("playsinline", true); // Penting buat iOS
        videoRef.current.play();
        requestRef.current = requestAnimationFrame(tick);
      }
    } catch (err) {
      console.error("Gagal akses kamera:", err);
      alert("Tidak bisa mengakses kamera. Pastikan izin diberikan.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
  };

  // Loop Scanning (Dijalankan terus menerus)
  const tick = () => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      if (canvas) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "dontInvert",
        });

        if (code) {
          // QR Ditemukan!
          // console.log("Found QR Code:", code.data);
          submitPresensi(code.data);
          return; // Stop loop
        }
      }
    }
    requestRef.current = requestAnimationFrame(tick);
  };

  // Effect untuk memantau buka/tutup scanner
  useEffect(() => {
    if (scannerOpen) {
      setScanResult(null);
      startCamera();
    } else {
      stopCamera();
    }
    // Cleanup saat unmount
    return () => stopCamera();
  }, [scannerOpen]);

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

  return (
    <Box p="md">
      <Title order={2} mb="lg">Presensi Mahasiswa</Title>

      {/* --- BAGIAN 1: SCANNER CEPAT --- */}
      <Card withBorder shadow="sm" radius="md" mb="xl" p="lg" bg="blue.0">
        <Group justify="space-between">
            <Group>
                <ThemeIcon size="xl" radius="md" color="blue" variant="filled">
                    <IconQrcode size={28} />
                </ThemeIcon>
                <Box>
                    <Title order={4}>Scan Kehadiran Cepat</Title>
                    <Text size="sm" c="dimmed">Klik tombol untuk membuka kamera dan scan QR Dosen</Text>
                </Box>
            </Group>
            <Button 
                onClick={toggleScanner} 
                color={scannerOpen ? "red" : "blue"}
                leftSection={scannerOpen ? <IconX size={18}/> : <IconCamera size={18}/>}
            >
                {scannerOpen ? 'Tutup Kamera' : 'Buka Kamera'}
            </Button>
        </Group>

        <Collapse in={scannerOpen}>
            <Box mt="md" p="md" bg="white" style={{ borderRadius: '8px', border: '1px solid #eee' }}>
                <Center>
                    <Box w={{ base: '100%', sm: 400 }} h={300} pos="relative" style={{ overflow: 'hidden', borderRadius: '8px', background: '#000' }}>
                        
                        {/* Tampilan Kamera */}
                        <video 
                            ref={videoRef} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                        />
                        <canvas ref={canvasRef} style={{ display: 'none' }} />

                        {/* Overlay Loading */}
                        {scanLoading && (
                            <Center pos="absolute" top={0} left={0} w="100%" h="100%" style={{ zIndex: 10, background: 'rgba(255,255,255,0.8)' }}>
                                <Loader size="lg" />
                                <Text ml="sm" fw={500}>Memproses...</Text>
                            </Center>
                        )}
                        
                        {/* Garis Panduan Scan */}
                        {!scanLoading && !scanResult && (
                           <div style={{
                             position: 'absolute', top: '50%', left: '50%', 
                             transform: 'translate(-50%, -50%)',
                             width: '200px', height: '200px',
                             border: '2px solid rgba(255,255,255,0.6)',
                             borderRadius: '12px',
                             boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)'
                           }}></div>
                        )}

                    </Box>
                </Center>

                {/* Hasil Scan */}
                {scanResult && (
                    <Alert 
                        mt="md" 
                        color={scanResult.status === 'success' ? 'green' : 'red'} 
                        title={scanResult.status === 'success' ? 'Berhasil!' : 'Gagal!'}
                        icon={scanResult.status === 'success' ? <IconCheck/> : <IconAlertCircle/>}
                    >
                        {scanResult.message}
                    </Alert>
                )}
            </Box>
        </Collapse>
      </Card>

      {/* --- BAGIAN 2: RIWAYAT PRESENSI --- */}
      <Paper withBorder radius="md" p="md">
        <Group mb="md">
            <IconHistory size={24} color="gray" />
            <Title order={4}>Riwayat Kehadiran Saya</Title>
        </Group>

        {loading ? <Loader /> : (
            <ScrollArea>
            <Table striped highlightOnHover>
                <Table.Thead>
                <Table.Tr>
                    <Table.Th>Mata Kuliah</Table.Th>
                    <Table.Th>Pertemuan</Table.Th>
                    <Table.Th>Waktu Scan</Table.Th>
                    <Table.Th>Status</Table.Th>
                </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                {riwayat.length > 0 ? (
                    riwayat.map((log) => (
                    <Table.Tr key={log.log_id}>
                        <Table.Td>
                            <Text fw={500}>{log.nama_matkul}</Text>
                            <Text size="xs" c="dimmed">{log.nama_kelas}</Text>
                        </Table.Td>
                        <Table.Td>Pertemuan Ke-{log.pertemuan_ke}</Table.Td>
                        <Table.Td>{new Date(log.waktu_scan).toLocaleString('id-ID')}</Table.Td>
                        <Table.Td>
                        <Badge color={getStatusColor(log.status_kehadiran)}>
                            {log.status_kehadiran.toUpperCase()}
                        </Badge>
                        </Table.Td>
                    </Table.Tr>
                    ))
                ) : (
                    <Table.Tr>
                        <Table.Td colSpan={4} align="center">
                            <Text c="dimmed" py="xl">Belum ada riwayat presensi.</Text>
                        </Table.Td>
                    </Table.Tr>
                )}
                </Table.Tbody>
            </Table>
            </ScrollArea>
        )}
      </Paper>
    </Box>
  );
}

export default PresensiSayaPage;