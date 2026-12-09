import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import BerandaPage from "./pages/BerandaPage";
import ProfilPage from "./pages/ProfilPage";
import LayananPage from "./pages/LayananPage";
import LayananDetailPage from "./pages/LayananDetailPage";
import BeritaPage from "./pages/BeritaPage";
import BeritaDetailPage from "./pages/BeritaDetailPage";
import AgendaPage from "./pages/AgendaPage";
import KontakPage from "./pages/KontakPage";
import NotFoundPage from "./pages/NotFoundPage";

function PlaceholderPengurus() {
  return (
    <div className="container section">
      <div className="panel" style={{ maxWidth: "560px", marginInline: "auto" }}>
        <h1>Halaman Pengurus</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: 0 }}>
          Modul login dan dashboard pengurus akan diaktifkan pada tahap
          berikutnya.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<BerandaPage />} />
        <Route path="/profil" element={<ProfilPage />} />
        <Route path="/layanan" element={<LayananPage />} />
        <Route path="/layanan/:slug" element={<LayananDetailPage />} />
        <Route path="/berita" element={<BeritaPage />} />
        <Route path="/berita/:slug" element={<BeritaDetailPage />} />
        <Route path="/agenda" element={<AgendaPage />} />
        <Route path="/kontak" element={<KontakPage />} />
        <Route path="/masuk" element={<PlaceholderPengurus />} />
        <Route path="/kelola" element={<PlaceholderPengurus />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}