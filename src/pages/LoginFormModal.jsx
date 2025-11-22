import { API, ASSETS_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Title, Text, Paper, TextInput, Button, Alert, 
  PasswordInput, Modal, Group, Divider,
  Anchor,
  useMantineTheme,
  useMantineColorScheme,
  LoadingOverlay
} from '@mantine/core';
import { 
  IconLock, IconAlertCircle, IconLogin, IconSchool,
  IconBrandGoogle, IconMail, IconCircleCheck
} from '@tabler/icons-react';
import { motion } from 'framer-motion';

function LoginFormModal({ opened, close }) {
  const [nomorInduk, setNomorInduk] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [gradientAngle, setGradientAngle] = useState(0);
  const [currentGradient, setCurrentGradient] = useState(0);
  
  const navigate = useNavigate();
  const theme = useMantineTheme();
  const { colorScheme } = useMantineColorScheme();
  const isDark = colorScheme === 'dark';

  // Gradients yang lebih soft dan compatible dengan dark mode
  const gradients = [
    'linear-gradient(135deg, #10b981 0%, #059669 100%)', // Hijau UNIMED
    'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)', // Biru
    'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', // Ungu
    'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', // Orange
    'linear-gradient(135deg, #ec4899 0%, #db2777 100%)', // Pink
  ];

  // Animasi background gradient
  useEffect(() => {
    if (!opened) return;
    const gradientInterval = setInterval(() => {
      setGradientAngle(prev => (prev + 0.5) % 360);
    }, 50);
    const colorInterval = setInterval(() => {
      setCurrentGradient(prev => (prev + 1) % gradients.length);
    }, 5000);
    return () => {
      clearInterval(gradientInterval);
      clearInterval(colorInterval);
    };
  }, [opened, gradients.length]);

  // Reset form ketika modal dibuka/tutup
  useEffect(() => {
    if (!opened) {
      setNomorInduk('');
      setPassword('');
      setError(null);
      setSuccess(null);
      setLoading(false);
    }
  }, [opened]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!nomorInduk || !password) {
      setError('NIM/NIP dan Password tidak boleh kosong');
      setLoading(false);
      return;
    }

    try {
      // Panggil API PHP kita pakai Axios
      const response = await axios.post(API.LOGIN, {
        nomor_induk: nomorInduk,
        password: password
      });

      // Jika berhasil (HTTP 200)
      console.log('Login berhasil:', response.data);
      const { token, user } = response.data;

      // SIMPAN TOKEN KE LOCAL STORAGE
      localStorage.setItem('userToken', token);
      localStorage.setItem('userData', JSON.stringify(user));

      setLoading(false);
      close(); // Tutup modal

      // Arahkan ke Dashboard
      navigate('/dashboard'); 
      
      // Reload agar state auth ter-update di header
      window.location.reload(); 

    } catch (err) {
      // Jika Gagal (HTTP 401, 404, 500)
      console.error('Error saat login:', err);
      if (err.response && err.response.data.message) {
        // Tampilkan pesan error dari API PHP kita
        setError(err.response.data.message);
      } else {
        setError('Gagal terhubung ke server.');
      }
      setLoading(false);
    }
  };

  // Fungsi Lupa Password (placeholder)
  const handleForgotPassword = async () => {
    setError("Fitur lupa password sedang dalam pengembangan.");
  };

  const currentBackground = `linear-gradient(${gradientAngle}deg, ${gradients[currentGradient].split('gradient(')[1]}`;

  return (
    <Modal 
      opened={opened} 
      onClose={close} 
      title={null}
      centered
      size="md"
      padding={0}
      withCloseButton={false}
      radius="lg"
      styles={{
        content: {
          background: 'transparent',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        }
      }}
    >
      <LoadingOverlay visible={loading} zIndex={1000} />
      
      {/* Animated Background */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: currentBackground,
        transition: 'background 2s ease-in-out',
        zIndex: -1, 
        borderRadius: 'inherit'
      }} />
      
      {/* Floating Particles */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: `
          radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%),
          radial-gradient(circle at 40% 40%, rgba(255,255,255,0.05) 0%, transparent 50%)
        `,
        zIndex: -1, 
        borderRadius: 'inherit'
      }} />

      <Paper p="xl" style={{ 
        position: 'relative',
        background: isDark ? 'rgba(30, 30, 30, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.2)',
        overflow: 'hidden'
      }}>
        {/* Animated Border */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
          background: currentBackground,
          transition: 'background 2s ease-in-out',
        }} />
        
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, type: "spring" }}
        >
          <Group justify="center" mb="md">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, repeatType: "reverse" }}
              style={{
                background: currentBackground,
                padding: '15px', 
                borderRadius: '50%',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                transition: 'background 2s ease-in-out'
              }}
            >
              <IconSchool size={32} color="white" />
            </motion.div>
          </Group>
          
          <Title order={2} ta="center" mb="xs" style={{ 
            color: isDark ? 'white' : '#000', 
            fontWeight: '700', 
            fontSize: '28px' 
          }}>
            Portal Akademik
          </Title>
          
          <Text ta="center" c={isDark ? "gray.4" : "dimmed"} mb="xl" size="sm" style={{ fontWeight: '500' }}>
            Jurusan Matematika UNIMED
          </Text>
        </motion.div>

        {/* Notifikasi Error atau Sukses */}
        {error && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
            <Alert 
              color="red" 
              title="Login Gagal" 
              icon={<IconAlertCircle />} 
              mb="md" 
              variant="light" 
              radius="md"
              styles={{
                root: {
                  background: isDark ? 'rgba(244, 63, 94, 0.1)' : undefined
                }
              }}
            >
              {error}
            </Alert>
          </motion.div>
        )}
        {success && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
            <Alert 
              color="green" 
              title="Sukses" 
              icon={<IconCircleCheck />} 
              mb="md" 
              variant="light" 
              radius="md"
              styles={{
                root: {
                  background: isDark ? 'rgba(34, 197, 94, 0.1)' : undefined
                }
              }}
            >
              {success}
            </Alert>
          </motion.div>
        )}

        <form onSubmit={handleLogin}>
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <TextInput
              label="NIM / NIP"
              placeholder="Masukkan NIM atau NIP Anda"
              value={nomorInduk}
              onChange={(e) => setNomorInduk(e.currentTarget.value)}
              leftSection={<IconMail size={18} />}
              required
              mb="md"
              size="md"
              radius="md"
              styles={{
                label: { 
                  fontWeight: '600', 
                  color: isDark ? 'white' : '#000',
                  marginBottom: '8px'
                },
                input: {
                  background: isDark ? 'var(--mantine-color-dark-6)' : 'white',
                  border: isDark ? '1px solid var(--mantine-color-dark-4)' : '1px solid var(--mantine-color-gray-3)',
                  color: isDark ? 'white' : 'var(--mantine-color-gray-9)',
                  '&:focus': {
                    borderColor: 'var(--mantine-color-green-5)'
                  }
                }
              }}
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <PasswordInput
              label="Password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              leftSection={<IconLock size={18} />}
              required
              mb="lg"
              size="md"
              radius="md"
              styles={{
                label: { 
                  fontWeight: '600', 
                  color: isDark ? 'white' : '#000',
                  marginBottom: '8px'
                },
                input: {
                  background: isDark ? 'var(--mantine-color-dark-6)' : 'white',
                  border: isDark ? '1px solid var(--mantine-color-dark-4)' : '1px solid var(--mantine-color-gray-3)',
                  color: isDark ? 'white' : 'var(--mantine-color-gray-9)',
                  '&:focus': {
                    borderColor: 'var(--mantine-color-green-5)'
                  }
                },
                innerInput: {
                  color: isDark ? 'white' : 'var(--mantine-color-gray-9)',
                }
              }}
            />
          </motion.div>
          
          {/* --- GRUP TOMBOL --- */}
          <Group justify="space-between" align="center" mb="lg">
            <Anchor 
              component="button" 
              type="button" 
              onClick={handleForgotPassword} 
              size="sm"
              disabled={loading}
              style={{ 
                textDecoration: 'none',
                color: isDark ? 'var(--mantine-color-green-4)' : 'var(--mantine-color-green-7)'
              }}
            >
              Lupa Password?
            </Anchor>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button 
                type="submit" 
                loading={loading} 
                size="md"
                radius="md"
                leftSection={<IconLogin size={20} />}
                styles={{
                  root: {
                    background: currentBackground,
                    border: 'none',
                    fontWeight: '700',
                    fontSize: '16px',
                    transition: 'background 2s ease-in-out, transform 0.2s ease',
                    color: '#fff',
                    '&:hover': {
                      transform: 'translateY(-1px)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }
                  }
                }}
              >
                {loading ? 'Memproses...' : 'Masuk Sistem'}
              </Button>
            </motion.div>
          </Group>
        </form>

        {/* Info Tambahan */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Text ta="center" size="xs" c={isDark ? "gray.5" : "dimmed"} mt="md">
            Gunakan NIM untuk mahasiswa atau NIP untuk dosen
          </Text>
        </motion.div>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Text ta="center" size="xs" c={isDark ? "gray.5" : "dimmed"} mt="md">
            © {new Date().getFullYear()} Jurusan Matematika UNIMED
          </Text>
        </motion.div>
      </Paper>
    </Modal>
  );
}

export default LoginFormModal;