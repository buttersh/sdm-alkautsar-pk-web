import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

export default function LayananPage() {
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  usePageMeta(
    "Program & Layanan",
    "Daftar program khusus dan layanan pendidikan di SD Muhammadiyah Al Kautsar PK Kartasura."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/layanan/");
      setLayanan(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Program &amp; Layanan</h1>
          <p>
            Berbagai layanan pendidikan, pembinaan keislaman, dan pengembangan
            potensi siswa yang tersedia di sekolah.
          </p>
        </div>
      </section>

      <div className="container section">
        {loading ? (
          <LoadingState text="Memuat daftar layanan..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : layanan.length === 0 ? (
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
                  <h2 className="card-title">
                    <Link to={`/layanan/${item.slug}`}>{item.nama}</Link>
                  </h2>
                  <p className="card-text">{item.ringkasan}</p>
                  <Link
                    to={`/layanan/${item.slug}`}
                    className="btn btn-primary btn-sm"
                  >
                    Lihat Detail <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}