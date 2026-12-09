import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta";

export default function NotFoundPage() {
  usePageMeta(
    "Halaman Tidak Ditemukan",
    "Halaman yang kamu tuju tidak tersedia di website ini."
  );

  return (
    <div className="container section">
      <div
        className="panel"
        style={{ maxWidth: "600px", marginInline: "auto", textAlign: "center" }}
      >
        <p
          style={{
            fontSize: "3.2rem",
            fontWeight: 800,
            color: "var(--primary)",
            margin: "0 0 0.5rem",
            lineHeight: 1,
          }}
        >
          404
        </p>
        <h1>Halaman Tidak Ditemukan</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
          Maaf, alamat yang kamu buka tidak tersedia atau sudah dipindahkan.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}