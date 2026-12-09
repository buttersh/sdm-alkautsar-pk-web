import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

export default function LayananDetailPage() {
  const { slug } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  usePageMeta(
    item?.nama || "Detail Layanan",
    item?.ringkasan ||
      "Informasi lengkap program dan layanan SD Muhammadiyah Al Kautsar PK Kartasura."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const res = await apiFetch(`/api/layanan/${slug}/`);
      setItem(res);
    } catch (err) {
      if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="container section">
      <div style={{ marginBottom: "1.25rem" }}>
        <Link to="/layanan" className="btn btn-outline btn-sm">
          <ArrowLeft size={14} /> Kembali ke Daftar Layanan
        </Link>
      </div>

      {loading ? (
        <LoadingState text="Memuat detail layanan..." />
      ) : notFound ? (
        <div className="panel">
          <h1>Layanan Tidak Ditemukan</h1>
          <p>Program atau layanan yang kamu cari tidak tersedia.</p>
          <Link to="/layanan" className="btn btn-primary">
            Lihat Semua Layanan
          </Link>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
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