import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Circle,
  Edit3,
  ExternalLink,
  LogOut,
  Mail,
  Newspaper,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

// Sesuaikan jika prefix router di backend/website/urls.py berbeda
const BERITA_KELOLA_URL = "/api/kelola/berita/";
const PESAN_KELOLA_URL = "/api/kelola/pesan/";

function toDatetimeLocalValue(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function createEmptyForm() {
  return {
    judul: "",
    ringkasan: "",
    isi: "",
    status: "terbit",
    tanggal_terbit: toDatetimeLocalValue(),
  };
}

export default function KelolaPage() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("berita");
  const [beritaList, setBeritaList] = useState([]);
  const [pesanList, setPesanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State form tambah / edit berita
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(createEmptyForm);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [busyId, setBusyId] = useState(null);

  usePageMeta(
    "Dashboard Pengurus",
    "Kelola berita sekolah dan pantau pesan masuk dari pengunjung."
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [beritaRes, pesanRes] = await Promise.all([
        apiFetch(BERITA_KELOLA_URL, { auth: true }),
        apiFetch(PESAN_KELOLA_URL, { auth: true }),
      ]);
      const beritaItems = Array.isArray(beritaRes)
        ? beritaRes
        : beritaRes?.results || [];
      const pesanItems = Array.isArray(pesanRes)
        ? pesanRes
        : pesanRes?.results || [];

      setBeritaList(beritaItems);
      setPesanList(pesanItems);
    } catch (err) {
      if (err.status === 403) {
        setError(
          "Akun ini tidak memiliki izin pengurus (is_staff). Masuk menggunakan akun pengurus yang terdaftar."
        );
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function handleLogout() {
    logout();
    navigate("/masuk", { replace: true });
  }

  function openCreateForm() {
    setEditingItem(null);
    setForm(createEmptyForm());
    setSelectedFile(null);
    setFieldErrors({});
    setFeedback({ type: "", text: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowForm(true);
  }

  function openEditForm(item) {
    setEditingItem(item);
    setForm({
      judul: item.judul || "",
      ringkasan: item.ringkasan || "",
      isi: item.isi || "",
      status: item.status || "terbit",
      tanggal_terbit: toDatetimeLocalValue(item.tanggal_terbit),
    });
    setSelectedFile(null);
    setFieldErrors({});
    setFeedback({ type: "", text: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setShowForm(false);
    setEditingItem(null);
    setSelectedFile(null);
    setFieldErrors({});
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSaveBerita(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    const errs = {};
    if (form.judul.trim().length < 5) {
      errs.judul = "Judul berita minimal 5 karakter.";
    }
    if (!form.ringkasan.trim()) {
      errs.ringkasan = "Ringkasan berita wajib diisi.";
    }
    if (!form.isi.trim()) {
      errs.isi = "Isi berita wajib diisi.";
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    const payload = new FormData();
    payload.append("judul", form.judul.trim());
    payload.append("ringkasan", form.ringkasan.trim());
    payload.append("isi", form.isi.trim());
    payload.append("status", form.status);

    if (form.tanggal_terbit) {
      const isoDate = new Date(form.tanggal_terbit).toISOString();
      payload.append("tanggal_terbit", isoDate);
    }
    if (selectedFile) {
      payload.append("gambar_sampul", selectedFile);
    }

    setSaving(true);
    setFieldErrors({});
    try {
      const isEdit = Boolean(editingItem);
      const url = isEdit
        ? `${BERITA_KELOLA_URL}${editingItem.id}/`
        : BERITA_KELOLA_URL;

      await apiFetch(url, {
        method: isEdit ? "PATCH" : "POST",
        body: payload,
        auth: true,
      });

      closeForm();
      setFeedback({
        type: "success",
        text: isEdit
          ? "Perubahan berita berhasil disimpan."
          : "Berita baru berhasil ditambahkan.",
      });
      await loadAll();
    } catch (err) {
      if (err.status === 400 && err.data && typeof err.data === "object") {
        const mapped = {};
        for (const [key, val] of Object.entries(err.data)) {
          mapped[key] = Array.isArray(val) ? val.join(" ") : String(val);
        }
        setFieldErrors(mapped);
        setFeedback({
          type: "error",
          text: "Periksa kembali isian formulir berita.",
        });
      } else {
        setFeedback({ type: "error", text: err.message });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBerita(item) {
    const ok = window.confirm(
      `Hapus berita "${item.judul}" secara permanen?`
    );
    if (!ok) return;

    setBusyId(`berita-${item.id}`);
    setFeedback({ type: "", text: "" });
    try {
      await apiFetch(`${BERITA_KELOLA_URL}${item.id}/`, {
        method: "DELETE",
        auth: true,
      });
      if (editingItem?.id === item.id) {
        closeForm();
      }
      setBeritaList((prev) => prev.filter((b) => b.id !== item.id));
      setFeedback({
        type: "success",
        text: `Berita "${item.judul}" berhasil dihapus.`,
      });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setBusyId(null);
    }
  }

  async function handleTogglePesan(item) {
    setBusyId(`pesan-${item.id}`);
    setFeedback({ type: "", text: "" });
    try {
      const updated = await apiFetch(`${PESAN_KELOLA_URL}${item.id}/`, {
        method: "PATCH",
        body: { sudah_dibaca: !item.sudah_dibaca },
        auth: true,
      });
      setPesanList((prev) =>
        prev.map((p) => (p.id === item.id ? updated : p))
      );
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setBusyId(null);
    }
  }

  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;

  return (
    <>
      <section className="page-hero">
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1>Dashboard Pengurus</h1>
            <p>
              Masuk sebagai <strong>{username || "Pengurus"}</strong>. Kelola
              publikasi berita dan pantau pesan pengunjung.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={loadAll}
              disabled={loading}
            >
              <RefreshCw size={15} /> Muat Ulang
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleLogout}
            >
              <LogOut size={15} /> Keluar
            </button>
          </div>
        </div>
      </section>

      <div className="container section">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.75rem",
            marginBottom: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className={`btn ${
                activeTab === "berita" ? "btn-primary" : "btn-outline"
              }`}
              onClick={() => setActiveTab("berita")}
            >
              <Newspaper size={16} />
              Kelola Berita ({beritaList.length})
            </button>
            <button
              type="button"
              className={`btn ${
                activeTab === "pesan" ? "btn-primary" : "btn-outline"
              }`}
              onClick={() => setActiveTab("pesan")}
            >
              <Mail size={16} />
              Pesan Masuk ({pesanList.length})
              {unreadCount > 0 && (
                <span className="badge badge-unread">{unreadCount} baru</span>
              )}
            </button>
          </div>

          {activeTab === "berita" && !showForm && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreateForm}
            >
              <Plus size={16} /> Tambah Berita
            </button>
          )}
        </div>

        {feedback.text && (
          <div
            className={`alert ${
              feedback.type === "error" ? "alert-error" : "alert-success"
            }`}
            role="status"
          >
            {feedback.text}
          </div>
        )}

        {loading ? (
          <LoadingState text="Memuat data dashboard pengurus..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadAll} />
        ) : activeTab === "berita" ? (
          <div style={{ display: "grid", gap: "1.75rem" }}>
            {showForm && (
              <section className="panel">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "1rem",
                  }}
                >
                  <h2 style={{ marginBottom: 0 }}>
                    {editingItem ? "Edit Berita" : "Tambah Berita Baru"}
                  </h2>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={closeForm}
                  >
                    <X size={15} /> Batal
                  </button>
                </div>

                <form onSubmit={handleSaveBerita} noValidate>
                  <div className="form-group">
                    <label htmlFor="judul">Judul Berita</label>
                    <input
                      id="judul"
                      name="judul"
                      type="text"
                      className={`form-control ${
                        fieldErrors.judul ? "is-invalid" : ""
                      }`}
                      value={form.judul}
                      onChange={handleFormChange}
                      placeholder="Minimal 5 karakter"
                      required
                    />
                    {fieldErrors.judul && (
                      <span className="field-error">{fieldErrors.judul}</span>
                    )}
                  </div>

                  <div className="card-grid-2">
                    <div className="form-group">
                      <label htmlFor="status">Status Publikasi</label>
                      <select
                        id="status"
                        name="status"
                        className="form-control"
                        value={form.status}
                        onChange={handleFormChange}
                      >
                        <option value="terbit">Terbit (Tampil di Publik)</option>
                        <option value="draf">Draf (Disembunyikan)</option>
                      </select>
                      {fieldErrors.status && (
                        <span className="field-error">{fieldErrors.status}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="tanggal_terbit">Tanggal Terbit</label>
                      <input
                        id="tanggal_terbit"
                        name="tanggal_terbit"
                        type="datetime-local"
                        className="form-control"
                        value={form.tanggal_terbit}
                        onChange={handleFormChange}
                      />
                      {fieldErrors.tanggal_terbit && (
                        <span className="field-error">
                          {fieldErrors.tanggal_terbit}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="ringkasan">Ringkasan</label>
                    <textarea
                      id="ringkasan"
                      name="ringkasan"
                      rows={2}
                      className={`form-control ${
                        fieldErrors.ringkasan ? "is-invalid" : ""
                      }`}
                      value={form.ringkasan}
                      onChange={handleFormChange}
                      placeholder="Ringkasan singkat yang muncul di kartu berita"
                      required
                    />
                    {fieldErrors.ringkasan && (
                      <span className="field-error">
                        {fieldErrors.ringkasan}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="isi">Isi Berita</label>
                    <textarea
                      id="isi"
                      name="isi"
                      rows={6}
                      className={`form-control ${
                        fieldErrors.isi ? "is-invalid" : ""
                      }`}
                      value={form.isi}
                      onChange={handleFormChange}
                      placeholder="Tuliskan isi lengkap berita..."
                      required
                    />
                    {fieldErrors.isi && (
                      <span className="field-error">{fieldErrors.isi}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="gambar_sampul">
                      Gambar Sampul{" "}
                      {editingItem ? "(kosongkan jika tidak diganti)" : "(opsional)"}
                    </label>
                    <input
                      ref={fileInputRef}
                      id="gambar_sampul"
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={(e) =>
                        setSelectedFile(e.target.files?.[0] || null)
                      }
                    />
                    {editingItem?.gambar_sampul && !selectedFile && (
                      <div style={{ marginTop: "0.6rem" }}>
                        <small style={{ color: "var(--text-muted)" }}>
                          Gambar saat ini:
                        </small>
                        <img
                          src={editingItem.gambar_sampul}
                          alt={editingItem.judul}
                          style={{
                            maxHeight: "120px",
                            borderRadius: "8px",
                            marginTop: "0.35rem",
                            border: "1px solid var(--border)",
                          }}
                        />
                      </div>
                    )}
                    {fieldErrors.gambar_sampul && (
                      <span className="field-error">
                        {fieldErrors.gambar_sampul}
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: "0.65rem" }}>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={saving}
                    >
                      {saving
                        ? "Menyimpan..."
                        : editingItem
                        ? "Simpan Perubahan"
                        : "Terbitkan / Simpan Berita"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={closeForm}
                      disabled={saving}
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </section>
            )}

            {beritaList.length === 0 ? (
              <div className="panel">
                Belum ada berita. Klik <strong>Tambah Berita</strong> untuk
                membuat artikel pertama.
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Judul &amp; Ringkasan</th>
                      <th>Status</th>
                      <th>Tanggal Terbit</th>
                      <th style={{ width: "210px" }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {beritaList.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.judul}</strong>
                          <div
                            style={{
                              fontSize: "0.85rem",
                              color: "var(--text-muted)",
                              marginTop: "0.2rem",
                            }}
                          >
                            {item.ringkasan}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              item.status === "terbit"
                                ? "badge-terbit"
                                : "badge-draf"
                            }`}
                          >
                            {item.status === "terbit" ? "Terbit" : "Draf"}
                          </span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {formatTanggal(item.tanggal_terbit, true)}
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              gap: "0.4rem",
                              flexWrap: "wrap",
                            }}
                          >
                            {item.status === "terbit" && (
                              <Link
                                to={`/berita/${item.slug}`}
                                className="btn btn-outline btn-sm"
                                title="Lihat halaman publik"
                              >
                                <ExternalLink size={14} />
                              </Link>
                            )}
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => openEditForm(item)}
                            >
                              <Edit3 size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={busyId === `berita-${item.id}`}
                              onClick={() => handleDeleteBerita(item)}
                            >
                              <Trash2 size={14} /> Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : pesanList.length === 0 ? (
          <div className="panel">Belum ada pesan masuk dari pengunjung.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pengirim</th>
                  <th>Subjek &amp; Pesan</th>
                  <th>Waktu Kirim</th>
                  <th>Status</th>
                  <th style={{ width: "170px" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pesanList.map((item) => (
                  <tr
                    key={item.id}
                    className={item.sudah_dibaca ? "" : "row-unread"}
                  >
                    <td>
                      <strong>{item.nama}</strong>
                      <div
                        style={{
                          fontSize: "0.84rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {item.email}
                      </div>
                    </td>
                    <td>
                      <strong>{item.subjek}</strong>
                      <p
                        className="prose"
                        style={{
                          margin: "0.3rem 0 0",
                          fontSize: "0.88rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {item.pesan}
                      </p>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {formatTanggal(item.waktu_kirim, true)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          item.sudah_dibaca ? "badge-draf" : "badge-unread"
                        }`}
                      >
                        {item.sudah_dibaca ? "Sudah Dibaca" : "Belum Dibaca"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={busyId === `pesan-${item.id}`}
                        onClick={() => handleTogglePesan(item)}
                      >
                        {item.sudah_dibaca ? (
                          <>
                            <Circle size={14} /> Tandai Belum
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={14} /> Tandai Dibaca
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}