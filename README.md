# Website SD Muhammadiyah Al Kautsar PK Kartasura

Website informasi dan administrasi SD Muhammadiyah Al Kautsar Program Khusus Kartasura.

## Struktur repositori

- `frontend/`: aplikasi React + Vite.
- `backend/`: API dan admin Django.

## Persyaratan

- Node.js dan npm
- Python 3.13
- `uv` (direkomendasikan untuk environment backend)

## Menjalankan frontend

```powershell
cd frontend
npm install
npm run dev
```

## Menjalankan backend

```powershell
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py runserver
```

## Struktur organisasi

Dokumen struktur organisasi SDIT Muhammadiyah Al-Kautsar Tahun Ajaran 2026/2027 disediakan di halaman Profil dan dapat diunduh dari:

- `frontend/public/struktur-organisasi-2026-2027.pdf`
- `https://<host-aplikasi>/struktur-organisasi-2026-2027.pdf`

Saat memperbarui dokumen, ganti file PDF pada lokasi tersebut dengan mempertahankan nama file agar tautan halaman Profil tidak perlu diubah. Jika nama file berubah, perbarui referensi pada `frontend/src/pages/ProfilPage.jsx`.

## Catatan

Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework dan bukan website resmi sekolah. Data serta dokumen bersumber dari arsip/dokumen yang diberikan pihak terkait; verifikasi kembali sebelum dipublikasikan secara resmi.
