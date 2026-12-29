# LAM Teknik - Simulator Kelayakan Unggul

Aplikasi web statis untuk mensimulasikan kelayakan akreditasi LAM Teknik 2025 berdasarkan acuan prosedur 2026.

## Fitur
- Login berbasis role: Program Studi, Auditor Eksternal, dan Super Admin
- 7 kriteria, 28 butir indikator, bobot, pilihan skor klik 1–4 dengan tooltip keterangan, dan input skor presisi 1.00–4.00
- Checklist 3 syarat wajib Bagian A dan 8 syarat unggul Bagian B
- Bukti berupa tautan atau unggahan file pada 7 Kriteria dan Syarat Perlu, dengan pratinjau dan unduh
- Repository File untuk mencari, meninjau, mengunduh, dan menghapus file bukti
- Verifikasi auditor dan catatan revisi
- Dashboard, radar chart, distribusi skor, dan gap analysis
- Ringkasan Syarat Perlu di Dashboard dapat diklik untuk membuka checklist, termasuk langsung menuju Bagian A atau B
- Preset skenario dapat diterapkan saat data dapat diedit; grafik Dashboard dan butir Gap Analysis dapat diklik untuk membuka kriteria/indikator terkait
- CRUD akun pengguna
- Autosave ke `localStorage` dengan status tersimpan
- Submit Program Studi ke Auditor, penguncian setelah submit, persetujuan atau permintaan revisi, dan submit ulang
- Auditor dapat mengubah skor serta memverifikasi/catat revisi pada pengajuan yang dikirim
- Super Admin dapat mengelola kriteria, bobot, indikator, skor, dan akun; kriteria/indikator yang dihapus diarsipkan agar data bukti tetap aman
- Data skor, kriteria, dan pengajuan masih tersimpan di `localStorage`; file bukti dapat disimpan terpisah di Supabase Storage agar tersedia lintas perangkat
- Export CSV dan cetak PDF
- Responsif untuk desktop dan mobile

<<<<<<< HEAD
## Menjalankan di Lokal Computer menggunakan  VSC
=======
Keterangan skor 1–4 merupakan panduan umum untuk simulasi, bukan rubrik resmi yang berbeda untuk setiap indikator.

## Menjalankan
>>>>>>> 0076198 (Initial commit)
```bash
cd lam-teknik-simulator
npm start
```
Buka `http://localhost:4173`.

## Aktifkan penyimpanan file cloud

Folder repository website tidak dapat dipakai sebagai penyimpanan runtime yang persisten pada Netlify, Vercel, atau hosting statis lain. File cloud disimpan di bucket privat Supabase, sehingga tetap ada saat situs dipindahkan antar-host. Project Supabase belum dibuat atau dikonfigurasi sampai langkah berikut selesai.

1. Buat project Supabase.
2. Jalankan seluruh isi `supabase/schema.sql` melalui **SQL Editor** project.
3. Nonaktifkan pendaftaran publik di pengaturan **Authentication**.
4. Buat akun awal melalui **Authentication → Users**. Trigger schema membuat profil nonaktif. Jalankan SQL berikut dengan email akun awal untuk menjadikannya Super Admin:

   ```sql
   update public.profiles
   set role = 'admin', status = 'aktif'
   where email = 'email-admin-anda';
   ```

5. Pasang Supabase CLI, lalu hubungkan dan deploy fungsi pengelolaan akun:

   ```bash
   supabase login
   supabase link --project-ref PROJECT_REF
   supabase functions deploy admin-users
   ```

   Fungsi memakai secret service-role dari environment Supabase. Jangan pernah menaruh service-role key di file frontend.
6. Isi `url` dan `anonKey` di `src/supabase-config.js` memakai Project URL dan anon/publishable key dari Supabase. Kunci ini memang dikirim ke browser; akses tetap dibatasi oleh RLS di `schema.sql`.
7. Deploy folder website sebagai situs statis (untuk Netlify, publish directory adalah repository root). Supabase menyimpan file secara terpisah, jadi tidak diperlukan filesystem tulis pada hosting.

Setelah konfigurasi aktif, login memakai akun Supabase; akun demo lokal disembunyikan. Program Studi dapat mengunggah dan menghapus file miliknya, Auditor dapat meninjau/mengunduh, dan Super Admin dapat menghapus file apa pun serta mengelola akun. Bucket privat membatasi tautan sementara yang dibuat aplikasi; ukuran maksimum awal 50 MB per file.

File yang pernah diunggah sebelum Supabase dikonfigurasi tetap berada di `localStorage` browser lama dan tidak dimigrasikan otomatis. Unggah kembali file tersebut setelah cloud aktif. Skor, kriteria, dan status pengajuan tetap lokal pada browser/perangkat; hanya autentikasi/profil dan file bukti yang dibagikan lewat Supabase.

Tanpa konfigurasi Supabase, aplikasi tetap berjalan dalam mode demo lokal dan menampilkan peringatan bahwa unggahan tidak persisten lintas perangkat. Batas kuota cloud mengikuti paket Supabase yang digunakan.

## Akun demo
| Role | Email | Password |
|---|---|---|
| Program Studi | prodi@itsb.ac.id | prodi123 |
| Auditor | auditor@lamteknik.or.id | auditor123 |
| Super Admin | admin@sistem.ac.id | admin123 |


## Buka Terminal di VS Code

Pilih menu:

Terminal → New Terminal

Jalankan:

    git init
    git add .
    git commit -m "Initial commit"
<<<<<<< HEAD
    git push -u origin main

## Deploy ke Streamlit Cloud
Buka Streamlit Community Cloud ---> https://share.streamlit.io.

Pilih:

- Repository: Pilih di akun Github anda
- Branch: main
- Main file path: pilih folder repository yang sesuai

Klik Deploy.
=======


## Hubungkan dengan GitHub

1. Buka GitHub.
2. Buat repository bernama dashboard-course.
3. Kembali ke Terminal VS Code.
4. Jalankan perintah berikut (ganti USERNAME dengan username GitHub Anda).
   
   - git branch -M main
   - git remote add origin https://github.com/pakardata1/LAM-Teknik-Simulator.git
   - git add .
   - git commit -m "Initial commit"
   - git push -u origin main
<<<<<<< HEAD
>>>>>>> 0076198 (Initial commit)
=======

## Link Website Netlify

https://lam-teknik-simulator.netlify.app
>>>>>>> 0f942a5 (Initial commit)
