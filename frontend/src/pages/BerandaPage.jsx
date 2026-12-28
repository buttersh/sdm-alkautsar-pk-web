import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

export default function BerandaPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    loading: true,
    error: "",
    data: {
      profil: null,
      layanan: [],
      berita: [],
      agenda: [],
    },
  });

  usePageMeta(
    "Beranda",
    "Informasi profil, program unggulan, berita terbaru, dan agenda kegiatan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/profil/"),
      apiFetch("/api/layanan/"),
      apiFetch("/api/berita/"),
      apiFetch("/api/agenda/?waktu=akan-datang"),
    ])
      .then(([profil, layanan, beritaRes, agenda]) => {
        if (!active) return;
        setState({
          loading: false,
          error: "",
          data: {
            profil,
            layanan: Array.isArray(layanan) ? layanan.slice(0, 3) : [],
            berita: Array.isArray(beritaRes?.results)
              ? beritaRes.results.slice(0, 3)
              : [],
            agenda: Array.isArray(agenda) ? agenda.slice(0, 3) : [],
          },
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

  if (state.loading) {
    return (
      <div className="container section">
        <LoadingState text="Memuat halaman beranda..." />
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="container section">
        <ErrorState message={state.error} onRetry={handleRetry} />
      </div>
    );
  }

  const { profil, layanan, berita, agenda } = state.data;
  const angkaPenting = profil?.angka_penting || [];

  return (
    <>
      <section className="home-hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">
              {profil?.jenis || "AUM pendidikan"} ·{" "}
              {profil?.organisasi_induk || "PCM Kartasura"}
            </span>
            <h1>{profil?.nama}</h1>
            <p className="hero-tagline">
              {profil?.tagline || profil?.tentang}
            </p>
            <div className="hero-actions">
              <Link to="/profil" className="btn btn-primary">
                Kenali Sekolah <ArrowRight size={16} />
              </Link>
              <Link to="/kontak" className="btn btn-outline">
                Hubungi Kami
              </Link>
            </div>
          </div>

          <div className="hero-media">
            {profil?.gambar_utama ? (
              <img src={profil.gambar_utama} alt={profil.nama} />
            ) : (
              <div className="hero-placeholder">
                <img
                  src="/logo-sekolah.png"
                  alt="Logo SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura"
                  width="82"
                  height="82"
                />
                <span>Gambar utama sekolah belum tersedia</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {angkaPenting.length > 0 && (
        <div className="container">
          <div className="stats-grid">
            {angkaPenting.map((item, idx) => (
              <div key={idx} className="stat-card">
                <div className="stat-value">{item.nilai}</div>
                <div className="stat-label">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Program &amp; Layanan Unggulan</h2>
              <p>Layanan pendidikan, pembinaan keislaman, dan pengembangan bakat siswa.</p>
            </div>
            <Link to="/layanan" className="btn btn-outline btn-sm">
              Semua Layanan <ArrowRight size={14} />
            </Link>
          </div>

          {layanan.length === 0 ? (
            <div className="panel">Data layanan belum tersedia.</div>
          ) : (
            <div className="card-grid">
              {layanan.map((item) => (
                <article key={item.id} className="card">
                  <div className="card-img-wrap">
                    {item.gambar ? (
                      <img src={item.gambar} alt={item.nama} />
                    ) : (
                      <div className="card-img-fallback">Program Unggulan</div>
                    )}
                  </div>
                  <div className="card-body">
                    <h3 className="card-title">
                      <Link to={`/layanan/${item.slug}`}>{item.nama}</Link>
                    </h3>
                    <p className="card-text">{item.ringkasan}</p>
                    <Link
                      to={`/layanan/${item.slug}`}
                      className="btn btn-outline btn-sm"
                    >
                      Detail Layanan
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Berita Terbaru</h2>
              <p>Kabar kegiatan, prestasi, dan informasi resmi sekolah.</p>
            </div>
            <Link to="/berita" className="btn btn-outline btn-sm">
              Semua Berita <ArrowRight size={14} />
            </Link>
          </div>

          {berita.length === 0 ? (
            <div className="panel">Belum ada berita yang diterbitkan.</div>
          ) : (
            <div className="card-grid">
              {berita.map((item) => (
                <article key={item.id} className="card">
                  <div className="card-img-wrap">
                    {item.gambar_sampul ? (
                      <img src={item.gambar_sampul} alt={item.judul} />
                    ) : (
                      <div className="card-img-fallback">Berita Sekolah</div>
                    )}
                  </div>
                  <div className="card-body">
                    <div className="card-meta">
                      <Calendar size={14} />
                      <span>{formatTanggal(item.tanggal_terbit)}</span>
                    </div>
                    <h3 className="card-title">
                      <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                    </h3>
                    <p className="card-text">{item.ringkasan}</p>
                    <Link
                      to={`/berita/${item.slug}`}
                      className="btn btn-outline btn-sm"
                    >
                      Baca Selengkapnya
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Agenda Akan Datang</h2>
              <p>Jadwal kegiatan sekolah dalam waktu dekat.</p>
            </div>
            <Link to="/agenda" className="btn btn-outline btn-sm">
              Lihat Semua Agenda <ArrowRight size={14} />
            </Link>
          </div>

          {agenda.length === 0 ? (
            <div className="panel">
              Belum ada agenda mendatang yang dijadwalkan.
            </div>
          ) : (
            <div className="card-grid">
              {agenda.map((item) => (
                <article key={item.id} className="card">
                  <div className="card-body">
                    <div className="card-meta">
                      <Calendar size={14} />
                      <span>{formatTanggal(item.waktu_mulai, true)} WIB</span>
                    </div>
                    <h3 className="card-title">{item.nama_kegiatan}</h3>
                    <p className="card-meta">
                      <MapPin size={14} />
                      <span>{item.tempat}</span>
                    </p>
                    {item.keterangan && (
                      <p className="card-text">{item.keterangan}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
