import { useEffect, useState } from "react";
import {
  Award,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Users,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

// Target Pembelajaran, Jadwal, dan Fasilitas dari Brosur Resmi SDIT Muhammadiyah Al-Kautsar
const TARGET_PEMBELAJARAN = [
  "Memberikan dasar akidah sesuai Al-Qur'an dan Sunnah (Al-Hadits).",
  "Kemampuan menjalankan shalat, berdzikir, dan berdoa dengan baik dan benar.",
  "Terampil membaca, menulis, dan berhitung.",
  "Peduli dan berperilaku mulia terhadap sesama.",
  "Berprestasi berdasarkan IMTAK dan IPTEK.",
  "Membentuk pribadi yang cerdas, kuat, dan sehat.",
];

const FASILITAS_SEKOLAH = [
  "Gedung milik sendiri",
  "Kampus representatif dan kondusif",
  "Masjid yang luas sebagai sarana ibadah siswa di sekolah",
  "Ruang belajar memadai dilengkapi AC, TV LED, dan CCTV",
  "Sound Terpadu di setiap kelas",
  "Kelas kecil diampu oleh guru utama dan guru pendamping",
  "Dekat dengan sarana olahraga",
  "Perpustakaan yang dikelola oleh tenaga profesional",
  "Pelayanan Alkamart, Kantin Sehat, dan UKS",
  "Program transaksi Alka Pay dan layanan Alka Trans",
  "Laboratorium Bahasa & Komputer yang representatif",
];

const GALERI_GEDUNG = [
  {
    src: "/fasilitas/gedung-utama.jpg",
    judul: "Gedung Utama Sekolah",
    ket: "Tampak depan gedung bertingkat milik sendiri di Jl. Cendana II Gumpang, Kartasura.",
  },
  {
    src: "/fasilitas/papan-nama-sekolah.jpg",
    judul: "Fasad & Papan Nama Sekolah",
    ket: "Identitas utama SDIT Muhammadiyah Al-Kautsar — The School of Champion.",
  },
  {
    src: "/fasilitas/kelas-icp-utama.jpg",
    judul: "Ruang Kelas International Class Program (ICP)",
    ket: "Ruang belajar ICP ber-AC dilengkapi meja ergonomis dan loker individu siswa.",
  },
  {
    src: "/fasilitas/kelas-icp-english-zone.jpg",
    judul: "Kelas ICP — Area English Zone",
    ket: "Lingkungan pembiasaan bahasa Inggris dengan pendingin udara ganda.",
  },
  {
    src: "/fasilitas/kelas-reguler-depan.jpg",
    judul: "Ruang Kelas Reguler (Tampak Depan)",
    ket: "Dilengkapi TV LED, AC, papan tulis lebar, dan sound terpadu di setiap kelas.",
  },
  {
    src: "/fasilitas/kelas-reguler-ruang.jpg",
    judul: "Ruang Kelas Reguler (Area Belajar)",
    ket: "Ruang kelas luas, terang, dan nyaman dengan meja-kursi siswa modern.",
  },
  {
    src: "/fasilitas/lab-bahasa-komputer-1.jpg",
    judul: "Laboratorium Bahasa & Komputer",
    ket: "Deretan unit komputer lengkap dengan perangkat headphone audio dan proyektor.",
  },
  {
    src: "/fasilitas/lab-bahasa-komputer-2.jpg",
    judul: "Ruang Multimedia Interaktif",
    ket: "Dilengkapi layar pintar (interactive flat panel) dan perangkat multimedia pembelajaran.",
  },
  {
    src: "/fasilitas/koridor-gedung-icp.jpg",
    judul: "Koridor Gedung Kelas ICP",
    ket: "Selasar bersih dan lapang yang menghubungkan ruang kelas 1–2 ICP (Ibnu Sina).",
  },
  {
    src: "/fasilitas/kelas-2-icp-ibnu-khaldun.jpg",
    judul: "Ruang Kelas 2 ICP B — Ibnu Khaldun",
    ket: "Dilengkapi kamera CCTV, speaker kelas, rak sepatu rapi, dan media doa harian.",
  },
  {
    src: "/fasilitas/koridor-kelas-zubair-5a.jpg",
    judul: "Koridor Kelas Atas — Zubair 5A",
    ket: "Akses kelas bertingkat yang bersih dengan pencahayaan alami maksimal.",
  },
  {
    src: "/fasilitas/kelas-zaid-bin-tsabit-5d.jpg",
    judul: "Ruang Kelas Zaid bin Tsabit 5D",
    ket: "Penamaan kelas bernuansa teladan sahabat Nabi, dilengkapi AC dan jendela lebar.",
  },
];

// Ringkasan Dewan Guru (24 Wali Kelas Reguler) & Karyawan dari Dokumen Struktur Organisasi TA 2026/2027
const WALI_KELAS_2627 = [
  { kelas: "1A", nama: "Galih Desta P, S.Pd" },
  { kelas: "1B", nama: "Atok Syaifudin, S.Pd" },
  { kelas: "1C", nama: "Ayu Nurwidayat, M.Pd" },
  { kelas: "1D", nama: "Amrina Rosyada, S.Pd" },
  { kelas: "2A", nama: "Ahmad Mudzakir, S.Pd" },
  { kelas: "2B", nama: "Anis Kusuma, S.Ag" },
  { kelas: "2C", nama: "Muh. Rizqon, S.Pd" },
  { kelas: "2D", nama: "Desi Atmajayanti, S.Pd" },
  { kelas: "3A", nama: "Arif Budi S, S.Pd" },
  { kelas: "3B", nama: "Avonara S, S.Pd" },
  { kelas: "3C", nama: "Abdullah Aly, M.PdI" },
  { kelas: "3D", nama: "Ridho Farid A, S.PdI" },
  { kelas: "4A", nama: "Inti Rofiqoh, S.Pd" },
  { kelas: "4B", nama: "Erik Ibrahim, M.Or" },
  { kelas: "4C", nama: "Avonara, S.Pd" },
  { kelas: "4D", nama: "Muh. Ismail, M.Pd" },
  { kelas: "5A", nama: "Indriyana NH, S.Pd" },
  { kelas: "5B", nama: "Ahmad Khanif, S.PdI" },
  { kelas: "5C", nama: "Fadhilah Hartati, S.Pd" },
  { kelas: "5D", nama: "Kusuma Hastuti, S.Pd" },
  { kelas: "6A", nama: "Deddy Setyawan AN, M.Pd" },
  { kelas: "6B", nama: "Farida H, M.Pd" },
  { kelas: "6C", nama: "Nurul Kustinah, S.Pd" },
  { kelas: "6D", nama: "Umi Farihah, S.PdI" },
];

const KARYAWAN_2627 = [
  {
    unit: "BUMA",
    anggota: ["Adzan Nurrohman", "Sri Wahyuni", "Purwanti"],
  },
  {
    unit: "Keamanan",
    anggota: ["Tri Tunggal", "Sunarto", "Sri Lestari"],
  },
  {
    unit: "Kebersihan",
    anggota: ["Daliman", "Wargito", "Purwoko", "Minarno", "Bambang Triatmojo"],
  },
];

function getInitials(fullName = "") {
  const clean = fullName.split(",")[0].trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function ProfilPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    loading: true,
    error: "",
    profil: null,
    pengurus: [],
  });

  usePageMeta(
    "Profil Sekolah",
    "Tentang, sejarah, visi, misi, fasilitas gedung, struktur organisasi 2026/2027, dan jajaran pimpinan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
  );

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch("/api/profil/"), apiFetch("/api/pengurus/")])
      .then(([profilRes, pengurusRes]) => {
        if (!active) return;
        setState({
          loading: false,
          error: "",
          profil: profilRes,
          pengurus: Array.isArray(pengurusRes) ? pengurusRes : [],
        });
      })
      .catch((err) => {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.message,
        }));
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRetry() {
    setState((prev) => ({ ...prev, loading: true, error: "" }));
    setReloadKey((k) => k + 1);
  }

  const { loading, error, profil, pengurus } = state;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Profil Sekolah</h1>
          <p>
            Mengenal lebih dekat identitas, sejarah, visi, misi, fasilitas
            gedung, serta jajaran pimpinan{" "}
            {profil?.nama || "SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura"}.
          </p>
        </div>
      </section>

      <div className="container section">
        {loading ? (
          <LoadingState text="Memuat profil sekolah..." />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : (
          <div style={{ display: "grid", gap: "2rem" }}>
            <section className="identity-strip">
              <div className="identity-item">
                <Building2 size={20} />
                <div>
                  <span className="identity-label">NPSN</span>
                  <strong>20310536</strong>
                </div>
              </div>
              <div className="identity-item">
                <Award size={20} />
                <div>
                  <span className="identity-label">Akreditasi</span>
                  <strong>A (Swasta)</strong>
                </div>
              </div>
              <div className="identity-item">
                <CalendarCheck size={20} />
                <div>
                  <span className="identity-label">Izin Operasional</span>
                  <strong>1 Oktober 2003 (No. 420/3346)</strong>
                </div>
              </div>
              <div className="identity-item">
                <Users size={20} />
                <div>
                  <span className="identity-label">Naungan</span>
                  <strong>{profil?.organisasi_induk || "PCM Kartasura"}</strong>
                </div>
              </div>
            </section>

            <section className="panel">
              <h2>Tentang Sekolah</h2>
              <p className="prose">{profil?.tentang}</p>
              <div className="school-stats-detail">
                <div className="school-stat-pill">
                  <span className="identity-label">
                    Peserta Didik (TA 2026/2027)
                  </span>
                  <strong>751 Siswa</strong>
                  <small>Reguler 683 · ICP 68</small>
                </div>
                <div className="school-stat-pill">
                  <span className="identity-label">
                    Pembagian Kelas (28 Rombel)
                  </span>
                  <strong>24 Reguler + 4 ICP</strong>
                  <small>
                    Reguler 4×6 kelas · ICP: Kls 1 (1), Kls 2 (2), Kls 3 (1)
                  </small>
                </div>
                <div className="school-stat-pill">
                  <span className="identity-label">Pendidik &amp; Tendik</span>
                  <strong>92 Personel</strong>
                  <small>76 Guru · 16 Tenaga Kependidikan</small>
                </div>
              </div>
            </section>

            <section className="panel">
              <h2>Sejarah Singkat</h2>
              <p className="prose">{profil?.sejarah}</p>
            </section>

            <div className="card-grid-2">
              <section className="panel">
                <h2>Visi &amp; Tujuan</h2>
                <p className="prose">{profil?.visi}</p>
                <hr
                  style={{
                    border: 0,
                    borderTop: "1px solid var(--border)",
                    margin: "1.15rem 0",
                  }}
                />
                <h3 style={{ fontSize: "1.02rem", marginBottom: "0.35rem" }}>
                  Tujuan Sekolah
                </h3>
                <p style={{ margin: 0, color: "var(--text-muted)" }}>
                  Menyiapkan generasi masa depan yang jujur, berakhlak mulia,
                  dan profesional.
                </p>
              </section>

              <section className="panel">
                <h2>Misi</h2>
                {profil?.misi_list?.length > 0 ? (
                  <ol className="misi-list">
                    {profil.misi_list.map((baris, idx) => (
                      <li key={idx}>{baris}</li>
                    ))}
                  </ol>
                ) : (
                  <p className="prose">{profil?.misi}</p>
                )}
              </section>
            </div>

            <div className="card-grid-2">
              <section className="panel">
                <h2>Target Pembelajaran</h2>
                <ul className="check-list">
                  {TARGET_PEMBELAJARAN.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={17} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="panel">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.85rem",
                  }}
                >
                  <Clock size={20} style={{ color: "var(--primary)" }} />
                  <h2 style={{ marginBottom: 0 }}>
                    Waktu Pembelajaran (Full Day School)
                  </h2>
                </div>
                <div className="schedule-grid">
                  <div className="schedule-card">
                    <h3>Kelas 1, 2, dan 3</h3>
                    <ul>
                      <li>
                        <strong>Senin–Kamis:</strong> 07.00–14.00 WIB
                      </li>
                      <li>
                        <strong>Jumat–Sabtu:</strong> 07.00–11.00 WIB
                      </li>
                    </ul>
                  </div>
                  <div className="schedule-card">
                    <h3>Kelas 4, 5, dan 6</h3>
                    <ul>
                      <li>
                        <strong>Senin–Kamis:</strong> 07.00–Bakda Ashar (15.30
                        WIB)
                      </li>
                      <li>
                        <strong>Jumat:</strong> 07.00–Bakda Shalat Jumat
                      </li>
                      <li>
                        <strong>Sabtu:</strong> 07.00–Bakda Shalat Dhuhur
                      </li>
                    </ul>
                  </div>
                </div>
                <p
                  style={{
                    margin: "0.9rem 0 0",
                    fontSize: "0.86rem",
                    color: "var(--text-muted)",
                  }}
                >
                  Pelayanan Pendaftaran Siswa Baru (PSB): Pukul 08.00–11.00 WIB.
                </p>
              </section>
            </div>

            <section className="panel">
              <div className="section-head" style={{ marginBottom: "1.25rem" }}>
                <div>
                  <h2>Gedung &amp; Fasilitas Sekolah</h2>
                  <p>
                    11 fasilitas utama sesuai brosur resmi beserta dokumentasi
                    langsung gedung, ruang kelas Reguler &amp; ICP, dan
                    laboratorium sekolah.
                  </p>
                </div>
              </div>

              <ul className="facility-list">
                {FASILITAS_SEKOLAH.map((fas) => (
                  <li key={fas}>
                    <CheckCircle2 size={16} />
                    <span>{fas}</span>
                  </li>
                ))}
              </ul>

              <div className="facility-gallery">
                {GALERI_GEDUNG.map((foto) => (
                  <figure key={foto.src} className="facility-card">
                    <div className="card-img-wrap">
                      <img src={foto.src} alt={foto.judul} loading="lazy" />
                    </div>
                    <figcaption>
                      <strong>{foto.judul}</strong>
                      <span>{foto.ket}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>

            <section>
              <div className="section-head">
                <div>
                  <h2>Pimpinan &amp; Pengurus Struktural</h2>
                  <p>
                    Susunan pimpinan, wakil kepala sekolah, koordinator bidang,
                    dan staf tata usaha Tahun Ajaran 2026/2027 (berdasarkan
                    dokumen Struktur Organisasi resmi).
                  </p>
                </div>
              </div>

              {pengurus.length === 0 ? (
                <div className="panel">Data pengurus belum tersedia.</div>
              ) : (
                <div className="pengurus-grid">
                  {pengurus.map((orang) => (
                    <article key={orang.id} className="pengurus-card">
                      <div className="pengurus-avatar-wrap">
                        {orang.foto ? (
                          <img
                            src={orang.foto}
                            alt={orang.nama}
                            className="pengurus-photo"
                          />
                        ) : (
                          <div
                            className="pengurus-initials"
                            aria-hidden="true"
                          >
                            {getInitials(orang.nama)}
                          </div>
                        )}
                      </div>
                      <div className="pengurus-info">
                        <h3>{orang.nama}</h3>
                        <p className="pengurus-role">{orang.jabatan}</p>
                        {orang.periode && (
                          <span className="badge badge-draf">
                            Periode {orang.periode}
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="panel">
              <div className="section-head" style={{ marginBottom: "1rem" }}>
                <div>
                  <h2>Dewan Guru (24 Wali Kelas Reguler 1A–6D) &amp; Karyawan</h2>
                  <p>
                    Daftar 24 wali kelas reguler (dari total 28 rombongan
                    belajar bersama 4 kelas ICP: Kelas 1 = 1, Kelas 2 = 2, Kelas
                    3 = 1) serta karyawan penunjang (BUMA, Keamanan, Kebersihan)
                    sesuai bagan Struktur Organisasi Tahun Ajaran 2026/2027.
                  </p>
                </div>
              </div>

              <div className="rombel-grid">
                {WALI_KELAS_2627.map((item) => (
                  <div key={item.kelas} className="rombel-item">
                    <span className="badge badge-terbit">
                      Kelas {item.kelas}
                    </span>
                    <span>{item.nama}</span>
                  </div>
                ))}
              </div>

              <div className="karyawan-grid">
                {KARYAWAN_2627.map((grup) => (
                  <div key={grup.unit} className="karyawan-box">
                    <h3>{grup.unit}</h3>
                    <ol>
                      {grup.anggota.map((nama) => (
                        <li key={nama}>{nama}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel organization-document">
              <div className="section-head">
                <div>
                  <h2>Dokumen Bagan Struktur Organisasi 2026/2027</h2>
                  <p>
                    Bagan resmi struktur organisasi SDIT Muhammadiyah
                    Al-Kautsar Tahun Ajaran 2026/2027 di bawah PCM Kartasura dan
                    BPH.
                  </p>
                </div>
                <a
                  className="btn btn-primary"
                  href="/struktur-organisasi-2026-2027.pdf"
                  download="Struktur-Organisasi-SDIT-Al-Kautsar-2026-2027.pdf"
                >
                  <Download size={18} />
                  Unduh PDF
                </a>
              </div>

              <div className="organization-document-preview">
                <iframe
                  src="/struktur-organisasi-2026-2027.pdf#view=FitH"
                  title="Struktur Organisasi SDIT Muhammadiyah Al-Kautsar 2026/2027"
                />
              </div>
              <p className="document-fallback">
                <FileText size={16} />
                Pratinjau tidak tampil?{" "}
                <a
                  href="/struktur-organisasi-2026-2027.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  buka dokumen di tab baru
                </a>
                .
              </p>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
