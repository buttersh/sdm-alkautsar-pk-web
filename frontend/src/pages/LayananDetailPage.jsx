import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";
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
  const loading = state.key !== currentKey;
  const item = loading ? null : state.item;
  const notFound = !loading && state.notFound;
  const error = !loading ? state.error : "";

  usePageMeta(
    notFound
      ? "404 — Layanan Tidak Ditemukan"
      : item?.nama || "Detail Layanan",
    item?.ringkasan ||
      "Informasi lengkap program dan layanan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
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
          setState({
            key: currentKey,
            item: null,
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
        title="Layanan Tidak Ditemukan"
        description="Program atau layanan dengan alamat tersebut tidak tersedia di website ini."
        backTo="/layanan"
        backLabel="Lihat Semua Layanan"
      />
    );
  }

  return (
    <div className="container section">
      <div style={{ marginBottom: "1.25rem" }}>
        <Link to="/layanan" className="btn btn-outline btn-sm">
          <ArrowLeft size={14} /> Kembali ke Daftar Layanan
        </Link>
      </div>

      {loading ? (
        <LoadingState text="Memuat detail layanan..." />
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : (
        <article className="panel" style={{ maxWidth: "860px" }}>
          <h1>{item.nama}</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "1.05rem" }}>
            {item.ringkasan}
          </p>

          {item.gambar && (
            <div
              className="card-img-wrap"
              style={{ borderRadius: "14px", margin: "1.5rem 0" }}
            >
              <img src={item.gambar} alt={item.nama} />
            </div>
          )}

          <div className="prose" style={{ marginTop: "1.25rem" }}>
            {item.deskripsi}
          </div>

          <hr
            style={{
              border: 0,
              borderTop: "1px solid var(--border)",
              margin: "2rem 0 1.25rem",
            }}
          />
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link to="/kontak" className="btn btn-primary">
              Tanyakan Program Ini
            </Link>
            <Link to="/layanan" className="btn btn-outline">
              Lihat Layanan Lainnya
            </Link>
          </div>
        </article>
      )}
    </div>
  );
}
