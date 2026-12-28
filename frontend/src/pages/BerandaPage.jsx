import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";
import RichProse from "../components/RichProse";

function splitStatLabel(label = "") {
  const [main, ...rest] = label.split("·");
  return {
    main: main.trim(),
    sub: rest.join("·").trim(),
  };
}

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
    "Profil, program unggulan, berita terbaru, dan agenda SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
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
        <div className="container">
          <div className="hero-grid">
            <div>
              <span className="hero-kicker">
                {profil?.jenis || "AUM Pendidikan"} ·{" "}
                {profil?.organisasi_induk || "PCM Kartasura"}
              </span>
              <h1>{profil?.nama}</h1>
              <p className="hero-tagline">
                {profil?.tagline || profil?.tentang}
              </p>
              <div className="hero-actions">
                <Link to="/profil" className="btn btn-primary">
                  Profil Sekolah <ArrowRight size={15} />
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
                  <span>Foto sekolah belum tersedia</span>
                </div>
              )}
            </div>
          </div>

          {angkaPenting.length > 0 && (
            <div className="stats-strip">
              {angkaPenting.map((item, idx) => {
                const { main, sub } = splitStatLabel(item.label);
                return (
                  <div key={idx} className="stat-item">
                    <div className="stat-value">{item.nilai}</div>
                    <div className="stat-label">{main}</div>
                    {sub && <div className="stat-sub">{sub}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Program &amp; Layanan</h2>
              <p>Program pendidikan dan pembinaan utama di sekolah.</p>
            </div>
            <Link to="/layanan" className="section-more">
              Lihat semua <ArrowRight size={14} />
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
                      <img src={item.gambar} alt={item.nama} loading="lazy" />
                    ) : (
                      <div className="card-img-fallback">Program Sekolah</div>
                    )}
                  </div>
                  <div className="card-body">
                    <h3 className="card-title">
                      <Link to={`/layanan/${item.slug}`}>{item.nama}</Link>
                    </h3>
                    <p className="card-text line-clamp-2">{item.ringkasan}</p>
                    <Link
                      to={`/layanan/${item.slug}`}
                      className="card-more"
                    >
                      Selengkapnya <ArrowRight size={14} />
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
              <p>Kabar kegiatan dan prestasi terbaru siswa.</p>
            </div>
            <Link to="/berita" className="section-more">
              Semua berita <ArrowRight size={14} />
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
                      <img
                        src={item.gambar_sampul}
                        alt={item.judul}
                        loading="lazy"
                      />
                    ) : (
                      <div className="card-img-fallback">Berita Sekolah</div>
                    )}
                  </div>
                  <div className="card-body">
                    <div className="card-meta">
                      <Calendar size={13} />
                      <span>{formatTanggal(item.tanggal_terbit)}</span>
                    </div>
                    <h3 className="card-title">
                      <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                    </h3>
                    <p className="card-text line-clamp-2">{item.ringkasan}</p>
                    <Link to={`/berita/${item.slug}`} className="card-more">
                      Baca berita <ArrowRight size={14} />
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
              <p>Jadwal kegiatan sekolah terdekat.</p>
            </div>
            <Link to="/agenda" className="section-more">
              Semua agenda <ArrowRight size={14} />
            </Link>
          </div>

          {agenda.length === 0 ? (
            <div className="panel">Belum ada agenda mendatang.</div>
          ) : (
            <div className="card-grid">
              {agenda.map((item) => (
                <article key={item.id} className="agenda-card">
                  <div className="card-meta" style={{ marginBottom: 0 }}>
                    <Calendar size={13} />
                    <span>{formatTanggal(item.waktu_mulai, true)} WIB</span>
                  </div>
                  <h3>{item.nama_kegiatan}</h3>
                  <div className="card-meta" style={{ marginBottom: "0.2rem" }}>
                    <MapPin size={13} />
                    <span>{item.tempat}</span>
                  </div>
                  {item.keterangan && (
                    <RichProse
                      text={item.keterangan}
                      className="card-text"
                      clamp
                    />
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
