import { useCallback, useEffect, useState } from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

const INITIAL_FORM = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

export default function KontakPage() {
  const [profil, setProfil] = useState(null);
  const [loadingProfil, setLoadingProfil] = useState(true);
  const [profilError, setProfilError] = useState("");

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  usePageMeta(
    "Kontak",
    "Alamat, jam layanan, kontak resmi, dan formulir pesan SD Muhammadiyah Al Kautsar PK Kartasura."
  );

  const loadProfil = useCallback(async () => {
    setLoadingProfil(true);
    setProfilError("");
    try {
      const data = await apiFetch("/api/profil/");
      setProfil(data);
    } catch (err) {
      setProfilError(err.message);
    } finally {
      setLoadingProfil(false);
    }
  }, []);

  useEffect(() => {
    loadProfil();
  }, [loadProfil]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function validateClient() {
    const errs = {};
    if (form.nama.trim().length < 2) {
      errs.nama = "Nama minimal 2 karakter.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Masukkan alamat email yang valid.";
    }
    if (form.subjek.trim().length < 3) {
      errs.subjek = "Subjek minimal 3 karakter.";
    }
    if (form.pesan.trim().length < 20) {
      errs.pesan = "Isi pesan minimal 20 karakter.";
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    const clientErrs = validateClient();
    if (Object.keys(clientErrs).length > 0) {
      setFieldErrors(clientErrs);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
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
        "Terima kasih, pesan kamu berhasil dikirim dan telah tersimpan untuk ditindaklanjuti pengurus."
      );
    } catch (err) {
      if (err.status === 400 && err.data && typeof err.data === "object") {
        const mapped = {};
        for (const [key, val] of Object.entries(err.data)) {
          mapped[key] = Array.isArray(val) ? val.join(" ") : String(val);
        }
        setFieldErrors(mapped);
        setSubmitError("Periksa kembali isian formulir yang ditandai merah.");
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

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Kontak &amp; Layanan Informasi</h1>
          <p>
            Hubungi kami untuk pertanyaan seputar informasi sekolah, program
            khusus, atau kirimkan pesan melalui formulir di bawah ini.
          </p>
        </div>
      </section>

      <div className="container section">
        <div className="card-grid-2" style={{ alignItems: "start" }}>
          <section className="panel">
            <h2>Informasi Resmi</h2>
            {loadingProfil ? (
              <LoadingState text="Memuat kontak sekolah..." />
            ) : profilError ? (
              <ErrorState message={profilError} onRetry={loadProfil} />
            ) : (
              <div style={{ display: "grid", gap: "1rem", marginTop: "1rem" }}>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <MapPin
                    size={20}
                    style={{ color: "var(--primary)", flexShrink: 0, marginTop: 3 }}
                  />
                  <div>
                    <strong>Alamat</strong>
                    <p style={{ margin: "0.2rem 0 0", color: "var(--text-muted)" }}>
                      {profil?.alamat || "Belum tersedia"}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <Phone
                    size={20}
                    style={{ color: "var(--primary)", flexShrink: 0, marginTop: 3 }}
                  />
                  <div>
                    <strong>Telepon</strong>
                    <p style={{ margin: "0.2rem 0 0", color: "var(--text-muted)" }}>
                      {profil?.telepon || "Belum tersedia"}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <Mail
                    size={20}
                    style={{ color: "var(--primary)", flexShrink: 0, marginTop: 3 }}
                  />
                  <div>
                    <strong>Email</strong>
                    <p style={{ margin: "0.2rem 0 0", color: "var(--text-muted)" }}>
                      {profil?.email || "Belum tersedia"}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <Clock
                    size={20}
                    style={{ color: "var(--primary)", flexShrink: 0, marginTop: 3 }}
                  />
                  <div>
                    <strong>Jam Layanan</strong>
                    <p style={{ margin: "0.2rem 0 0", color: "var(--text-muted)" }}>
                      {profil?.jam_layanan || "Belum tersedia"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="panel">
            <h2>Kirim Pesan</h2>
            <p style={{ color: "var(--text-muted)", marginBottom: "1.25rem" }}>
              Pesan yang dikirim akan masuk ke dashboard pengurus sekolah.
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
                  className={`form-control ${fieldErrors.nama ? "is-invalid" : ""}`}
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
                  className={`form-control ${fieldErrors.email ? "is-invalid" : ""}`}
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
                  className={`form-control ${fieldErrors.subjek ? "is-invalid" : ""}`}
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
                  className={`form-control ${fieldErrors.pesan ? "is-invalid" : ""}`}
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