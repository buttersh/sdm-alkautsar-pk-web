import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";
import RichProse from "../components/RichProse";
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
  const isFetching = state.key !== currentKey;
  const initialLoading = isFetching && !state.berita;
  const isTransitioning = isFetching && Boolean(state.berita);
  const berita = state.berita;
  const lainnya = state.lainnya;
  const notFound = !isFetching && state.notFound;
  const error = !isFetching ? state.error : "";

  usePageMeta(
    notFound
      ? "404: Berita Tidak Ditemukan"
      : berita?.judul || "Detail Berita",
    berita?.ringkasan ||
      "Informasi kegiatan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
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
              .slice(0, 4)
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
          setState((prev) => ({
            ...prev,
            key: currentKey,
            error: err.message,
            notFound: false,
          }));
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
        description="Berita yang dicari belum diterbitkan atau alamatnya tidak tersedia."
        backTo="/berita"
        backLabel="Lihat Semua Berita"
      />
    );
  }

  return (
    <div className="container section">
      <div style={{ marginBottom: "1.25rem" }}>
        <Link to="/berita" className="btn btn-outline btn-sm">
          <ArrowLeft size={14} /> Kembali ke Berita
        </Link>
      </div>

      {initialLoading ? (
        <LoadingState text="Memuat isi berita..." />
      ) : error && !berita ? (
        <ErrorState
          message={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : (
        <div
          className={`detail-layout ${
            isTransitioning ? "is-transitioning" : "detail-fade-in"
          }`}
          key={berita?.slug || slug}
        >
          <article className="panel detail-article">
            <div className="card-meta" style={{ marginBottom: "0.65rem" }}>
              <Calendar size={14} />
              <span>{formatTanggal(berita.tanggal_terbit, true)} WIB</span>
            </div>

            <h1>{berita.judul}</h1>
            <p className="detail-lead">{berita.ringkasan}</p>

            {berita.gambar_sampul && (
              <div className="detail-cover">
                <img src={berita.gambar_sampul} alt={berita.judul} />
              </div>
            )}

            <div style={{ marginTop: "1.25rem" }}>
              <RichProse text={berita.isi} structured showSourceButton />
            </div>
          </article>

          {lainnya.length > 0 && (
            <aside className="detail-sidebar" aria-label="Berita lainnya">
              <div className="panel sidebar-panel">
                <div className="sidebar-head">
                  <h2>Berita Lainnya</h2>
                  <Link to="/berita" className="section-more">
                    Semua <ArrowRight size={13} />
                  </Link>
                </div>

                <div className="sidebar-list">
                  {lainnya.map((item) => (
                    <Link
                      key={item.id}
                      to={`/berita/${item.slug}`}
                      className="sidebar-item"
                    >
                      {item.gambar_sampul && (
                        <img
                          src={item.gambar_sampul}
                          alt={item.judul}
                          className="sidebar-thumb"
                          loading="lazy"
                        />
                      )}
                      <div className="sidebar-item-body">
                        <span className="sidebar-date">
                          {formatTanggal(item.tanggal_terbit)}
                        </span>
                        <strong>{item.judul}</strong>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
