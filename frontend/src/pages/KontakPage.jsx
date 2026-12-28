import { useEffect, useState } from "react";
import { Clock, ExternalLink, Mail, MapPin, Phone, Send } from "lucide-react";
import { apiFetch } from "../lib/api";
import { splitTautan } from "../lib/socialLinks";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";
import SocialIcon from "../components/SocialIcon";

const INITIAL_FORM = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

const MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=SDIT+Muhammadiyah+Al+Kautsar+Gumpang+Kartasura&t=&z=16&ie=UTF8&iwloc=&output=embed";
const MAPS_LINK_URL =
  "https://www.google.com/maps/search/?api=1&query=SDIT+Muhammadiyah+Al+Kautsar+Gumpang+Kartasura";

export default function KontakPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const [profilState, setProfilState] = useState({
    loading: true,
    error: "",
    profil: null,
    socialLinks: [],
  });

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  usePageMeta(
    "Kontak",
    "Alamat, peta lokasi, jam layanan, kontak resmi, dan formulir pesan SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/profil/"),
      apiFetch("/api/tautan/").catch(() => []),
    ])
      .then(([data, tautanData]) => {
        if (!active) return;
        const { socialLinks } = splitTautan(
          Array.isArray(tautanData) ? tautanData : []
        );
        setProfilState({
          loading: false,
          error: "",
          profil: data,
          socialLinks,
        });
      })
      .catch((err) => {
        if (!active) return;
        setProfilState((prev) => ({
          ...prev,
          loading: false,
          error: err.message,
        }));
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRetryProfil() {
    setProfilState((prev) => ({ ...prev, loading: true, error: "" }));
    setReloadKey((k) => k + 1);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    setFieldErrors({});
    setSubmitting(true);

    try {
      await apiFetch("/api/pesan/", {
        method: "POST",
        body: {
          nama: form.nama.trim(),
          email: form.email.trim(),
          subjek: form.subjek.trim(),
          pesan: form.pesan.trim(),
        },
      });
      setForm(INITIAL_FORM);
      setSubmitSuccess(
        "Pesan berhasil dikirim. Terima kasih telah menghubungi kami."
      );
    } catch (err) {
      if (err.status === 400 && err.data && typeof err.data === "object") {
        const mapped = {};
        for (const [key, val] of Object.entries(err.data)) {
          mapped[key] = Array.isArray(val) ? val.join(" ") : String(val);
        }
        setFieldErrors(mapped);
        setSubmitError(
          "Validasi gagal. Periksa kembali isian formulir yang ditandai merah."
        );
      } else if (err.status === 429) {
        setSubmitError(
          "Batas pengiriman pesan (5 pesan per jam) tercapai. Silakan coba lagi beberapa saat lagi."
        );
      } else {
        setSubmitError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const {
    loading: loadingProfil,
    error: profilError,
    profil,
    socialLinks,
  } = profilState;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Kontak Sekolah</h1>
          <p>
            Alamat sekolah, jam layanan, peta lokasi, dan formulir pesan untuk
            wali murid maupun masyarakat.
          </p>
        </div>
      </section>

      <div className="container section">
        <div className="card-grid-2" style={{ alignItems: "start" }}>
          <div style={{ display: "grid", gap: "1.5rem" }}>
            <section className="panel">
              <h2>Informasi Resmi</h2>
              {loadingProfil ? (
                <LoadingState text="Memuat kontak sekolah..." />
              ) : profilError ? (
                <ErrorState
                  message={profilError}
                  onRetry={handleRetryProfil}
                />
              ) : (
                <div style={{ display: "grid", gap: "1rem", marginTop: "1rem" }}>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <MapPin
                      size={20}
                      style={{
                        color: "var(--primary)",
                        flexShrink: 0,
                        marginTop: 3,
                      }}
                    />
                    <div>
                      <strong>Alamat</strong>
                      <p
                        style={{
                          margin: "0.2rem 0 0",
                          color: "var(--text-muted)",
                        }}
                      >
                        {profil?.alamat || "Belum tersedia"}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <Phone
                      size={20}
                      style={{
                        color: "var(--primary)",
                        flexShrink: 0,
                        marginTop: 3,
                      }}
                    />
                    <div>
                      <strong>Telepon Kantor</strong>
                      <p
                        style={{
                          margin: "0.2rem 0 0",
                          color: "var(--text-muted)",
                        }}
                      >
                        {profil?.telepon || "Belum tersedia"}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <Mail
                      size={20}
                      style={{
                        color: "var(--primary)",
                        flexShrink: 0,
                        marginTop: 3,
                      }}
                    />
                    <div>
                      <strong>Email Resmi</strong>
                      <p
                        style={{
                          margin: "0.2rem 0 0",
                          color: "var(--text-muted)",
                        }}
                      >
                        {profil?.email || "Belum tersedia"}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <Clock
                      size={20}
                      style={{
                        color: "var(--primary)",
                        flexShrink: 0,
                        marginTop: 3,
                      }}
                    />
                    <div>
                      <strong>Jam Layanan &amp; PSB</strong>
                      <p
                        className="multiline-text"
                        style={{
                          margin: "0.2rem 0 0",
                          color: "var(--text-muted)",
                        }}
                      >
                        {profil?.jam_layanan || "Belum tersedia"}
                      </p>
                      <p
                        style={{
                          margin: "0.3rem 0 0",
                          fontSize: "0.85rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        Kuota PSB: Reguler 112 siswa · ICP 40 siswa.
                      </p>
                    </div>
                  </div>

                  {socialLinks.length > 0 && (
                    <div>
                      <strong
                        style={{
                          display: "block",
                          marginBottom: "0.45rem",
                          fontSize: "0.92rem",
                        }}
                      >
                        Media Sosial Resmi
                      </strong>
                      <div className="social-chips">
                        {socialLinks.map((item) => (
                          <a
                            key={item.id}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="contact-social-btn"
                            title={item.nama}
                            aria-label={item.nama}
                          >
                            <SocialIcon platform={item.platform} size={16} />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="panel">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                  marginBottom: "0.9rem",
                  flexWrap: "wrap",
                }}
              >
                <h2 style={{ marginBottom: 0 }}>Peta Lokasi</h2>
                <a
                  href={MAPS_LINK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Buka Google Maps <ExternalLink size={14} />
                </a>
              </div>
              <div className="map-embed-wrap">
                <iframe
                  title="Peta Lokasi SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura"
                  src={MAPS_EMBED_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </section>
          </div>

          <section className="panel">
            <h2>Kirim Pesan</h2>
            <p
              style={{
                color: "var(--text-muted)",
                marginBottom: "1.15rem",
                fontSize: "0.9rem",
              }}
            >
              Ada pertanyaan seputar pendaftaran atau kegiatan sekolah? Kirim
              pesan lewat formulir ini.
            </p>

            {submitSuccess && (
              <div className="alert alert-success" role="status">
                {submitSuccess}
              </div>
            )}
            {submitError && (
              <div className="alert alert-error" role="alert">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="nama">Nama Lengkap</label>
                <input
                  id="nama"
                  name="nama"
                  type="text"
                  className={`form-control ${
                    fieldErrors.nama ? "is-invalid" : ""
                  }`}
                  value={form.nama}
                  onChange={handleChange}
                  placeholder="Contoh: Budi Santoso"
                  required
                />
                {fieldErrors.nama && (
                  <span className="field-error">{fieldErrors.nama}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email">Alamat Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-control ${
                    fieldErrors.email ? "is-invalid" : ""
                  }`}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  required
                />
                {fieldErrors.email && (
                  <span className="field-error">{fieldErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="subjek">Subjek</label>
                <input
                  id="subjek"
                  name="subjek"
                  type="text"
                  className={`form-control ${
                    fieldErrors.subjek ? "is-invalid" : ""
                  }`}
                  value={form.subjek}
                  onChange={handleChange}
                  placeholder="Contoh: Informasi Pendaftaran Siswa Baru"
                  required
                />
                {fieldErrors.subjek && (
                  <span className="field-error">{fieldErrors.subjek}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="pesan">Isi Pesan (minimal 20 karakter)</label>
                <textarea
                  id="pesan"
                  name="pesan"
                  rows={5}
                  className={`form-control ${
                    fieldErrors.pesan ? "is-invalid" : ""
                  }`}
                  value={form.pesan}
                  onChange={handleChange}
                  placeholder="Tuliskan pertanyaan atau pesan kamu di sini..."
                  required
                />
                {fieldErrors.pesan && (
                  <span className="field-error">{fieldErrors.pesan}</span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <Send size={16} />
                {submitting ? "Mengirim..." : "Kirim Pesan"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
