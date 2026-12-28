import { useEffect, useState } from "react";
import { Calendar, MapPin } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

function AgendaCard({ item, isUpcoming }) {
  return (
    <article className="card">
      <div className="card-body">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          <span className="card-meta" style={{ marginBottom: 0 }}>
            <Calendar size={14} />
            {formatTanggal(item.waktu_mulai, true)} WIB
          </span>
          <span
            className={`badge ${isUpcoming ? "badge-terbit" : "badge-draf"}`}
          >
            {isUpcoming ? "Akan Datang" : "Sudah Terlaksana"}
          </span>
        </div>
        <h3 className="card-title">{item.nama_kegiatan}</h3>
        <p className="card-meta">
          <MapPin size={14} />
          <span>{item.tempat}</span>
        </p>
        {item.keterangan && (
          <p className="card-text prose">{item.keterangan}</p>
        )}
      </div>
    </article>
  );
}

export default function AgendaPage() {
  const [filter, setFilter] = useState("semua");
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    loading: true,
    error: "",
    akanDatang: [],
    selesai: [],
  });

  usePageMeta(
    "Agenda Kegiatan",
    "Jadwal kegiatan mendatang dan arsip kegiatan terlaksana SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/agenda/?waktu=akan-datang"),
      apiFetch("/api/agenda/?waktu=selesai"),
    ])
      .then(([upcomingRes, pastRes]) => {
        if (!active) return;
        setState({
          loading: false,
          error: "",
          akanDatang: Array.isArray(upcomingRes) ? upcomingRes : [],
          selesai: Array.isArray(pastRes) ? pastRes : [],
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

  const { loading, error, akanDatang, selesai } = state;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Agenda Kegiatan</h1>
          <p>
            Pantau jadwal kegiatan sekolah yang akan datang maupun dokumentasi
            agenda yang telah terlaksana.
          </p>
        </div>
      </section>

      <div className="container section">
        <div
          style={{
            display: "flex",
            gap: "0.65rem",
            marginBottom: "2rem",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className={`btn ${
              filter === "semua" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setFilter("semua")}
          >
            Semua ({akanDatang.length + selesai.length})
          </button>
          <button
            type="button"
            className={`btn ${
              filter === "akan-datang" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setFilter("akan-datang")}
          >
            Akan Datang ({akanDatang.length})
          </button>
          <button
            type="button"
            className={`btn ${
              filter === "selesai" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setFilter("selesai")}
          >
            Sudah Terlaksana ({selesai.length})
          </button>
        </div>

        {loading ? (
          <LoadingState text="Memuat daftar agenda..." />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : (
          <div style={{ display: "grid", gap: "2.75rem" }}>
            {(filter === "semua" || filter === "akan-datang") && (
              <section>
                <div className="section-head">
                  <div>
                    <h2>Agenda Akan Datang</h2>
                    <p>Diurutkan dari jadwal kegiatan terdekat.</p>
                  </div>
                </div>
                {akanDatang.length === 0 ? (
                  <div className="panel">
                    Belum ada agenda mendatang yang terjadwal.
                  </div>
                ) : (
                  <div className="card-grid-2">
                    {akanDatang.map((item) => (
                      <AgendaCard key={item.id} item={item} isUpcoming />
                    ))}
                  </div>
                )}
              </section>
            )}

            {(filter === "semua" || filter === "selesai") && (
              <section>
                <div className="section-head">
                  <div>
                    <h2>Agenda Sudah Terlaksana</h2>
                    <p>Diurutkan dari kegiatan terbaru yang telah berlangsung.</p>
                  </div>
                </div>
                {selesai.length === 0 ? (
                  <div className="panel">
                    Belum ada riwayat agenda yang terlaksana.
                  </div>
                ) : (
                  <div className="card-grid-2">
                    {selesai.map((item) => (
                      <AgendaCard
                        key={item.id}
                        item={item}
                        isUpcoming={false}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </>
  );
}
