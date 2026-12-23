import { useCallback, useEffect, useState } from "react";
import { Download, FileText, User } from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

export default function ProfilPage() {
  const [profil, setProfil] = useState(null);
  const [pengurus, setPengurus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  usePageMeta(
    "Profil Sekolah",
    "Tentang, sejarah, visi, misi, dan struktur pimpinan SD Muhammadiyah Al Kautsar Program Khusus Kartasura."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [profilRes, pengurusRes] = await Promise.all([
        apiFetch("/api/profil/"),
        apiFetch("/api/pengurus/"),
      ]);
      setProfil(profilRes);
      setPengurus(Array.isArray(pengurusRes) ? pengurusRes : []);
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
          <h1>Profil Sekolah</h1>
          <p>
            Mengenal lebih dekat identitas, sejarah, visi, misi, serta jajaran
            pimpinan {profil?.nama || "SD Muhammadiyah Al Kautsar PK Kartasura"}.
          </p>
        </div>
      </section>

      <div className="container section">
        {loading ? (
          <LoadingState text="Memuat profil sekolah..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <div style={{ display: "grid", gap: "2rem" }}>
            <section className="panel">
              <h2>Tentang Sekolah</h2>
              <p className="prose">{profil?.tentang}</p>
            </section>

            <section className="panel">
              <h2>Sejarah Singkat</h2>
              <p className="prose">{profil?.sejarah}</p>
            </section>

            <div className="card-grid-2">
              <section className="panel">
                <h2>Visi</h2>
                <p className="prose">{profil?.visi}</p>
              </section>

              <section className="panel">
                <h2>Misi</h2>
                {profil?.misi_list?.length > 0 ? (
                  <ol className="misi-list">
                    {profil.misi_list.map((baris, idx) => (
                      <li key={idx}>{baris}</li>
                    ))}
                  </ol>
                ) : (
                  <p className="prose">{profil?.misi}</p>
                )}
              </section>
            </div>

            <section className="panel organization-document">
              <div className="section-head">
                <div>
                  <h2>Struktur Organisasi 2026/2027</h2>
                  <p>
                    Dokumen resmi struktur organisasi SDIT Muhammadiyah
                    Al-Kautsar Tahun Ajaran 2026/2027.
                  </p>
                </div>
                <a
                  className="btn btn-primary"
                  href="/struktur-organisasi-2026-2027.pdf"
                  download="Struktur-Organisasi-SDIT-Al-Kautsar-2026-2027.pdf"
                >
                  <Download size={18} />
                  Unduh PDF
                </a>
              </div>

              <div className="organization-document-preview">
                <iframe
                  src="/struktur-organisasi-2026-2027.pdf#view=FitH"
                  title="Struktur Organisasi SDIT Muhammadiyah Al-Kautsar 2026/2027"
                />
              </div>
              <p className="document-fallback">
                <FileText size={16} />
                Pratinjau tidak tampil?{" "}
                <a
                  href="/struktur-organisasi-2026-2027.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  buka dokumen di tab baru
                </a>
                .
              </p>
            </section>

            <section>
              <div className="section-head">
                <div>
                  <h2>Pimpinan &amp; Pengurus</h2>
                  <p>Jajaran pimpinan dan pengelola sekolah.</p>
                </div>
              </div>

              {pengurus.length === 0 ? (
                <div className="panel">Data pengurus belum tersedia.</div>
              ) : (
                <div className="card-grid">
                  {pengurus.map((orang) => (
                    <article key={orang.id} className="card">
                      <div className="card-img-wrap">
                        {orang.foto ? (
                          <img src={orang.foto} alt={orang.nama} />
                        ) : (
                          <div className="card-img-fallback">
                            <User size={40} />
                          </div>
                        )}
                      </div>
                      <div className="card-body">
                        <h3 className="card-title">{orang.nama}</h3>
                        <p className="card-text" style={{ marginBottom: "0.35rem" }}>
                          <strong>{orang.jabatan}</strong>
                        </p>
                        {orang.periode && (
                          <span className="badge badge-draf">
                            Periode {orang.periode}
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </>
  );
}