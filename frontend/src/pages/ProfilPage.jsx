import { useEffect, useState } from "react";
import {
  Award,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FileText,
  Users,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";
import RichProse from "../components/RichProse";

const TARGET_PEMBELAJARAN = [
  "Dasar akidah sesuai Al-Qur'an dan Sunnah (Al-Hadits).",
  "Terbiasa shalat, berdzikir, dan berdoa dengan baik dan benar.",
  "Terampil membaca, menulis, dan berhitung.",
  "Peduli dan berperilaku mulia terhadap sesama.",
  "Berprestasi berdasarkan IMTAK dan IPTEK.",
  "Pribadi yang cerdas, kuat, dan sehat.",
];

const FASILITAS_SEKOLAH = [
  "Gedung milik sendiri",
  "Kampus representatif & kondusif",
  "Masjid luas",
  "Ruang kelas Full AC, TV LED & CCTV",
  "Sound terpadu tiap kelas",
  "Guru utama & pendamping",
  "Dekat sarana olahraga",
  "Perpustakaan",
  "Alkamart, Kantin Sehat & UKS",
  "Alka Pay & Alka Trans",
  "Lab Bahasa & Komputer",
];

const GALERI_GEDUNG = [
  {
    src: "/fasilitas/gedung-utama.jpg",
    judul: "Gedung Kelas Atas (Gedung Abu-Abu)",
    ket: "Gedung bertingkat berwarna abu-abu untuk ruang belajar kelas atas di Jl. Cendana II Gumpang, Kartasura.",
  },
  {
    src: "/fasilitas/papan-nama-sekolah.jpg",
    judul: "Gedung Kelas Awal (Gedung Biru)",
    ket: "Gedung terpisah bernuansa biru untuk ruang belajar kelas 1 dan sebagian kelas awal lainnya.",
  },
  {
    src: "/fasilitas/kelas-icp-utama.jpg",
    judul: "Ruang Kelas ICP",
    ket: "Ber-AC, meja modern, dan loker siswa.",
  },
  {
    src: "/fasilitas/kelas-reguler-depan.jpg",
    judul: "Ruang Kelas Reguler",
    ket: "Dilengkapi AC, TV LED, dan sound terpadu.",
  },
  {
    src: "/fasilitas/lab-bahasa-komputer-1.jpg",
    judul: "Lab Bahasa & Komputer",
    ket: "Deretan komputer dengan headphone audio untuk praktik bahasa dan TIK.",
  },
  {
    src: "/fasilitas/lab-bahasa-komputer-2.jpg",
    judul: "Lab Bahasa & Komputer (Tampak Depan)",
    ket: "Sisi depan ruangan yang sama, dilengkapi layar interaktif, proyektor, dan meja instruktur.",
  },
  {
    src: "/fasilitas/kelas-icp-english-zone.jpg",
    judul: "Kelas ICP (English Zone)",
    ket: "Area pembiasaan bahasa Inggris di ruang kelas ICP.",
  },
  {
    src: "/fasilitas/kelas-reguler-ruang.jpg",
    judul: "Area Belajar Kelas Reguler",
    ket: "Ruang terang dengan kursi meja ergonomis.",
  },
  {
    src: "/fasilitas/koridor-gedung-icp.jpg",
    judul: "Koridor Gedung ICP",
    ket: "Akses kelas 1 dan 2 ICP (Ibnu Sina).",
  },
  {
    src: "/fasilitas/kelas-2-icp-ibnu-khaldun.jpg",
    judul: "Kelas 2 ICP B (Ibnu Khaldun)",
    ket: "Dilengkapi CCTV, speaker, dan media doa harian.",
  },
  {
    src: "/fasilitas/koridor-kelas-zubair-5a.jpg",
    judul: "Koridor Kelas Zubair 5A",
    ket: "Selasar lantai atas dengan pencahayaan alami.",
  },
  {
    src: "/fasilitas/kelas-zaid-bin-tsabit-5d.jpg",
    judul: "Kelas Zaid bin Tsabit 5D",
    ket: "Penamaan kelas bernuansa sahabat Nabi.",
  },
];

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
  { unit: "BUMA", anggota: ["Adzan Nurrohman", "Sri Wahyuni", "Purwanti"] },
  { unit: "Keamanan", anggota: ["Tri Tunggal", "Sunarto", "Sri Lestari"] },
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
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [showAllPengurus, setShowAllPengurus] = useState(false);
  const [orgTab, setOrgTab] = useState("pengurus");
  const [state, setState] = useState({
    loading: true,
    error: "",
    profil: null,
    pengurus: [],
  });

  usePageMeta(
    "Profil Sekolah",
    "Identitas, sejarah, visi, misi, fasilitas, dan kepengurusan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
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
  const visiblePhotos = showAllPhotos
    ? GALERI_GEDUNG
    : GALERI_GEDUNG.slice(0, 6);
  const visiblePengurus = showAllPengurus ? pengurus : pengurus.slice(0, 9);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Profil Sekolah</h1>
          <p>
            Identitas, sejarah berdiri, visi misi, fasilitas, dan kepengurusan{" "}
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
          <div style={{ display: "grid", gap: "1.75rem" }}>
            <section className="identity-strip">
              <div className="identity-item">
                <Building2 size={18} />
                <div>
                  <span className="identity-label">NPSN</span>
                  <strong>20310536</strong>
                </div>
              </div>
              <div className="identity-item">
                <Award size={18} />
                <div>
                  <span className="identity-label">Akreditasi</span>
                  <strong>A (Swasta)</strong>
                </div>
              </div>
              <div className="identity-item">
                <CalendarCheck size={18} />
                <div>
                  <span className="identity-label">Berdiri</span>
                  <strong>1 Oktober 2003</strong>
                </div>
              </div>
              <div className="identity-item">
                <Users size={18} />
                <div>
                  <span className="identity-label">Naungan</span>
                  <strong>{profil?.organisasi_induk || "PCM Kartasura"}</strong>
                </div>
              </div>
            </section>

            <div className="card-grid-2">
              <section className="panel">
                <h2>Tentang Sekolah</h2>
                <RichProse text={profil?.tentang} />
              </section>

              <section className="panel">
                <h2>Sejarah Singkat</h2>
                <RichProse text={profil?.sejarah} />
              </section>
            </div>

            <div className="card-grid-2">
              <section className="panel">
                <h2>Visi &amp; Tujuan</h2>
                <p className="prose">{profil?.visi}</p>
                <p
                  style={{
                    margin: "0.9rem 0 0",
                    color: "var(--text-muted)",
                    fontSize: "0.92rem",
                  }}
                >
                  <strong>Tujuan:</strong> Menyiapkan generasi masa depan yang
                  jujur, berakhlak mulia, dan profesional.
                </p>
                <p className="source-wm">
                  Sumber: Brosur Resmi SDIT Muhammadiyah Al-Kautsar.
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
                      <CheckCircle2 size={16} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="source-wm">
                  Sumber: Brosur Resmi SDIT Muhammadiyah Al-Kautsar.
                </p>
              </section>

              <section className="panel">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    marginBottom: "0.75rem",
                  }}
                >
                  <Clock size={18} style={{ color: "var(--primary)" }} />
                  <h2 style={{ marginBottom: 0 }}>Waktu Pembelajaran</h2>
                </div>
                <div className="schedule-grid">
                  <div className="schedule-card">
                    <h3>Kelas 1–3</h3>
                    <ul>
                      <li>Senin–Kamis: 07.00–14.00 WIB</li>
                      <li>Jumat–Sabtu: 07.00–11.00 WIB</li>
                    </ul>
                  </div>
                  <div className="schedule-card">
                    <h3>Kelas 4–6</h3>
                    <ul>
                      <li>Senin–Kamis: 07.00–Bakda Ashar</li>
                      <li>Jumat: 07.00–Bakda Jumat</li>
                      <li>Sabtu: 07.00–Bakda Dhuhur</li>
                    </ul>
                  </div>
                </div>
                <p
                  style={{
                    margin: "0.75rem 0 0",
                    fontSize: "0.85rem",
                    color: "var(--text-muted)",
                  }}
                >
                  Rombel TA 2026/2027: 24 kelas Reguler (4×6) &amp; 4 kelas ICP
                  (Kls 1: 1, Kls 2: 2, Kls 3: 1).
                </p>
                <p className="source-wm">
                  Sumber: Brosur Resmi &amp; Data Sekolah TA 2026/2027.
                </p>
              </section>
            </div>

            <section className="panel">
              <div className="section-head" style={{ marginBottom: "1rem" }}>
                <div>
                  <h2>Gedung &amp; Fasilitas</h2>
                  <p>Sarana belajar utama di lingkungan sekolah.</p>
                </div>
              </div>

              <ul className="facility-grid">
                {FASILITAS_SEKOLAH.map((fas) => (
                  <li key={fas} className="facility-grid-item">
                    <CheckCircle2 size={16} />
                    <span>{fas}</span>
                  </li>
                ))}
              </ul>

              <div className="facility-gallery">
                {visiblePhotos.map((foto) => (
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

              <div style={{ marginTop: "1.1rem", textAlign: "center" }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setShowAllPhotos((prev) => !prev)}
                >
                  {showAllPhotos ? (
                    <>
                      Tampilkan lebih ringkas <ChevronUp size={15} />
                    </>
                  ) : (
                    <>
                      Lihat semua foto ({GALERI_GEDUNG.length}){" "}
                      <ChevronDown size={15} />
                    </>
                  )}
                </button>
              </div>
              <p className="source-wm">
                Sumber: Dokumentasi lokasi sekolah (tanpa wajah siswa) &amp;
                Brosur Resmi.
              </p>
            </section>

            <section className="panel">
              <div className="section-head" style={{ marginBottom: "0.85rem" }}>
                <div>
                  <h2>Kepengurusan &amp; Struktur Organisasi</h2>
                  <p>Susunan Tahun Ajaran 2026/2027 di bawah PCM Kartasura.</p>
                </div>
                <a
                  className="btn btn-outline btn-sm"
                  href="/struktur-organisasi-2026-2027.pdf"
                  download="Struktur-Organisasi-SDIT-Al-Kautsar-2026-2027.pdf"
                >
                  <Download size={15} /> Unduh PDF
                </a>
              </div>

              <div className="tab-bar" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={orgTab === "pengurus"}
                  className={`tab-btn ${orgTab === "pengurus" ? "is-active" : ""}`}
                  onClick={() => setOrgTab("pengurus")}
                >
                  Pimpinan &amp; Pengurus ({pengurus.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={orgTab === "guru"}
                  className={`tab-btn ${orgTab === "guru" ? "is-active" : ""}`}
                  onClick={() => setOrgTab("guru")}
                >
                  Wali Kelas &amp; Karyawan
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={orgTab === "bagan"}
                  className={`tab-btn ${orgTab === "bagan" ? "is-active" : ""}`}
                  onClick={() => setOrgTab("bagan")}
                >
                  Bagan PDF
                </button>
              </div>

              {orgTab === "pengurus" && (
                <>
                  {pengurus.length === 0 ? (
                    <p style={{ color: "var(--text-muted)" }}>
                      Data pengurus belum tersedia.
                    </p>
                  ) : (
                    <>
                      <div className="pengurus-grid">
                        {visiblePengurus.map((orang) => (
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
                                <span className="pengurus-period">
                                  {orang.periode}
                                </span>
                              )}
                            </div>
                          </article>
                        ))}
                      </div>

                      {pengurus.length > 9 && (
                        <div style={{ marginTop: "1.1rem", textAlign: "center" }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setShowAllPengurus((prev) => !prev)}
                          >
                            {showAllPengurus ? (
                              <>
                                Tampilkan pimpinan inti <ChevronUp size={15} />
                              </>
                            ) : (
                              <>
                                Lihat seluruh koordinator &amp; staf TU (
                                {pengurus.length}) <ChevronDown size={15} />
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}

              {orgTab === "guru" && (
                <>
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
                </>
              )}

              {orgTab === "bagan" && (
                <>
                  <div className="organization-document-preview">
                    <iframe
                      src="/struktur-organisasi-2026-2027.pdf#view=FitH"
                      title="Struktur Organisasi SDIT Muhammadiyah Al-Kautsar 2026/2027"
                    />
                  </div>
                  <p className="document-fallback">
                    <FileText size={15} />
                    Pratinjau tidak tampil?{" "}
                    <a
                      href="/struktur-organisasi-2026-2027.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      buka di tab baru
                    </a>
                    .
                  </p>
                </>
              )}

              <p className="source-wm">
                Sumber: Dokumen Struktur Organisasi SDIT Muhammadiyah Al-Kautsar
                TA 2026/2027.
              </p>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
