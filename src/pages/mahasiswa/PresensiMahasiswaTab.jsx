import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useRef, useEffect } from 'react';
import { 
  Box, Text, Alert, Loader, Button, Group, Title, 
  Modal, Center, Card, Stack, ActionIcon
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertCircle, IconScan, IconQrcode, IconCheck, IconCamera, IconCameraOff, IconRefresh, IconClock } from '@tabler/icons-react';
import axios from 'axios';
import jsQR from 'jsqr';

function PresensiMahasiswaTab({ kelasId }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [scannerOpened, { open: openScanner, close: closeScanner }] = useDisclosure(false);
  const [cameraActive, setCameraActive] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Start camera
  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
        
        // Start QR scanning setelah video ready
        videoRef.current.onloadedmetadata = () => {
          scanQRCode();
        };
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      let errorMessage = 'Tidak dapat mengakses kamera. ';
      
      if (err.name === 'NotAllowedError') {
        errorMessage += 'Pastikan Anda memberikan izin akses kamera.';
      } else if (err.name === 'NotFoundError') {
        errorMessage += 'Kamera tidak ditemukan.';
      } else {
        errorMessage += 'Error: ' + err.message;
      }
      
      setError(errorMessage);
      setCameraActive(false);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setCameraActive(false);
  };

  // QR Scanning function
  const scanQRCode = () => {
    if (!videoRef.current || videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) {
      animationFrameRef.current = requestAnimationFrame(scanQRCode);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!canvas) {
      animationFrameRef.current = requestAnimationFrame(scanQRCode);
      return;
    }

    const context = canvas.getContext('2d');

    // Set canvas size to video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Get image data from canvas
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    
    // Decode QR code menggunakan jsQR
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert',
    });

    if (code) {
      console.log('QR Code detected:', code.data);
      handleQRDetected(code.data);
      return; // Stop scanning setelah ketemu
    }

    // Continue scanning
    animationFrameRef.current = requestAnimationFrame(scanQRCode);
  };

  // Dalam komponen PresensiMahasiswaTab, perbaiki bagian handleQRDetected:

// Handle detected QR code
const handleQRDetected = async (qrData) => {
  stopCamera();
  closeScanner();
  setLoading(true);
  setError(null);
  setSuccess(null);

  try {
    const token = localStorage.getItem('userToken');

    const response = await axios.post(API.PRESENSI.SCAN, 
      { 
        token_qr: qrData,
        kelas_id: kelasId 
      },
      { 
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        } 
      }
    );

    // Handle success response
    let successMessage = response.data.message || 'Presensi berhasil dicatat!';
    
    // Tampilkan status jika ada
    if (response.data.status) {
      successMessage += ` Status: ${response.data.status}`;
    }

    setSuccess(successMessage);

  } catch (err) {
    console.error("Error scanning QR:", err);
    
    // Handle different error types dengan pesan yang lebih spesifik
    if (err.response?.data?.error_type === 'already_scanned') {
      // Sudah pernah scan
      const errorData = err.response.data;
      const waktuSebelumnya = new Date(errorData.waktu_scan_sebelumnya).toLocaleString('id-ID');
      setError(
        <Box>
          <Text fw={500}>Anda sudah melakukan presensi!</Text>
          <Text size="sm" mt={5}>
            Waktu presensi: {waktuSebelumnya}
            <br />
            Status: <Text span fw={500} color={errorData.status_sebelumnya === 'hadir' ? 'green' : 'red'}>
              {errorData.status_sebelumnya === 'hadir' ? 'TEPAT WAKTU' : 'TERLAMBAT'}
            </Text>
          </Text>
        </Box>
      );
    } else if (err.response?.data?.error_type === 'session_ended') {
      // Sesi sudah berakhir
      setError(
        <Box>
          <Text fw={500}>Sesi Presensi Telah Berakhir</Text>
          <Text size="sm" mt={5}>
            {err.response.data.message}
            <br />
            Waktu tutup: {new Date(err.response.data.waktu_tutup).toLocaleString('id-ID')}
          </Text>
        </Box>
      );
    } else if (err.response?.data?.error_type === 'session_not_started') {
      // Sesi belum dimulai
      setError(
        <Box>
          <Text fw={500}>Sesi Presensi Belum Dimulai</Text>
          <Text size="sm" mt={5}>
            {err.response.data.message}
            <br />
            Waktu buka: {new Date(err.response.data.waktu_buka).toLocaleString('id-ID')}
          </Text>
        </Box>
      );
    } else if (err.response?.data?.error_type === 'invalid_qr') {
      // QR tidak valid
      setError('QR Code tidak valid. Pastikan Anda memindai QR code yang ditampilkan dosen.');
    } else if (err.response?.status === 403) {
      // Forbidden - tidak terdaftar di kelas
      setError('Anda tidak terdaftar di kelas ini. Hubungi dosen jika ini kesalahan.');
    } else if (err.response?.status === 500) {
      // Server error
      setError('Terjadi kesalahan pada server. Silakan coba lagi.');
    } else {
      // Other errors (network, etc)
      setError(err.response?.data?.message || 'Gagal mencatat presensi. Periksa koneksi internet dan coba lagi.');
    }
  } finally {
    setLoading(false);
  }
};

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Reset when modal closes
  const handleCloseScanner = () => {
    stopCamera();
    closeScanner();
    resetMessages();
  };

  const resetMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const switchCamera = async () => {
    stopCamera();
    setTimeout(startCamera, 500);
  };

  return (
    <Box p="md">
      {/* Modal Scanner */}
      <Modal 
        opened={scannerOpened} 
        onClose={handleCloseScanner} 
        title={
          <Group>
            <IconQrcode size={20} />
            <Text>Pindai QR Code Presensi</Text>
          </Group>
        }
        size="lg"
        centered
      >
        <Box>
          {/* Video Element */}
          <Box 
            style={{ 
              position: 'relative', 
              width: '100%', 
              height: '300px',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              overflow: 'hidden',
              backgroundColor: '#000'
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{ 
                width: '100%', 
                height: '100%',
                objectFit: 'cover'
              }}
            />
            {/* Hidden canvas for QR processing */}
            <canvas 
              ref={canvasRef} 
              style={{ display: 'none' }} 
            />
            
            {/* Scanner overlay */}
            <Box
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '200px',
                height: '200px',
                border: '2px solid #00ff00',
                borderRadius: '8px',
                boxShadow: '0 0 0 1000px rgba(0,0,0,0.5)'
              }}
            />
          </Box>

          {/* Camera Controls */}
          <Group justify="center" mt="md" gap="lg">
            {!cameraActive ? (
              <Button 
                onClick={startCamera}
                leftSection={<IconCamera size={16} />}
                color="blue"
                loading={loading}
              >
                Hidupkan Kamera
              </Button>
            ) : (
              <>
                <Button 
                  onClick={switchCamera}
                  variant="light"
                  leftSection={<IconRefresh size={16} />}
                >
                  Ganti Kamera
                </Button>
                <Button 
                  onClick={stopCamera}
                  variant="light"
                  color="red"
                  leftSection={<IconCameraOff size={16} />}
                >
                  Matikan Kamera
                </Button>
              </>
            )}
          </Group>

          <Text c="dimmed" size="sm" ta="center" mt="md">
            {cameraActive 
              ? 'Arahkan kamera ke QR Code yang ditampilkan dosen' 
              : 'Hidupkan kamera untuk memindai QR Code'
            }
          </Text>
        </Box>
      </Modal>

      {/* Main Content */}
      <Stack gap="lg">
        <Card shadow="sm" p="lg" radius="md" withBorder>
          <Group justify="center" mb="md">
            <IconQrcode size={40} color="blue" />
          </Group>
          <Title order={3} ta="center" mb="sm">
            Presensi QR Code
          </Title>
          <Text c="dimmed" ta="center" mb="xl">
            Pindai QR code yang ditampilkan dosen untuk mencatat kehadiran
          </Text>

          {loading && (
            <Group justify="center" my="md">
              <Loader size="lg" />
              <Text>Memproses presensi...</Text>
            </Group>
          )}

          {error && (
            <Alert 
              icon={<IconAlertCircle size="1rem" />} 
              title="Gagal!" 
              color="red"
              withCloseButton
              onClose={resetMessages}
              mb="md"
            >
              {error}
            </Alert>
          )}

          {success && (
            <Alert 
              icon={<IconCheck size="1rem" />} 
              title="Berhasil!" 
              color="green"
              withCloseButton
              onClose={resetMessages}
              mb="md"
            >
              {success}
            </Alert>
          )}

          <Group justify="center" mt="xl">
            <Button 
              color="blue" 
              size="xl"
              onClick={openScanner}
              leftSection={<IconScan size={24} />}
              disabled={loading}
              variant="gradient"
              gradient={{ from: 'blue', to: 'cyan' }}
            >
              Pindai QR Code
            </Button>
          </Group>
        </Card>

        {/* Instructions */}
        <Card shadow="sm" p="md" radius="md" withBorder>
          <Title order={4} mb="md">📋 Cara Presensi:</Title>
          <Stack gap="xs">
            <Text>1. <strong>Dosen menampilkan QR code</strong> di layar</Text>
            <Text>2. Klik tombol <strong>"Pindai QR Code"</strong></Text>
            <Text>3. <strong>Izinkan akses kamera</strong> ketika diminta</Text>
            <Text>4. <strong>Arahkan kamera</strong> ke QR code sampai terdeteksi</Text>
            <Text>5. Tunggu <strong>konfirmasi sukses</strong></Text>
          </Stack>
        </Card>

        {/* Important Notes */}
        <Card shadow="sm" p="md" radius="md" withBorder bg="yellow.0">
          <Title order={4} mb="sm">
            <Group>
              <IconClock size={20} />
              <Text>Catatan Penting:</Text>
            </Group>
          </Title>
          <Stack gap="xs">
            <Text>• <strong>Satu kali scan</strong> - Tidak bisa presensi ulang</Text>
            <Text>• <strong>Status kehadiran</strong> - Tepat waktu atau terlambat</Text>
            <Text>• <strong>QR Code expired</strong> - Hanya berlaku selama sesi berlangsung</Text>
            <Text>• <strong>Koneksi internet</strong> - Pastikan stabil selama presensi</Text>
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
}

export default PresensiMahasiswaTab;