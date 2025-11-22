// src/pages/shared/ProfilePage.jsx
// (VERSI DENGAN JENIS KELAMIN 'Laki-laki'/'Perempuan')

import React, { useState, useEffect } from 'react';
import { 
  Title, Text, Button, Group, Box, Avatar, TextInput, 
  Select, FileInput, Grid, Paper, LoadingOverlay, Divider, Stack,
  Notification
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconUpload, IconDeviceFloppy, IconUser, IconX, IconCheck } from '@tabler/icons-react';
import axios from 'axios';
import { API, ASSETS_URL } from '../../config/api';

function ProfilePage() {
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState(null);
  const [role, setRole] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 5000);
  };

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('userToken');
        
        if (!token) {
          throw new Error('Token tidak ditemukan di localStorage');
        }

        const res = await axios.get(API.USERS.GET_PROFILE, {
          headers: { 
            Authorization: `Bearer ${token}`
          },
          timeout: 10000
        });
        
        console.log('Data profil diterima:', res.data); // Debug log
        
        setProfile(res.data);
        setRole(res.data.role);
        
        // Format tanggal untuk DateInput
        if (res.data.tanggal_lahir) {
          const date = new Date(res.data.tanggal_lahir);
          if (!isNaN(date.getTime())) {
            setSelectedDate(date);
          }
        }
        
      } catch (err) {
        let errorMessage = 'Gagal memuat profil';
        
        if (err.response) {
          errorMessage = `Server error: ${err.response.status} - ${err.response.data?.message || 'Unknown error'}`;
        } else if (err.request) {
          errorMessage = 'Tidak ada response dari server. Periksa koneksi atau endpoint API.';
        } else {
          errorMessage = `Error: ${err.message}`;
        }
        
        showNotification(errorMessage, 'error');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Handle Change Input
  const handleChange = (name, value) => {
    setProfile(prev => ({ 
      ...prev, 
      [name]: value !== null && value !== undefined ? value : '' 
    }));
  };

  // Handle Save
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const token = localStorage.getItem('userToken');
      
      if (!token) {
        throw new Error('Token tidak ditemukan');
      }

      const formData = new FormData();
      
      // Debug: Log data sebelum dikirim
      console.log('Data yang akan dikirim:', profile);
      
      // Append semua field profile ke FormData (kecuali jenis_kelamin karena read-only)
      Object.keys(profile).forEach(key => {
        if (key !== 'jenis_kelamin' && profile[key] !== null && profile[key] !== undefined && profile[key] !== '') {
          formData.append(key, profile[key]);
          console.log(`Field ${key}:`, profile[key]); // Debug log
        }
      });
      
      if (file) {
        formData.append('foto_profil', file);
        console.log('File foto:', file.name); // Debug log
      }

      // Debug: Log FormData contents
      for (let [key, value] of formData.entries()) {
        console.log(`FormData - ${key}:`, value);
      }

      const response = await axios.post(API.USERS.UPDATE_PROFILE, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
        timeout: 15000
      });

      console.log('Response dari server:', response.data); // Debug log

      showNotification('Profil berhasil diperbarui!');
      
      // Fetch data terbaru tanpa reload halaman
      setTimeout(() => {
        const fetchUpdatedData = async () => {
          try {
            const res = await axios.get(API.USERS.GET_PROFILE, {
              headers: { Authorization: `Bearer ${token}` }
            });
            setProfile(res.data);
          } catch (error) {
            console.error('Gagal fetch data terbaru:', error);
          }
        };
        fetchUpdatedData();
      }, 1000);
      
    } catch (err) {
      let errorMessage = 'Gagal menyimpan profil';
      
      if (err.response) {
        console.error('Error response:', err.response); // Debug log
        errorMessage = `Server error: ${err.response.status} - ${err.response.data?.message || 'Unknown error'}`;
        
        // Tambahan: Log data error dari server jika ada
        if (err.response.data) {
          console.error('Data error dari server:', err.response.data);
        }
      } else if (err.request) {
        errorMessage = 'Tidak ada response dari server saat menyimpan.';
      } else {
        errorMessage = `Error: ${err.message}`;
      }
      
      showNotification(errorMessage, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Handle date change
  const handleDateChange = (date) => {
    setSelectedDate(date);
    
    if (date === null) {
      handleChange('tanggal_lahir', '');
      return;
    }

    if (typeof date === 'string') {
      handleChange('tanggal_lahir', date);
      return;
    }

    if (date instanceof Date && !isNaN(date.getTime())) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      handleChange('tanggal_lahir', formattedDate);
    } else {
      handleChange('tanggal_lahir', '');
    }
  };

  return (
    <Box p="md">
      <Title order={2} mb="lg">Pengaturan Akun</Title>
      
      {/* Notification */}
      {notification.show && (
        <Notification 
          icon={notification.type === 'success' ? <IconCheck size={18} /> : <IconX size={18} />}
          color={notification.type === 'success' ? 'teal' : 'red'}
          title={notification.type === 'success' ? 'Sukses' : 'Error'}
          onClose={() => setNotification({ show: false, message: '', type: '' })}
          mb="md"
        >
          {notification.message}
        </Notification>
      )}
      
      <Paper withBorder p="xl" radius="md" pos="relative">
        <LoadingOverlay visible={loading || saving} />
        
        <form onSubmit={handleSave}>
          <Grid>
            {/* --- FOTO PROFIL (Kiri) --- */}
            <Grid.Col span={{ base: 12, md: 4 }}>
              <Stack align="center" gap="md">
                <Avatar 
                  src={file ? URL.createObjectURL(file) : (profile.foto_path ? `${ASSETS_URL}/${profile.foto_path}` : null)} 
                  size={150} 
                  radius="100%" 
                  color="blue"
                >
                  <IconUser size={80} />
                </Avatar>
                <FileInput 
                  label="Ganti Foto Profil" 
                  placeholder="Upload foto..." 
                  accept="image/*"
                  value={file} 
                  onChange={setFile}
                  icon={<IconUpload size={14}/>}
                  style={{ width: '100%' }}
                />
                <Text size="sm" c="dimmed" ta="center">
                  Format: JPG, PNG. Maks 2MB.
                </Text>
              </Stack>
            </Grid.Col>

            {/* --- FORM DATA (Kanan) --- */}
            <Grid.Col span={{ base: 12, md: 8 }}>
              <Title order={4} mb="md">Informasi Dasar (Read-Only)</Title>
              <Grid>
                <Grid.Col span={6}>
                  <TextInput 
                    label="Nama Lengkap" 
                    value={profile.nama_lengkap || ''} 
                    disabled 
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput 
                    label={role === 'mahasiswa' ? "NIM" : "NIP/NIDN"} 
                    value={profile.nomor_induk || ''} 
                    disabled 
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput 
                    label="Email" 
                    value={profile.email || ''} 
                    disabled 
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput 
                    label="Jurusan / Prodi" 
                    value={`${profile.nama_jurusan || ''} ${profile.nama_prodi ? ' - ' + profile.nama_prodi : ''}`.trim()} 
                    disabled 
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput 
                    label="Jenis Kelamin" 
                    value={profile.jenis_kelamin || ''} 
                    disabled 
                  />
                </Grid.Col>
                {role === 'mahasiswa' && (
                  <Grid.Col span={6}>
                    <TextInput 
                      label="Angkatan" 
                      value={profile.angkatan || ''} 
                      disabled 
                    />
                  </Grid.Col>
                )}
                {role === 'dosen' && (
                  <Grid.Col span={6}>
                    <TextInput 
                      label="Jabatan" 
                      value={profile.jabatan || ''} 
                      disabled 
                    />
                  </Grid.Col>
                )}
              </Grid>

              <Divider my="lg" label="Data Pribadi (Wajib Diisi)" labelPosition="center" />

              <Grid>
                <Grid.Col span={6}>
                  <TextInput 
                    label="Nomor KTP (NIK)" 
                    value={profile.no_ktp || ''} 
                    onChange={(e) => handleChange('no_ktp', e.target.value)}
                    placeholder="Masukkan NIK"
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput 
                    label="Tempat Lahir" 
                    value={profile.tempat_lahir || ''} 
                    onChange={(e) => handleChange('tempat_lahir', e.target.value)}
                    placeholder="Masukkan tempat lahir"
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <DateInput 
                    label="Tanggal Lahir" 
                    value={selectedDate}
                    onChange={handleDateChange}
                    placeholder="Pilih tanggal lahir"
                    valueFormat="DD/MM/YYYY"
                    clearable
                    maxDate={new Date()}
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <Select 
                    label="Agama" 
                    data={[
                      'Islam', 'Kristen Protestan', 'Katolik', 
                      'Hindu', 'Buddha', 'Konghucu'
                    ]}
                    value={profile.agama || ''} 
                    onChange={(v) => handleChange('agama', v)}
                    placeholder="Pilih agama"
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput 
                    label="No. HP / WhatsApp" 
                    value={profile.no_hp || ''} 
                    onChange={(e) => handleChange('no_hp', e.target.value)}
                    placeholder="Contoh: 081234567890"
                  />
                </Grid.Col>
                <Grid.Col span={12}>
                  <TextInput 
                    label="Alamat Rumah Lengkap" 
                    value={profile.alamat || ''} 
                    onChange={(e) => handleChange('alamat', e.target.value)}
                    placeholder="Masukkan alamat lengkap"
                  />
                </Grid.Col>
              </Grid>

              <Group justify="flex-end" mt="xl">
                <Button 
                  type="submit" 
                  size="md" 
                  leftSection={<IconDeviceFloppy size={18}/>} 
                  color="green"
                  loading={saving}
                >
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </Group>

            </Grid.Col>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
}

export default ProfilePage;