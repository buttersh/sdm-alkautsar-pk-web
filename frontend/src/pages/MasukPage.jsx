import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Lock, LogIn } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { usePageMeta } from "../hooks/usePageMeta";

export default function MasukPage() {
  const { isAuthenticated, login, sessionMessage, setSessionMessage } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  usePageMeta(
    "Masuk Pengurus",
    "Halaman login pengurus SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura untuk mengelola berita dan pesan masuk."
  );

  const destination = location.state?.from?.pathname || "/kelola";

  if (isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSessionMessage("");

    if (!username.trim() || !password) {
      setError("Username dan kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(destination, { replace: true });
    } catch (err) {
      if (err.status === 401) {
        setError("Username atau kata sandi salah.");
      } else {
        setError(err.message || "Gagal masuk. Periksa koneksi ke server.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container section">
      <div
        className="panel"
        style={{ maxWidth: "460px", marginInline: "auto" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.65rem",
            marginBottom: "0.5rem",
          }}
        >
          <Lock size={22} style={{ color: "var(--primary)" }} />
          <h1 style={{ fontSize: "1.6rem", marginBottom: 0 }}>
            Masuk Pengurus
          </h1>
        </div>
        <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
          Gunakan akun pengurus (staf) yang terdaftar di sistem untuk mengelola
          berita dan membaca pesan masuk.
        </p>

        {sessionMessage && (
          <div className="alert alert-error" role="alert">
            {sessionMessage}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Kata Sandi</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={submitting}
          >
            <LogIn size={16} />
            {submitting ? "Memproses..." : "Masuk ke Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
