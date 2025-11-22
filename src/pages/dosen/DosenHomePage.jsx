import { API, ASSETS_URL } from '../../config/api';
import React from 'react';
import { Title, Text } from '@mantine/core';

function DosenHomePage() {
  const userString = localStorage.getItem('userData');
  const user = userString ? JSON.parse(userString) : { nama: 'Dosen' };

  return (
    <div>
      <Title order={2}>Selamat Datang, {user.nama}!</Title>
      <Text mt="md">Anda berada di halaman utama Dashboard Dosen. Silakan pilih menu di samping untuk mengelola kelas dan materi ajar Anda.</Text>
    </div>
  );
}

export default DosenHomePage;