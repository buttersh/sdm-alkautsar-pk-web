import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import BerandaPage from "./pages/BerandaPage";
import ProfilPage from "./pages/ProfilPage";
import LayananPage from "./pages/LayananPage";
import LayananDetailPage from "./pages/LayananDetailPage";
import BeritaPage from "./pages/BeritaPage";
import BeritaDetailPage from "./pages/BeritaDetailPage";
import AgendaPage from "./pages/AgendaPage";
import KontakPage from "./pages/KontakPage";
import MasukPage from "./pages/MasukPage";
import KelolaPage from "./pages/KelolaPage";
import NotFoundPage from "./pages/NotFoundPage";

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
        <Route path="/masuk" element={<MasukPage />} />
        <Route
          path="/kelola"
          element={
            <ProtectedRoute>
              <KelolaPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}