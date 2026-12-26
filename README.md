# ORAL TRACE

Aplikasi skrining mulut kering dan sindrom Sjogren: login pemeriksa, data pasien, kuesioner,
timer saliva, foto rongga mulut, skala Challacombe, skor ACR/EULAR 2016, dan riwayat.
React + Vite + Supabase, bisa dipasang di Android (PWA).

> Database proyek ini sudah terpasang dan alamatnya sudah ada di `src/lib/supabase.js`.
> Langkah 1 dan file `.env` hanya diperlukan jika pindah ke proyek Supabase lain.

## 1. Siapkan Supabase
1. Buat proyek di https://supabase.com.
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu **Run**.
3. Salin **Project URL** dan **Publishable key** proyek.
4. Jangan pernah memakai **secret / service_role key** di aplikasi ini.
5. Siapa pun yang membuka aplikasi bisa mendaftar (tiap akun hanya melihat pasiennya sendiri).
   Untuk klinik atau penelitian: buat akun lewat dashboard, lalu matikan pendaftaran baru di pengaturan Authentication.

## 2. Jalankan di komputer
Perlu Node.js 20.19 atau lebih baru.

    cp .env.example .env     # isi URL dan key
    npm install
    npm run dev

## 3. Online-kan (wajib HTTPS agar kamera jalan di HP)
Unggah ke GitHub, impor di Vercel atau Netlify. Build command `npm run build`, folder hasil `dist`,
dan isi dua variabel `VITE_...` di pengaturan proyek.

## 4. Pasang di Android
- **Cara cepat (PWA):** buka alamat aplikasi di Chrome Android, menu titik tiga, pilih
  **Instal aplikasi** / **Tambahkan ke layar utama**.
- **File APK / Play Store:** masukkan alamat aplikasi ke https://www.pwabuilder.com, pilih Android.

## Coba di HP sebelum dipakai
Login, tambah pasien uji, ambil foto (senter tidak tersedia di semua HP), simpan, buka riwayat, hapus pasien uji.

## Batasan
- Bukan alat diagnosis. Foto tidak dianalisis otomatis.
- Perlu internet untuk login dan menyimpan. Isian yang belum disimpan hilang jika aplikasi ditutup.
- Kategori hasil gabungan adalah aturan sederhana yang belum divalidasi. Terjemahan pertanyaan juga belum diuji.
- Data pasien dan foto mulut adalah data kesehatan. Siapkan persetujuan tertulis, izin etik (untuk penelitian),
  dan sesuaikan dengan UU Pelindungan Data Pribadi.
