# LAM Teknik - Simulator Kelayakan Unggul

Aplikasi web statis untuk mensimulasikan kelayakan akreditasi LAM Teknik 2025 berdasarkan acuan prosedur 2026.

## Fitur
- Login berbasis role: Program Studi, Auditor Eksternal, dan Super Admin
- 7 kriteria, 28 butir indikator, bobot, dan skor 1.00–4.00
- Checklist 3 syarat wajib Bagian A dan 8 syarat unggul Bagian B
- Bukti berupa tautan atau unggahan file
- Verifikasi auditor dan catatan revisi
- Dashboard, radar chart, distribusi skor, dan gap analysis
- CRUD akun pengguna
- Penyimpanan lokal menggunakan `localStorage`
- Export CSV dan cetak PDF
- Responsif untuk desktop dan mobile

## Menjalankan
```bash
cd lam-teknik-simulator
npm start
```
Buka `http://localhost:4173`.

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


## Deploy ke Streamlit Cloud
Buka Streamlit Community Cloud ---> https://share.streamlit.io.

Pilih:

- Repository: dashboard-course
- Branch: main
- Main file path: sesi1/app_hello.py

Klik Deploy.
