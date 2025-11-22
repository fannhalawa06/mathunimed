// src/main.jsx
// (VERSI FINAL - SUDAH ADA ModalsProvider)

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// 1. Impor MantineProvider dan CSS-nya
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css'; 
import '@mantine/carousel/styles.css'; 
import '@mantine/dates/styles.css';

// --- (2) IMPORT ModalsProvider (YANG BARU) ---
import { ModalsProvider } from '@mantine/modals';

import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 3. Bungkus semua dengan MantineProvider */}
    <MantineProvider 
      withGlobalStyles 
      withNormalizeCSS
      theme={{ primaryColor: 'green' }}
    >
      {/* --- (4) BUNGKUS LAGI DENGAN ModalsProvider --- */}
      <ModalsProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ModalsProvider>

    </MantineProvider>
  </React.StrictMode>,
);