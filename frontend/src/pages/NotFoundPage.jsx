import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta";

export default function NotFoundPage({
  title = "Halaman Tidak Ditemukan",
  description = "Maaf, alamat yang kamu buka tidak tersedia atau sudah dipindahkan.",
  backTo = "/",
  backLabel = "Kembali ke Beranda",
}) {
  usePageMeta(`404 — ${title}`, description);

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
        <h1>{title}</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
          {description}
        </p>
        <Link to={backTo} className="btn btn-primary">
          <ArrowLeft size={16} /> {backLabel}
        </Link>
      </div>
    </div>
  );
}
