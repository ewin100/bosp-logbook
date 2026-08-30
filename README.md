# BOSP Log Book 🗓️💰

**BOSP Log Book** adalah aplikasi web modern yang dirancang untuk membantu bendahara dan operator sekolah dalam mencatat, memantau, dan mengelola penggunaan dana Bantuan Operasional Satuan Pendidikan (BOSP). 

Dibangun dengan **Next.js**, aplikasi ini menyajikan visualisasi data yang intuitif melalui kalender interaktif dan tabel rekapitulasi yang terintegrasi secara *real-time* dengan **Firebase**.

## ✨ Fitur Utama

- 🔐 **Autentikasi Aman**: Login terintegrasi menggunakan Akun Google (Firebase Auth). Data dipisahkan secara aman per pengguna.
- 📅 **Kalender Interaktif**: Tampilan kalender dinamis dengan dukungan rentang kegiatan multi-hari (tradisional format Minggu - Sabtu).
- 🎨 **Mode Mewarnai (Highlight)**: Fitur kanvas "Mode Mewarnai" inovatif untuk menyorot atau menandai hari-hari tertentu dengan cepat (mendukung klik & *drag*).
- 📝 **Manajemen Kegiatan**: Pencatatan judul, nominal (Otomatis format Rupiah), kategori, serta opsi deskripsi lanjutan.
- 📊 **Tabel Rekapitulasi (Summary)**: Menampilkan riwayat kegiatan yang bisa dicari (search), diurutkan (sorting), dan disaring (filter) berdasarkan kategori.
- ☁️ **Cloud Sync**: Penyimpanan data *real-time* dan tersinkronisasi antar perangkat menggunakan Firebase Firestore.

## 🛠️ Teknologi yang Digunakan

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Authentication & Cloud Firestore)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Utility**: `react-big-calendar`, `date-fns` (Locale ID), `lucide-react` (Icons)

## 🚀 Cara Menjalankan (Lokal)

### 1. Prasyarat
Pastikan Anda sudah menginstal **Node.js** (versi 18.x atau terbaru) dan memiliki konfigurasi **Firebase**.

### 2. Instalasi
*Clone* repositori ini dan masuk ke direktori proyek:
```bash
git clone <url-repo-anda>
cd kalender-bosp
npm install
```

### 3. Konfigurasi Firebase (Environment Variables)
Buat file bernama `.env.local` di *root* folder proyek, lalu isi dengan konfigurasi Firebase Anda (bisa didapatkan dari Firebase Console > Project Settings):
```env
NEXT_PUBLIC_FIREBASE_PROJECT_ID="project-id-anda"
NEXT_PUBLIC_FIREBASE_APP_ID="app-id-anda"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="bucket-anda.firebasestorage.app"
NEXT_PUBLIC_FIREBASE_API_KEY="api-key-anda"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="domain-anda.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="sender-id-anda"
```

### 4. Jalankan Server Pengembangan
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser Anda untuk melihat aplikasi berjalan.

## 🌐 Deployment (Publikasi Publik)

Aplikasi ini sangat dioptimalkan untuk di-*deploy* secara gratis menggunakan [Vercel](https://vercel.com/):
1. Push kode Anda ke GitHub.
2. Buat proyek baru di Vercel dan hubungkan ke repository GitHub Anda.
3. Masukkan seluruh variabel dari `.env.local` ke menu **Environment Variables** di Vercel (Sebelum Deploy).
4. Klik **Deploy**.
5. **Penting:** Tambahkan domain Vercel Anda (misal: `app-anda.vercel.app`) ke menu **Authorized Domains** pada tab Settings di Firebase Authentication agar fitur Login Google dapat diakses oleh publik.

## 📄 Hak Cipta & Lisensi
&copy; 2026 Edwin Yuniar. All rights reserved.
