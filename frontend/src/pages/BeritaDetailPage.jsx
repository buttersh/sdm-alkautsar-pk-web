import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

export default function BeritaDetailPage() {
  const { slug } = useParams();
  const [berita, setBerita] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  usePageMeta(
    berita?.judul || "Detail Berita",
    berita?.ringkasan ||
      "Baca informasi lengkap kegiatan SD Muhammadiyah Al Kautsar PK Kartasura."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const res = await apiFetch(`/api/berita/${slug}/`);
      setBerita(res);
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
        <Link to="/berita" className="btn btn-outline btn-sm">
          <ArrowLeft size={14} /> Kembali ke Daftar Berita
        </Link>
      </div>

      {loading ? (
        <LoadingState text="Memuat isi berita..." />
      ) : notFound ? (
        <div className="panel">
          <h1>Berita Tidak Ditemukan</h1>
          <p>
            Berita yang kamu cari mungkin belum diterbitkan atau alamatnya tidak
            tersedia.
          </p>
          <Link to="/berita" className="btn btn-primary">
            Lihat Semua Berita
          </Link>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <article className="panel" style={{ maxWidth: "860px" }}>
          <div className="card-meta" style={{ marginBottom: "0.75rem" }}>
            <Calendar size={15} />
            <span>Terbit {formatTanggal(berita.tanggal_terbit, true)} WIB</span>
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
      )}
    </div>
  );
}