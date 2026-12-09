import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

export default function BerandaPage() {
  const [data, setData] = useState({
    profil: null,
    layanan: [],
    berita: [],
    agenda: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  usePageMeta(
    "Beranda",
    "Informasi profil, program khusus, berita terbaru, dan agenda kegiatan SD Muhammadiyah Al Kautsar PK Kartasura."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [profil, layanan, beritaRes, agenda] = await Promise.all([
        apiFetch("/api/profil/"),
        apiFetch("/api/layanan/"),
        apiFetch("/api/berita/"),
        apiFetch("/api/agenda/?waktu=akan-datang"),
      ]);
      setData({
        profil,
        layanan: Array.isArray(layanan) ? layanan.slice(0, 3) : [],
        berita: Array.isArray(beritaRes?.results)
          ? beritaRes.results.slice(0, 3)
          : [],
        agenda: Array.isArray(agenda) ? agenda.slice(0, 3) : [],
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="container section">
        <LoadingState text="Memuat halaman beranda..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container section">
        <ErrorState message={error} onRetry={loadData} />
      </div>
    );
  }

  const { profil, layanan, berita, agenda } = data;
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
                  src="/logo-muhammadiyah.svg"
                  alt="Logo Muhammadiyah"
                  width="76"
                  height="76"
                />
                <span>Foto utama sekolah belum diunggah</span>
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
              <p>Layanan pendidikan dan pembinaan bagi peserta didik.</p>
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
                      <div className="card-img-fallback">Program Khusus</div>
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
              <p>Kabar kegiatan dan informasi resmi sekolah.</p>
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