// src/pages/admin/AddPesertaModal.jsx
// (VERSI FIX - KUNCI API SUDAH DISESUAIKAN)

import { API, ASSETS_URL } from '../../config/api';
import React, { useState, useEffect } from 'react';
import { 
  Modal, Button, Select, Alert, LoadingOverlay, 
  MultiSelect, Checkbox, ScrollArea, Group, Text
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import axios from 'axios';

function AddPesertaModal({ opened, close, onAdded, kelasId, currentPesertaIds }) {

  const [allMahasiswa, setAllMahasiswa] = useState([]);
  const [selectedMahasiswa, setSelectedMahasiswa] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ambil daftar SEMUA mahasiswa
  useEffect(() => {
    if (!opened) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('userToken');
        
        // (1) PERBAIKAN: Ganti API.USERS.MAHASISWA -> API.USERS.GET_MAHASISWA_LIST
        const response = await axios.get(API.USERS.GET_MAHASISWA_LIST, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        // Filter mahasiswa yang BELUM ada di kelas ini
        // (Pastikan currentPesertaIds valid array)
        const idsToExclude = Array.isArray(currentPesertaIds) ? currentPesertaIds : [];
        
        const availableMahasiswa = response.data.filter(mhs => 
          !idsToExclude.includes(mhs.user_id)
        );

        // Format untuk dropdown
        const formattedList = availableMahasiswa.map(mhs => ({
          value: mhs.user_id.toString(),
          label: `${mhs.nama_lengkap} (${mhs.nomor_induk}) - ${mhs.nama_prodi || 'Prodi T/A'}`,
        }));

        setAllMahasiswa(formattedList);
        setSelectedMahasiswa([]); 

      } catch (err) {
        console.error("Error fetching mahasiswa:", err);
        setError("Gagal memuat daftar mahasiswa.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [opened, currentPesertaIds]); 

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

      // (2) PERBAIKAN: Ganti API.KELAS.ADD_PESERTA -> API.KELAS.ADD_MAHASISWA
      await axios.post(API.KELAS.ADD_MAHASISWA, 
        {
          kelas_id: kelasId,
          mahasiswa_ids: selectedMahasiswa.map(id => parseInt(id)) 
        }, 
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      setLoading(false);
      onAdded(); 
      close(); 

    } catch (err) {
      console.error("Error adding peserta:", err);
      setError(err.response?.data?.message || 'Gagal menambahkan mahasiswa.');
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title="Tambah Peserta Kelas" size="lg" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <Text size="sm" mb="xs">Pilih mahasiswa yang ingin ditambahkan:</Text>

        <MultiSelect
          data={allMahasiswa}
          value={selectedMahasiswa}
          onChange={setSelectedMahasiswa}
          placeholder="Cari nama atau NIM mahasiswa..."
          searchable
          nothingFoundMessage="Tidak ada mahasiswa ditemukan"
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
            Tambahkan {selectedMahasiswa.length} Mahasiswa
          </Button>
        </Group>
      </form>
    </Modal>
  );
}

export default AddPesertaModal;