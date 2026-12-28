# Website SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura

Website profil, layanan program pendidikan, berita, agenda, dan dashboard pengelolaan konten untuk **SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura** — dibangun dengan arsitektur terpisah menggunakan **Django 6 + Django REST Framework** (Backend) dan **Vite + React + React Router** (Frontend).

> **Catatan Tugas Kuliah:** Website ini dibuat untuk **Tugas 2 Mata Kuliah Pemrograman Web berbasis Framework (TIF1336)** dan **bukan website resmi** SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura.

---

## Identitas Anggota Kelompok

| Nama Lengkap | NIM | Akun GitHub | Peran / Kontribusi Utama |
|---|---|---|---|
| *(Lengkapi nama lengkap)* | `L200240231` | `@Raniaprilia-231` | Backend Django + DRF, Frontend Vite + React, Docker, Deployment & Dokumentasi |

> *Catatan: Jika dikerjakan berdua, tambahkan baris anggota kedua beserta NIM, akun GitHub, dan rincian kontribusinya.*

---

## Objek AUM & Sumber Data Riil

- **Nama Organisasi:** SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura
- **Nama Singkat:** SDIT Muh Al-Kautsar
- **Jenis:** AUM pendidikan (Sekolah Dasar Islam Terpadu, Swasta, NPSN `20310536`, Akreditasi `A`)
- **Wilayah:** Jl. Cendana II RT 03/RW 03, Desa Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah 57169
- **Organisasi Induk:** Pimpinan Cabang Muhammadiyah (PCM) Kartasura / Pimpinan Daerah Muhammadiyah (PDM) Kabupaten Sukoharjo

### Tabel Sumber Data

| Data | Sumber | Tanggal Diambil |
|---|---|---|
| Struktur Organisasi TA 2026/2027 (pimpinan, 22 pengurus struktural, 24 wali kelas 1A–6D, 11 karyawan) | Dokumen `Struktur Organisasi 2627.pdf` (`frontend/public/struktur-organisasi-2026-2027.pdf`) | 24 Desember 2026 |
| Daftar guru rujukan & tautan portal sekolah | [Profil Guru dan Karyawan — sditmuhalkautsar.sch.id](https://sditmuhalkautsar.sch.id/profil-guru-dan-karyawan/) (via tautan `https://share.google/HDUf7aTu84aWd01FY`) | 28 Desember 2026 |
| Profil singkat, sejarah berdiri (2002–2003, Izin No. 420/3346), visi, misi, dan target pembelajaran | [sditmuhalkautsar.sch.id/sejarah-singkat/](https://sditmuhalkautsar.sch.id/sejarah-singkat/) & [visi-dan-misi/](https://sditmuhalkautsar.sch.id/visi-dan-misi/) | 28 Desember 2026 |
| Kontak resmi (alamat, telepon kantor `(0271) 7652586`, email `info@sditmuhalkautsar.sch.id`) | [sditmuhalkautsar.sch.id/kontak-sekolah/](https://sditmuhalkautsar.sch.id/kontak-sekolah/) | 28 Desember 2026 |
| Daftar 23 ekstrakurikuler & rekam jejak prestasi siswa | [sditmuhalkautsar.sch.id/ekstrakurikuler/](https://sditmuhalkautsar.sch.id/ekstrakurikuler/) & [prestasi-siswa/](https://sditmuhalkautsar.sch.id/prestasi-siswa/) | 28 Desember 2026 |
| 9 arsip berita kegiatan sekolah (2020–2022) & riwayat agenda terlaksana | [sditmuhalkautsar.sch.id/feed/](https://sditmuhalkautsar.sch.id/feed/) & [category/artikel/](https://sditmuhalkautsar.sch.id/category/artikel/) | 28 Desember 2026 |
| Brosur resmi Penerimaan Siswa Baru (PSB) & Banner Pendaftaran TA 2027/2028 (muqodimah, visi & misi terbaru, tujuan, 6 target pembelajaran, waktu pembelajaran full day school, 11 fasilitas sekolah, 28 ekstrakurikuler, 24 program unggulan, kuota & syarat PSB, timeline TA 2027/2028, serta akun media sosial resmi) | Brosur cetak resmi & papan informasi di lokasi SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura | 29 Desember 2026 |
| Foto gedung kelas atas (gedung abu-abu), gedung kelas awal (gedung biru), ruang kelas Reguler & ICP, area English Zone, koridor kelas, serta Laboratorium Bahasa & Komputer (tampak depan & area komputer) | Dokumentasi foto langsung di lokasi sekolah (seluruh foto dipilih bebas wajah siswa) | 29 Desember 2026 |
| Data statistik TA 2026/2027 (751 siswa: 683 Reguler & 68 ICP; 28 kelas: 24 Reguler + 4 ICP; 76 guru & 16 tenaga kependidikan), jam layanan sekolah, serta daftar agenda Semester 1 (terlaksana) dan Semester 2 (akan datang) | Data langsung / wawancara pihak sekolah SDIT Muhammadiyah Al-Kautsar (TA 2026/2027) | 28 Desember 2026 |
| Identitas NPSN `20310536` dan status Akreditasi `A` | Data Pokok Pendidikan (Dapodik) Kemendikdasmen | 28 Desember 2026 |
| Berita prestasi Juara 1 Putra & Juara 2 Putri *Elementary Futsal Fest 2026* (22–23 Agustus 2026) | Jawa Pos Radar Solo | 28 Desember 2026 |
| Tautan terkait resmi Muhammadiyah & akun media sosial resmi sekolah (disajikan via `GET /api/tautan/`) | [muhammadiyah.or.id](https://muhammadiyah.or.id), [pdmsukoharjo.or.id](https://pdmsukoharjo.or.id), [pwmjateng.com](https://pwmjateng.com), [suaramuhammadiyah.id](https://suaramuhammadiyah.id), serta [Linktree Resmi SDIT Muh Al-Kautsar](https://linktr.ee/sditmuhammadiyahalkautsar) (Instagram `@sditmuhammadiyahalkautsar`, YouTube `@sditmuhammadiyahalkautsar`, TikTok `@sditmuhalkautsar`, Facebook, Spotify *Qur'an Corner*) | 29 Desember 2026 |
| Logo Sekolah SDIT Muhammadiyah Al-Kautsar | Diekstrak dari dokumen resmi sekolah (`frontend/public/logo-sekolah.png`) — digunakan atas persetujuan pihak sekolah | 29 Desember 2026 |
| Logo Muhammadiyah | [Wikimedia Commons — File:Muhammadiyah.svg](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) (K. H. Siradj Dahlan, vektor oleh Hibensis, lisensi CC BY-SA 4.0) — ditampilkan utuh tanpa diubah pada kartu naungan persyarikatan di footer | 10 Desember 2026 |
| Ilustrasi grafis sampul berita arsip | Dibuat khusus oleh pengembang (`backend/website/seed_assets/images/berita-*.jpg`) tanpa menggunakan foto wajah siswa | 28 Desember 2026 |

### Izin Penggunaan Data & Perlindungan Data Pribadi

- **Izin Dokumen & Logo Sekolah:** Dokumen `Struktur Organisasi 2627.pdf`, data statistik TA 2026/2027, foto lokasi gedung/fasilitas, serta penggunaan **logo sekolah** (`frontend/public/logo-sekolah.png`) telah memperoleh persetujuan pihak sekolah *(lengkapi nama pengurus/staf sekolah pemberi izin di sini)*, sementara **Logo Muhammadiyah** dari Wikimedia Commons tetap ditampilkan secara utuh tanpa diubah di footer beserta atribusi CC BY-SA 4.0.
- **Perlindungan Data Pribadi:**
  - Tidak menampilkan foto anak/siswa yang wajahnya dapat dikenali (seluruh foto gedung dan ruang kelas yang ditampilkan diambil dalam kondisi ruang kosong tanpa siswa; brosur dan banner yang memuat foto siswa hanya diambil teks informasinya saja).
  - Tidak menampilkan NIP, NIK, alamat rumah, maupun nomor HP pribadi guru/panitia; seluruh kontak menggunakan telepon kantor resmi `(0271) 7652586`, email resmi sekolah `info@sditmuhalkautsar.sch.id`, dan kanal media sosial resmi sekolah.
  - Data statistik siswa, pembagian rombongan belajar, jumlah guru/tendik, jam layanan, dan agenda Semester 1–2 TA 2026/2027 bersumber langsung dari informasi pihak sekolah; untuk agenda TA 2026/2027 yang belum memuat tanggal kalender spesifik, dicantumkan catatan bahwa tanggal rinci mengikuti pengumuman resmi sekolah.
  - Data kepengurusan di halaman `/profil` merujuk pada dokumen **TA 2026/2027** yang lebih mutakhir dibandingkan arsip laman `profil-guru-dan-karyawan/` tahun 2019.

### Kode yang Dipakai Ulang dari Tugas 1

- Proyek ini dibangun khusus untuk Tugas 2 dengan struktur backend DRF dan frontend Vite + React baru *(jika ada bagian model/admin/seed dari repositori Tugas 1 yang dipakai ulang, cantumkan tautan repo Tugas 1 dan bagian yang dipakai ulang di sini)*.

---

## Arsitektur Sistem

```mermaid
flowchart LR
    Browser["Browser Pengguna / Pengurus"]
    FE["Frontend (Vite + React SPA)\nPlatform: Vercel\nDomain: https://<subdomain>.<domain-pribadi>"]
    API["Backend REST API & Admin\nDjango 6 + DRF + Gunicorn\nPlatform: Vercel / Render / Railway\nURL: https://<api-host>/api/"]
    DB[("PostgreSQL\nSupabase / Neon\n(SQLite saat lokal)")]
    Storage[("Object Storage S3\nSupabase Storage / R2\n(Volume media/ saat lokal & Docker)")]

    Browser -->|"HTTPS (HTML/JS/CSS)"| FE
    Browser -->|"HTTPS JSON + Authorization: Bearer JWT"| API
    FE -.->|"Build-time VITE_API_URL"| API
    API -->|"psycopg3 / dj-database-url"| DB
    API -->|"django-storages (S3)"| Storage
    Browser -->|"Gambar media absolut"| Storage
```

### Struktur Monorepo

```text
.
├── backend/                     # Proyek Django 6 + DRF (dikelola dengan uv)
│   ├── config/                  # settings.py, urls.py, wsgi.py, asgi.py
│   ├── website/                 # models, serializers, views, permissions, throttling, admin, tests
│   │   ├── management/commands/ # seed_data.py (isi data riil + gambar)
│   │   └── seed_assets/         # data.json & images/*.jpg
│   ├── Dockerfile               # Python 3.13-slim + uv + WhiteNoise + Gunicorn (non-root)
│   ├── .env.example
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/                    # Proyek Vite + React + React Router
│   ├── public/                  # logo-muhammadiyah.svg & struktur-organisasi-2026-2027.pdf
│   ├── src/                     # components, context, hooks, lib/api.js, pages
│   ├── Dockerfile               # Multi-stage Node 22 builder + Nginx 1.27 SPA fallback
│   ├── nginx.conf
│   ├── vercel.json              # Rewrite SPA ke /index.html
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── .github/workflows/ci.yml     # GitHub Actions: Django check/test & Vite lint/build
├── compose.yaml                 # Docker Compose: db (Postgres 17), api, web
├── .env.example
└── README.md
```

---

## Ringkasan Endpoint API

Seluruh endpoint berada di bawah prefix `/api/` dan mengembalikan JSON dengan URL gambar absolut.

### Endpoint Publik (Tanpa Login)

| Method & URL | Keterangan |
|---|---|
| `GET /api/profil/` | Profil tunggal organisasi (objek JSON, bukan list) |
| `GET /api/pengurus/` | Daftar pengurus struktural TA 2026/2027 urut field `urutan` |
| `GET /api/layanan/`, `GET /api/layanan/<slug>/` | Daftar dan detail layanan/program sekolah |
| `GET /api/berita/` | Berita berstatus `terbit` (tidak termasuk draf/masa depan), pagination **6 per halaman** (`?page=`), pencarian `?search=` pada judul & isi |
| `GET /api/berita/<slug>/` | Detail berita terbit (`404` untuk draf atau tanggal masa depan) |
| `GET /api/agenda/?waktu=akan-datang` | Agenda mendatang, urut terdekat |
| `GET /api/agenda/?waktu=selesai` | Agenda terlaksana, urut terbaru |
| `GET /api/tautan/` | Daftar tautan terkait resmi Muhammadiyah |
| `POST /api/pesan/` | Kirim pesan kontak (`201` valid, `400` error per field, dibatasi throttle **5 pesan/jam per IP**) |

### Endpoint Autentikasi, Kelola (Staf `is_staff=True`) & Dokumentasi

| Method & URL | Keterangan |
|---|---|
| `POST /api/auth/token/` | Login JWT, mengembalikan `access` & `refresh` token |
| `POST /api/auth/token/refresh/` | Memperbarui `access` token dari `refresh` token |
| `/api/kelola/berita/` | CRUD penuh berita (termasuk draf) + unggah gambar sampul (`multipart/form-data`, maks. 4 MB) |
| `/api/kelola/pesan/` | Daftar pesan masuk (terbaru di atas) & `PATCH` status `sudah_dibaca` (tidak bisa membuat/mengubah isi pesan) |
| `GET /api/schema/` | Skema OpenAPI 3 (`drf-spectacular`) |
| `GET /api/docs/` | Dokumentasi interaktif Swagger UI |

---

## Cara Menjalankan di Laptop (Pengembangan Lokal)

### Prasyarat

- **Python 3.13** & **uv**
- **Node.js LTS (22+)** & **npm**

### 1. Menjalankan Backend

```powershell
cd backend
Copy-Item .env.example .env
# Isi SECRET_KEY pada backend/.env (biarkan DATABASE_URL kosong untuk SQLite lokal)
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data --reset
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

API aktif di `http://127.0.0.1:8000/api/`, Swagger UI di `http://127.0.0.1:8000/api/docs/`, dan Django Admin di `http://127.0.0.1:8000/admin/`.

Menjalankan seluruh unit test backend (`13 APITestCase`):

```powershell
cd backend
uv run python manage.py test
```

### 2. Menjalankan Frontend

```powershell
cd frontend
Copy-Item .env.example .env
# Pastikan VITE_API_URL=http://127.0.0.1:8000 (tanpa akhiran /api)
npm install
npm run dev
```

Frontend aktif di `http://localhost:5173`. Untuk pemeriksaan lint dan build produksi:

```powershell
cd frontend
npm run lint
npm run build
```

---

## Cara Menjalankan dengan Docker

Dari root repositori (hasil clone bersih, tanpa langkah manual tambahan):

```bash
docker compose up --build
```

Di terminal lain, isi data riil dan buat akun superuser/staf:

```bash
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

Layanan yang berjalan:
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:8000/api/`
- **Swagger UI:** `http://localhost:8000/api/docs/`
- **Django Admin:** `http://localhost:8000/admin/` (statis disajikan WhiteNoise meskipun `DEBUG=False`)

Data database (`postgres_data`) dan gambar unggahan (`media_data`) disimpan pada *named volume* Docker sehingga tetap aman saat `docker compose down` lalu `docker compose up` kembali.

---

## Deployment, Platform & Domain

### URL Produksi & Pemilihan Platform

> *Lengkapi URL produksi di bawah ini sesuai alamat deployment aktif Anda sebelum pengumpulan.*

| Komponen | Platform | URL Produksi | Alasan Memilih Platform |
|---|---|---|---|
| **Frontend** | Vercel | `https://<subdomain>.<domain-anda>` *(isi URL aktif)* | Dukungan bawaan untuk Vite + React SPA (`frontend/vercel.json`), HTTPS otomatis, CDN global, dan integrasi langsung dengan domain kustom & GitHub. |
| **Backend API** | Vercel / Render / Railway *(sesuaikan)* | `https://<api-host>/api/` *(isi URL aktif)* | Mendukung Python/Django (`backend/vercel.json` & `backend/Dockerfile`), konfigurasi env aman, dan kemudahan redeploy otomatis. |
| **Dokumentasi API** | Sama dengan Backend | `https://<api-host>/api/docs/` *(isi URL aktif)* | Swagger UI otomatis dari `drf-spectacular`. |
| **Database** | Supabase (PostgreSQL) | Managed PostgreSQL (Transaction Pooler) | PostgreSQL terkelola dengan *free tier* yang stabil, kompatibel dengan `psycopg3` (`conn_max_age=0`, `DISABLE_SERVER_SIDE_CURSORS=True`). |
| **Object Storage Media** | Supabase Storage (Protokol S3) | Bucket publik via `django-storages[s3]` | Terintegrasi satu proyek dengan database Supabase sehingga gambar unggahan tetap permanen meskipun backend di-redeploy. |

### Informasi Domain & Tabel Record DNS

- **Registrar Domain:** *(Isi registrar PANDI yang digunakan, mis. Niagahoster / Rumahweb / Biznet Gio / Cloudflare)*
- **Domain Pribadi:** *(Isi domain pribadi Anda, mis. `namaanda.my.id` — bukan domain yang meniru nama resmi sekolah tanpa izin tertulis)*

| Type | Name / Host | Value / Target | Keterangan |
|---|---|---|---|
| `CNAME` | `sdit-alkautsar` *(sesuaikan subdomain)* | `cname.vercel-dns.com` | Mengarahkan subdomain frontend ke Vercel (HTTPS aktif otomatis) |
| `CNAME` *(opsional)* | `api.sdit-alkautsar` *(jika pakai subdomain API)* | *(Target CNAME platform backend)* | Mengarahkan subdomain API ke layanan backend |

---

## Environment Variable

Seluruh variabel rahasia hanya diatur melalui file `.env` lokal (terdaftar di `.gitignore`) atau dashboard environment variable platform produksi. Daftar variabel lengkap tersedia pada:

- Root Docker Compose: [`.env.example`](.env.example)
- Backend Django + DRF: [`backend/.env.example`](backend/.env.example)
- Frontend Vite + React: [`frontend/.env.example`](frontend/.env.example)

Variabel utama backend: `SECRET_KEY`, `DEBUG` (`False` di produksi), `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS` (hanya mengizinkan domain FE, `CORS_ALLOW_ALL_ORIGINS=False`), `DATABASE_URL`, `DB_SSL_REQUIRE` (opsional), serta kunci S3 object storage (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_STORAGE_BUCKET_NAME`, `AWS_S3_ENDPOINT_URL`, `AWS_S3_REGION_NAME`, `AWS_S3_CUSTOM_DOMAIN`).

Variabel utama frontend: `VITE_API_URL` (ditanam saat build; pada Docker dikirim lewat `build args`).

---

## Penyimpanan Token Autentikasi & Keamanan

1. **Tempat Penyimpanan Token:**
   JWT `access` token, `refresh` token, dan `username` disimpan di **`sessionStorage`** (`frontend/src/lib/api.js`) dan dikirim ke backend melalui header HTTP `Authorization: Bearer <token>` — **bukan cookie**, karena frontend dan backend berada di domain berbeda.
2. **Alasan & Risiko Keamanan (XSS):**
   - Dibandingkan `localStorage`, `sessionStorage` otomatis dibersihkan ketika tab/jendela browser ditutup sehingga memperkecil jendela paparan token pada perangkat bersama.
   - Risiko utamanya adalah **Cross-Site Scripting (XSS)**: apabila terdapat skrip berbahaya yang berhasil dieksekusi di halaman frontend, skrip tersebut dapat membaca nilai di `sessionStorage`.
   - **Mitigasi yang diterapkan:** React melakukan *escaping* output secara default dan proyek ini tidak menggunakan `dangerouslySetInnerHTML`, masa berlaku *access token* dibatasi 2 jam (`SIMPLE_JWT`), `CORS_ALLOWED_ORIGINS` dibatasi ketat hanya ke domain frontend, dan endpoint `/api/kelola/*` memverifikasi permission khusus staf (`IsStaffPengurus`).
3. **Alur Saat Token Kedaluwarsa:**
   - Saat permintaan berautentikasi (`auth: true`) menerima respons `401 Unauthorized`, `apiFetch` otomatis memanggil `POST /api/auth/token/refresh/` menggunakan `refresh` token.
   - Jika pembaruan berhasil, `access` token baru disimpan dan permintaan awal diulang secara transparan.
   - Jika `refresh` token juga kedaluwarsa atau tidak valid, seluruh token di `sessionStorage` dihapus, event `auth:expired` dipicu ke `AuthContext`, dan pengguna otomatis diarahkan kembali ke `/masuk` dengan pesan *"Sesi login telah berakhir. Silakan masuk kembali."*

---

## Akun Demo Pengurus (Penilaian)

Akun staf (`is_staff=True`) untuk menguji login `/masuk` dan dashboard `/kelola` di lingkungan produksi **tidak di-commit ke repositori** demi keamanan, dan dikirimkan terpisah melalui catatan pengumpulan di Google Classroom.

---

## Atribusi

- **Logo Muhammadiyah:** K. H. Siradj Dahlan, vektor oleh Hibensis, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg), lisensi CC BY-SA 4.0 (ditampilkan utuh tanpa diubah pada footer).
- **Logo Sekolah:** Logo resmi SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura (`frontend/public/logo-sekolah.png`), digunakan atas persetujuan pihak sekolah.
- **Foto Gedung & Fasilitas Sekolah:** Dokumentasi langsung lokasi SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura (`backend/website/seed_assets/images/hero-sekolah.jpg`, `layanan-*.jpg`, dan `frontend/public/fasilitas/*.jpg`), tanpa menampilkan wajah siswa.
- **Ilustrasi Grafis Sampul Berita:** Dibuat khusus untuk portal tugas kuliah ini tanpa menampilkan foto wajah peserta didik.
- **Dokumen Struktur Organisasi:** Bagan Struktur Organisasi SDIT Muhammadiyah Al-Kautsar Tahun Ajaran 2026/2027 (`frontend/public/struktur-organisasi-2026-2027.pdf`).
