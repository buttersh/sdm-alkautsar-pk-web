import { useEffect, useState } from "react";
import { Calendar, MapPin } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";
import RichProse from "../components/RichProse";

function AgendaCard({ item, isUpcoming }) {
  return (
    <article className="agenda-card">
      <div className="agenda-card-top">
        <span className="card-meta" style={{ marginBottom: 0 }}>
          <Calendar size={13} />
          {formatTanggal(item.waktu_mulai, true)} WIB
        </span>
        <span
          className={`badge ${isUpcoming ? "badge-terbit" : "badge-draf"}`}
        >
          {isUpcoming ? "Akan Datang" : "Terlaksana"}
        </span>
      </div>
      <h3>{item.nama_kegiatan}</h3>
      <div className="card-meta" style={{ marginBottom: "0.15rem" }}>
        <MapPin size={13} />
        <span>{item.tempat}</span>
      </div>
      {item.keterangan && (
        <RichProse text={item.keterangan} className="card-text" />
      )}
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
    "Jadwal kegiatan mendatang dan arsip kegiatan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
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
          <p>Jadwal kegiatan mendatang dan arsip kegiatan yang sudah berjalan.</p>
        </div>
      </section>

      <div className="container section">
        <div className="tab-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "semua"}
            className={`tab-btn ${filter === "semua" ? "is-active" : ""}`}
            onClick={() => setFilter("semua")}
          >
            Semua ({akanDatang.length + selesai.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "akan-datang"}
            className={`tab-btn ${filter === "akan-datang" ? "is-active" : ""}`}
            onClick={() => setFilter("akan-datang")}
          >
            Akan Datang ({akanDatang.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "selesai"}
            className={`tab-btn ${filter === "selesai" ? "is-active" : ""}`}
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
          <div style={{ display: "grid", gap: "2.25rem" }}>
            {(filter === "semua" || filter === "akan-datang") && (
              <section>
                <div className="section-head">
                  <div>
                    <h2>Agenda Akan Datang</h2>
                  </div>
                </div>
                {akanDatang.length === 0 ? (
                  <div className="panel">Belum ada agenda mendatang.</div>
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
                  </div>
                </div>
                {selesai.length === 0 ? (
                  <div className="panel">Belum ada riwayat agenda.</div>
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
