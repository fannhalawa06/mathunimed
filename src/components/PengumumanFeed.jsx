import { API, ASSETS_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Text, Loader, Alert, Box, Group, ThemeIcon
} from '@mantine/core';
import { IconAlertCircle, IconSpeakerphone } from '@tabler/icons-react';
import axios from 'axios';

function PengumumanFeed() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fungsi fetch data
  const fetchRunningText = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(API.RUNNING_TEXT.GET);

      if (response.data && response.data.isi_teks) {
        setText(response.data.isi_teks);
      } else {
        setText(""); // Sembunyikan jika tidak ada teks
      }
    } catch (err) {
      console.error("Gagal fetch running text:", err);
      setError('Gagal mengambil data info.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRunningText();
  }, []);

  if (loading) return <Loader size="xs" />;
  if (error) {
    return (
      <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
        {error}
      </Alert>
    );
  }

  // (1) Jika tidak ada teks (atau status nonaktif), jangan tampilkan apa-apa
  if (!text) {
    return null;
  }

  // (2) Tampilkan Marquee
  return (
    <Box 
      p="sm" 
      mb="lg"
      style={{ 
        border: '1px solid var(--mantine-color-gray-3)', 
        borderRadius: '8px',
        background: 'var(--mantine-color-gray-0)',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      <ThemeIcon size="lg" variant="light" color="blue" mr="sm">
        <IconSpeakerphone size={20} />
      </ThemeIcon>
      <Box style={{ flex: 1, overflow: 'hidden' }}>
        <marquee 
          behavior="scroll" 
          direction="left" 
          scrollamount="5"
        >
          <Text fw={500} size="sm">{text}</Text>
        </marquee>
      </Box>
    </Box>
  );
}

export default PengumumanFeed;