from datetime import timedelta
from io import BytesIO
import tempfile

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)

User = get_user_model()


class WebsiteAPITestCase(APITestCase):
    def setUp(self):
        cache.clear()
        self.now = timezone.now()

        self.profil = Profil.objects.create(
            nama="SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura",
            nama_singkat="SDIT Muh Al-Kautsar",
            jenis=Profil.JenisOrganisasi.AUM_PENDIDIKAN,
            organisasi_induk="PCM Kartasura",
            tagline="Unggul dalam IMTAK, Berprestasi dalam IPTEK, dan Berkarakter Islami",
            tentang="Sekolah dasar Islam terpadu Muhammadiyah di Gumpang, Kartasura.",
            sejarah="Sejarah sekolah.",
            visi="Menyiapkan generasi yang unggul dalam IMTAK dan IPTEK.",
            misi="Menanamkan akhlak mulia\nMengembangkan potensi akademik",
            alamat="Jl. Cendana II Gumpang, Kartasura, Sukoharjo",
            telepon="(0271) 7652586",
            email="info@sditmuhalkautsar.sch.id",
            angka_1_label="Siswa Aktif",
            angka_1_nilai="704",
        )
        self.pengurus = Pengurus.objects.create(
            nama="Pimpinan Sekolah",
            jabatan="Kepala Sekolah",
            periode="2022–2027",
            urutan=1,
        )
        self.layanan = Layanan.objects.create(
            nama="Program Khusus Tahfidz",
            ringkasan="Pembinaan hafalan Al-Qur'an siswa.",
            deskripsi="Deskripsi lengkap program tahfidz.",
            urutan=1,
        )
        self.tautan = TautanTerkait.objects.create(
            nama="PP Muhammadiyah",
            url="https://muhammadiyah.or.id",
            urutan=1,
        )

        # Buat 7 berita terbit agar pagination (6/halaman) teruji
        for i in range(1, 8):
            Berita.objects.create(
                judul=f"Kegiatan Sekolah Ke-{i}",
                ringkasan=f"Ringkasan kegiatan {i}",
                isi=f"Isi berita kegiatan sekolah nomor {i} di Kartasura.",
                tanggal_terbit=self.now - timedelta(days=i),
                status=Berita.StatusTerbit.TERBIT,
            )

        self.berita_terbit = Berita.objects.terbit().first()
        self.berita_draf = Berita.objects.create(
            judul="Berita Masih Draf",
            ringkasan="Ringkasan draf",
            isi="Belum boleh tampil ke publik.",
            tanggal_terbit=self.now - timedelta(days=1),
            status=Berita.StatusTerbit.DRAF,
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Berita Terjadwal Masa Depan",
            ringkasan="Ringkasan jadwal",
            isi="Terbit minggu depan.",
            tanggal_terbit=self.now + timedelta(days=7),
            status=Berita.StatusTerbit.TERBIT,
        )

        self.agenda_datang = Agenda.objects.create(
            nama_kegiatan="Penerimaan Peserta Didik Baru",
            waktu_mulai=self.now + timedelta(days=10),
            tempat="Gedung Sekolah",
            keterangan="Gelombang 1",
        )
        self.agenda_selesai = Agenda.objects.create(
            nama_kegiatan="Rapat Awal Semester",
            waktu_mulai=self.now - timedelta(days=10),
            tempat="Aula Sekolah",
            keterangan="Sudah terlaksana",
        )

        self.staff_user = User.objects.create_user(
            username="staf_test",
            password="PasswordKuat123!",
            is_staff=True,
        )
        self.normal_user = User.objects.create_user(
            username="warga_test",
            password="PasswordKuat123!",
            is_staff=False,
        )

    def _get_token(self, username: str, password: str) -> str:
        res = self.client.post(
            "/api/auth/token/",
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        return res.data["access"]

    def test_1_semua_endpoint_publik_merespons_200(self):
        endpoints = [
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            f"/api/layanan/{self.layanan.slug}/",
            "/api/berita/",
            f"/api/berita/{self.berita_terbit.slug}/",
            "/api/agenda/?waktu=akan-datang",
            "/api/agenda/?waktu=selesai",
            "/api/tautan/",
            "/api/schema/",
            "/api/docs/",
        ]
        for url in endpoints:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, f"Gagal di {url}")

        # Profil wajib berupa satu objek dict, bukan list
        res_profil = self.client.get("/api/profil/")
        self.assertIsInstance(res_profil.data, dict)
        self.assertEqual(res_profil.data["nama_singkat"], "SDIT Muh Al-Kautsar")

    def test_2_berita_draf_dan_masa_depan_tersembunyi_dan_404(self):
        res_list = self.client.get("/api/berita/")
        self.assertEqual(res_list.status_code, status.HTTP_200_OK)
        self.assertEqual(res_list.data["count"], 7)
        self.assertEqual(len(res_list.data["results"]), 6)

        slugs = [item["slug"] for item in res_list.data["results"]]
        self.assertNotIn(self.berita_draf.slug, slugs)
        self.assertNotIn(self.berita_masa_depan.slug, slugs)

        res_draf = self.client.get(f"/api/berita/{self.berita_draf.slug}/")
        self.assertEqual(res_draf.status_code, status.HTTP_404_NOT_FOUND)

        res_future = self.client.get(f"/api/berita/{self.berita_masa_depan.slug}/")
        self.assertEqual(res_future.status_code, status.HTTP_404_NOT_FOUND)

    def test_3_pencarian_berita_dan_filter_agenda(self):
        res_search = self.client.get("/api/berita/?search=Ke-3")
        self.assertEqual(res_search.status_code, status.HTTP_200_OK)
        self.assertEqual(res_search.data["count"], 1)

        res_datang = self.client.get("/api/agenda/?waktu=akan-datang")
        self.assertEqual(len(res_datang.data), 1)
        self.assertEqual(res_datang.data[0]["id"], self.agenda_datang.id)

        res_selesai = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual(len(res_selesai.data), 1)
        self.assertEqual(res_selesai.data[0]["id"], self.agenda_selesai.id)

    def test_4_post_pesan_valid_201_dan_tersimpan(self):
        payload = {
            "nama": "Budi Santoso",
            "email": "budi@example.com",
            "subjek": "Tanya Jadwal PPDB",
            "pesan": "Assalamualaikum, mohon informasi jadwal pendaftaran siswa baru tahun ajaran ini.",
        }
        res = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)

    def test_5_post_pesan_tidak_valid_400_dengan_error_per_field(self):
        payload = {
            "nama": "A",
            "email": "bukan-email",
            "subjek": "Hi",
            "pesan": "Terlalu pendek",
        }
        res = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("nama", res.data)
        self.assertIn("email", res.data)
        self.assertIn("subjek", res.data)
        self.assertIn("pesan", res.data)

    def test_6_kelola_berita_tanpa_token_401(self):
        res = self.client.get("/api/kelola/berita/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_7_kelola_berita_non_staf_403(self):
        token = self._get_token("warga_test", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        res = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Ilegal",
                "ringkasan": "Ringkasan",
                "isi": "Isi berita",
                "status": "draf",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_8_staf_dengan_token_bisa_kelola_berita_201_termasuk_draf(self):
        token = self._get_token("staf_test", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        res_create = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Baru Dari Dashboard",
                "ringkasan": "Ringkasan berita baru",
                "isi": "Isi lengkap berita baru dari dashboard pengurus.",
                "status": "draf",
            },
            format="json",
        )
        self.assertEqual(res_create.status_code, status.HTTP_201_CREATED)

        # Endpoint kelola menampilkan seluruh berita termasuk draf & masa depan
        res_list = self.client.get("/api/kelola/berita/")
        self.assertEqual(res_list.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_list.data), 10)

    def test_9_kelola_pesan_hanya_tandai_dibaca_tidak_bisa_create_atau_ubah_isi(self):
        pesan = PesanMasuk.objects.create(
            nama="Siti Aminah",
            email="siti@example.com",
            subjek="Pertanyaan Ekstrakurikuler",
            pesan="Apakah ada ekstrakurikuler panahan untuk kelas tiga?",
        )
        token = self._get_token("staf_test", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        # Tidak bisa membuat pesan lewat /api/kelola/pesan/
        res_post = self.client.post("/api/kelola/pesan/", {"nama": "X"}, format="json")
        self.assertEqual(res_post.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

        # PATCH hanya mengubah sudah_dibaca; isi pesan tidak berubah
        res_patch = self.client.patch(
            f"/api/kelola/pesan/{pesan.id}/",
            {"sudah_dibaca": True, "pesan": "Isi diubah paksa"},
            format="json",
        )
        self.assertEqual(res_patch.status_code, status.HTTP_200_OK)
        pesan.refresh_from_db()
        self.assertTrue(pesan.sudah_dibaca)
        self.assertEqual(
            pesan.pesan,
            "Apakah ada ekstrakurikuler panahan untuk kelas tiga?",
        )

    def test_10_slug_otomatis_tetap_unik_jika_judul_sama(self):
        b1 = Berita.objects.create(
            judul="Pengumuman Libur",
            ringkasan="R1",
            isi="Isi 1",
            status=Berita.StatusTerbit.TERBIT,
        )
        b2 = Berita.objects.create(
            judul="Pengumuman Libur",
            ringkasan="R2",
            isi="Isi 2",
            status=Berita.StatusTerbit.TERBIT,
        )
        self.assertEqual(b1.slug, "pengumuman-libur")
        self.assertEqual(b2.slug, "pengumuman-libur-2")

    def _make_test_image(self, name="sampul.png"):
        buf = BytesIO()
        Image.new("RGB", (120, 80), color=(201, 91, 30)).save(buf, format="PNG")
        return SimpleUploadedFile(name, buf.getvalue(), content_type="image/png")

    def test_11_url_gambar_di_respons_api_adalah_url_absolut(self):
        with tempfile.TemporaryDirectory() as tmp_media:
            with override_settings(MEDIA_ROOT=tmp_media):
                token = self._get_token("staf_test", "PasswordKuat123!")
                self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
                res = self.client.post(
                    "/api/kelola/berita/",
                    {
                        "judul": "Berita Dengan Gambar Sampul",
                        "ringkasan": "Ringkasan berita bergambar",
                        "isi": "Isi lengkap berita bergambar untuk uji URL absolut.",
                        "status": "terbit",
                        "gambar_sampul": self._make_test_image(),
                    },
                    format="multipart",
                )
                self.assertEqual(res.status_code, status.HTTP_201_CREATED)
                self.assertTrue(res.data["gambar_sampul"].startswith("http://"))

                self.client.credentials()
                res_pub = self.client.get(f"/api/berita/{res.data['slug']}/")
                self.assertEqual(res_pub.status_code, status.HTTP_200_OK)
                self.assertTrue(res_pub.data["gambar_sampul"].startswith("http://"))

    def test_12_throttling_pesan_mengembalikan_429_setelah_5_permintaan(self):
        payload = {
            "nama": "Wali Murid",
            "email": "wali@example.com",
            "subjek": "Uji Batas Kirim",
            "pesan": "Ini adalah pesan pengujian untuk memeriksa pembatasan laju pengiriman.",
        }
        for _ in range(5):
            res = self.client.post("/api/pesan/", payload, format="json")
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        res_blocked = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(res_blocked.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_13_seed_data_mengisi_data_riil_dan_gambar(self):
        with tempfile.TemporaryDirectory() as tmp_media:
            with override_settings(MEDIA_ROOT=tmp_media):
                call_command("seed_data", "--reset", verbosity=0)
                self.assertEqual(Profil.objects.count(), 1)
                profil = Profil.objects.first()
                self.assertEqual(profil.nama_singkat, "SDIT Muh Al-Kautsar")
                self.assertEqual(profil.angka_1_nilai, "751")
                self.assertEqual(profil.angka_2_nilai, "92")
                self.assertEqual(profil.angka_3_nilai, "28 Kelas")
                self.assertIn("07.00–15.30", profil.jam_layanan)
                self.assertIn("peduli terhadap lingkungan", profil.visi.lower())
                self.assertTrue(bool(profil.gambar_utama.name))
                self.assertGreaterEqual(Pengurus.objects.count(), 20)
                self.assertGreaterEqual(Layanan.objects.count(), 6)
                self.assertGreaterEqual(Berita.objects.terbit().count(), 7)
                self.assertGreaterEqual(Agenda.objects.count(), 12)
                self.assertGreaterEqual(TautanTerkait.objects.count(), 10)