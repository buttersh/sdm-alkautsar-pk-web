import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

export default function LayananPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    loading: true,
    error: "",
    layanan: [],
  });

  usePageMeta(
    "Program & Layanan",
    "Daftar program unggulan, tahfidz, ICP, ekstrakurikuler, dan layanan pendidikan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
  );

  useEffect(() => {
    let active = true;
    apiFetch("/api/layanan/")
      .then((res) => {
        if (!active) return;
        setState({
          loading: false,
          error: "",
          layanan: Array.isArray(res) ? res : [],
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

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Program &amp; Layanan</h1>
          <p>
            Berbagai layanan pendidikan, pembinaan keislaman, ekstrakurikuler,
            dan pengembangan potensi peserta didik di SDIT Muhammadiyah
            Al-Kautsar Gumpang Kartasura.
          </p>
        </div>
      </section>

      <div className="container section">
        {state.loading ? (
          <LoadingState text="Memuat daftar layanan..." />
        ) : state.error ? (
          <ErrorState message={state.error} onRetry={handleRetry} />
        ) : state.layanan.length === 0 ? (
          <div className="panel">Data layanan belum tersedia.</div>
        ) : (
          <div className="card-grid">
            {state.layanan.map((item) => (
              <article key={item.id} className="card">
                <div className="card-img-wrap">
                  {item.gambar ? (
                    <img src={item.gambar} alt={item.nama} />
                  ) : (
                    <div className="card-img-fallback">Program Unggulan</div>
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
