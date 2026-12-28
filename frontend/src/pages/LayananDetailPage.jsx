import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";
import RichProse from "../components/RichProse";
import NotFoundPage from "./NotFoundPage";

export default function LayananDetailPage() {
  const { slug } = useParams();
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    key: "",
    item: null,
    error: "",
    notFound: false,
  });

  const currentKey = `${slug}:${reloadKey}`;
  const isFetching = state.key !== currentKey;
  const loading = isFetching && !state.item;
  const isTransitioning = isFetching && Boolean(state.item);
  const item = state.item;
  const notFound = !isFetching && state.notFound;
  const error = !isFetching ? state.error : "";

  usePageMeta(
    notFound
      ? "404: Layanan Tidak Ditemukan"
      : item?.nama || "Detail Layanan",
    item?.ringkasan ||
      "Informasi program dan layanan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
  );

  useEffect(() => {
    let active = true;
    apiFetch(`/api/layanan/${slug}/`)
      .then((res) => {
        if (!active) return;
        setState({ key: currentKey, item: res, error: "", notFound: false });
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setState({ key: currentKey, item: null, error: "", notFound: true });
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
        title="Layanan Tidak Ditemukan"
        description="Program atau layanan dengan alamat tersebut tidak tersedia."
        backTo="/layanan"
        backLabel="Lihat Semua Layanan"
      />
    );
  }

  return (
    <div className="container section">
      <div className="detail-shell">
        <div style={{ marginBottom: "1.2rem" }}>
          <Link to="/layanan" className="btn btn-outline btn-sm">
            <ArrowLeft size={14} /> Kembali ke Layanan
          </Link>
        </div>

        {loading ? (
          <LoadingState text="Memuat detail layanan..." />
        ) : error && !item ? (
          <ErrorState
            message={error}
            onRetry={() => setReloadKey((k) => k + 1)}
          />
        ) : (
          <article
            className={`panel detail-article ${
              isTransitioning ? "is-transitioning" : "detail-fade-in"
            }`}
          >
            <h1>{item.nama}</h1>
            <p className="detail-lead">{item.ringkasan}</p>

            {item.gambar && (
              <div className="detail-cover">
                <img src={item.gambar} alt={item.nama} />
              </div>
            )}

            <div style={{ marginTop: "1.25rem" }}>
              <RichProse text={item.deskripsi} structured />
            </div>

            <hr
              style={{
                border: 0,
                borderTop: "1px solid var(--border)",
                margin: "1.75rem 0 1.15rem",
              }}
            />
            <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
              <Link to="/kontak" className="btn btn-primary btn-sm">
                Tanyakan Program Ini
              </Link>
              <Link to="/layanan" className="btn btn-outline btn-sm">
                Layanan Lainnya
              </Link>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
