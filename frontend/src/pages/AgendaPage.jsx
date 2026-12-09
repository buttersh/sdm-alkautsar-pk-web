import { useCallback, useEffect, useState } from "react";
import { Calendar, MapPin } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

export default function AgendaPage() {
  const [tab, setTab] = useState("akan-datang");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  usePageMeta(
    "Agenda Kegiatan",
    "Jadwal kegiatan mendatang dan arsip kegiatan terlaksana SD Muhammadiyah Al Kautsar PK Kartasura."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`/api/agenda/?waktu=${tab}`);
      setItems(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
            marginBottom: "1.75rem",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className={`btn ${
              tab === "akan-datang" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setTab("akan-datang")}
          >
            Akan Datang
          </button>
          <button
            type="button"
            className={`btn ${
              tab === "selesai" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setTab("selesai")}
          >
            Sudah Selesai
          </button>
        </div>

        {loading ? (
          <LoadingState text="Memuat daftar agenda..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : items.length === 0 ? (
          <div className="panel">
            {tab === "akan-datang"
              ? "Belum ada agenda mendatang yang terjadwal."
              : "Belum ada riwayat agenda yang selesai."}
          </div>
        ) : (
          <div className="card-grid-2">
            {items.map((item) => (
              <article key={item.id} className="card">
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
                      className={`badge ${
                        tab === "akan-datang" ? "badge-terbit" : "badge-draf"
                      }`}
                    >
                      {tab === "akan-datang" ? "Akan Datang" : "Selesai"}
                    </span>
                  </div>
                  <h2 className="card-title">{item.nama_kegiatan}</h2>
                  <p className="card-meta">
                    <MapPin size={14} />
                    <span>{item.tempat}</span>
                  </p>
                  {item.keterangan && (
                    <p className="card-text prose">{item.keterangan}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}