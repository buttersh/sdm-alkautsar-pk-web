# Frontend

Aplikasi React + Vite + React Router untuk website **SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura**.

## Menjalankan Lokal

Salin `.env.example` menjadi `.env` dan pastikan `VITE_API_URL` mengarah ke server backend Django (tanpa akhiran `/api`).

```powershell
npm install
npm run dev
```

## Pemeriksaan

```powershell
npm run lint
npm run build
```

Konfigurasi API client dan autentikasi token berada di `src/lib/api.js`. Dokumen bagan struktur organisasi berada di `public/struktur-organisasi-2026-2027.pdf` dan ditampilkan serta dapat diunduh pada halaman `/profil`.
