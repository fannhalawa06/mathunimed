import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, Select, Alert, 
  LoadingOverlay, Group, Text, MultiSelect 
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';
import { API } from '../../config/api';


function AddKomtingModal({ opened, close, onAdded }) {

  const [mahasiswaList, setMahasiswaList] = useState([]);
  const [selectedMahasiswa, setSelectedMahasiswa] = useState([]); // (Bisa pilih banyak)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ambil daftar mahasiswa (yang BUKAN komting)
  useEffect(() => {
    if (!opened) {
      setSelectedMahasiswa([]);
      setError(null);
      return;
    }

    const fetchMahasiswa = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('userToken');
        const response = await axios.get(API.USERS.GET_KOMTING, {
          headers: { 'Authorization': `Bearer ${token}` },
          params: { status: 'false' }
          
        });

        const formattedList = response.data.map(mhs => ({
          value: mhs.user_id.toString(),
          label: `${mhs.nama_lengkap} (${mhs.nomor_induk}) - ${mhs.nama_prodi || 'Prodi T/A'}`,
        }));

        setMahasiswaList(formattedList);

      } catch (err) {
        setError("Gagal memuat daftar mahasiswa.");
      } finally {
        setLoading(false);
      }
    };
    fetchMahasiswa();
  }, [opened]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedMahasiswa.length === 0) {
      setError("Pilih minimal satu mahasiswa.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('userToken');

      // Kita panggil API-nya satu per satu
      for (const userId of selectedMahasiswa) {
        await axios.post(API.USERS.SET_KOMTING, 
          {
            user_id: parseInt(userId),
            status: true // (true = Angkat jadi komting)
          }, 
          {
            headers: { 'Authorization': `Bearer ${token}` }
          }
        );
      }

      setLoading(false);
      onAdded(); // Panggil fungsi refresh di parent
      close(); 

    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengangkat komting.');
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title="Tambah Komting Baru" size="lg" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Text size="sm" mb="xs">Pilih mahasiswa yang ingin diangkat menjadi Komting:</Text>

        <MultiSelect
          data={mahasiswaList}
          value={selectedMahasiswa}
          onChange={setSelectedMahasiswa}
          placeholder="Cari nama atau NIM mahasiswa..."
          searchable
          nothingFoundMessage="Tidak ada mahasiswa (non-komting) ditemukan"
          limit={100}
          maxDropdownHeight={300}
        />

        {error && (
          <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mt="md">
            {error}
          </Alert>
        )}

        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={close}>Batal</Button>
          <Button type="submit" color="green" loading={loading} disabled={selectedMahasiswa.length === 0}>
            Angkat {selectedMahasiswa.length} Mahasiswa
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default AddKomtingModal;