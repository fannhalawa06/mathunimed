// src/pages/dosen/UploadRepositoryModal.jsx

import React, { useState } from 'react';
import { Modal, Button, TextInput, Textarea, FileInput, Select, LoadingOverlay } from '@mantine/core';
import { IconUpload } from '@tabler/icons-react';
import axios from 'axios';
import { API } from '../../config/api';

function UploadRepositoryModal({ opened, close, onUploaded }) {
  const [judul, setJudul] = useState('');
  const [abstrak, setAbstrak] = useState('');
  const [tipe, setTipe] = useState('penelitian');
  const [tahun, setTahun] = useState(new Date().getFullYear().toString());
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData();
    formData.append('judul', judul);
    formData.append('abstrak', abstrak);
    formData.append('tipe', tipe);
    formData.append('tahun', tahun);
    formData.append('file_karya', file);

    try {
      const token = localStorage.getItem('userToken');
      await axios.post(API.REPOSITORY.UPLOAD, formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      onUploaded();
      close();
      setJudul(''); setAbstrak(''); setFile(null);
      alert("Berhasil diunggah! Menunggu verifikasi Admin.");
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal upload.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={close} title="Unggah Karya Ilmiah" centered>
      <LoadingOverlay visible={loading} />
      <form onSubmit={handleSubmit}>
        <TextInput label="Judul Karya" required value={judul} onChange={e => setJudul(e.target.value)} mb="sm" />
        <Select 
          label="Tipe Karya" 
          data={['penelitian', 'jurnal', 'pengabdian', 'skripsi', 'tesis', 'disertasi']} 
          value={tipe} onChange={setTipe} required mb="sm" 
        />
        <TextInput label="Tahun" type="number" required value={tahun} onChange={e => setTahun(e.target.value)} mb="sm" />
        <Textarea label="Abstrak / Deskripsi" required value={abstrak} onChange={e => setAbstrak(e.target.value)} mb="sm" />
        <FileInput label="File PDF" accept="application/pdf" required value={file} onChange={setFile} icon={<IconUpload size={16}/>} mb="lg" />
        <Button type="submit" fullWidth color="green">Unggah</Button>
      </form>
    </Modal>
  );
}

export default UploadRepositoryModal;