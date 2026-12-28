import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";
import NotFoundPage from "./NotFoundPage";

export default function BeritaDetailPage() {
  const { slug } = useParams();
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    key: "",
    berita: null,
    lainnya: [],
    error: "",
    notFound: false,
  });

  const currentKey = `${slug}:${reloadKey}`;
  const loading = state.key !== currentKey;
  const berita = loading ? null : state.berita;
  const lainnya = loading ? [] : state.lainnya;
  const notFound = !loading && state.notFound;
  const error = !loading ? state.error : "";

  usePageMeta(
    notFound
      ? "404 — Berita Tidak Ditemukan"
      : berita?.judul || "Detail Berita",
    berita?.ringkasan ||
    "Baca informasi lengkap kegiatan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch(`/api/berita/${slug}/`),
      apiFetch("/api/berita/").catch(() => null),
    ])
      .then(([detailRes, listRes]) => {
        if (!active) return;
        const otherItems = Array.isArray(listRes?.results)
          ? listRes.results
            .filter((item) => item.slug !== detailRes.slug)
            .slice(0, 3)
          : [];
        setState({
          key: currentKey,
          berita: detailRes,
          lainnya: otherItems,
          error: "",
          notFound: false,
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setState({
            key: currentKey,
            berita: null,
            lainnya: [],
            error: "",
            notFound: true,
          });
        } else {
          setState({
            key: currentKey,
            berita: null,
            lainnya: [],
            error: err.message,
            notFound: false,
          });
        }
      });
    return () => {
      active = false;
    };
  }, [slug, currentKey]);

  if (notFound) {
    return (
      <NotFoundPage
        title="Berita Tidak Ditemukan"
        description="Berita yang kamu cari mungkin belum diterbitkan, sudah dihapus, atau alamatnya tidak tersedia."
        backTo="/berita"
        backLabel="Lihat Semua Berita"
      />
    );
  }

  return (
    <div className="container section">
      <div style={{ marginBottom: "1.25rem" }}>
        <Link to="/berita" className="btn btn-outline btn-sm">
          <ArrowLeft size={14} /> Kembali ke Daftar Berita
        </Link>
      </div>

      {loading ? (
        <LoadingState text="Memuat isi berita..." />
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : (
        <>
          <article className="panel" style={{ maxWidth: "860px" }}>
            <div className="card-meta" style={{ marginBottom: "0.75rem" }}>
              <Calendar size={15} />
              <span>
                Terbit {formatTanggal(berita.tanggal_terbit, true)} WIB
              </span>
            </div>

            <h1>{berita.judul}</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "1.05rem" }}>
              {berita.ringkasan}
            </p>

            {berita.gambar_sampul && (
              <div
                className="card-img-wrap"
                style={{ borderRadius: "14px", margin: "1.5rem 0" }}
              >
                <img src={berita.gambar_sampul} alt={berita.judul} />
              </div>
            )}

            <div className="prose" style={{ marginTop: "1.25rem" }}>
              {berita.isi}
            </div>
          </article>

          {lainnya.length > 0 && (
            <section className="related-section">
              <div className="section-head">
                <div>
                  <h2>Berita Lainnya</h2>
                  <p>Artikel dan kabar kegiatan sekolah lainnya.</p>
                </div>
                <Link to="/berita" className="btn btn-outline btn-sm">
                  Semua Berita
                </Link>
              </div>

              <div className="card-grid">
                {lainnya.map((item) => (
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
            </section>
          )}
        </>
      )}
    </div>
  );
}
