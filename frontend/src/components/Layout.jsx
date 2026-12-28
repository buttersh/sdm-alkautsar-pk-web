import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ExternalLink, Lock, Menu, X } from "lucide-react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/useAuth";

const NAV_ITEMS = [
  { to: "/", label: "Beranda", end: true },
  { to: "/profil", label: "Profil" },
  { to: "/layanan", label: "Layanan" },
  { to: "/berita", label: "Berita" },
  { to: "/agenda", label: "Agenda" },
  { to: "/kontak", label: "Kontak" },
];

export default function Layout() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profil, setProfil] = useState(null);
  const [tautan, setTautan] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([apiFetch("/api/profil/"), apiFetch("/api/tautan/")]).then(
      ([profilRes, tautanRes]) => {
        if (!active) return;
        if (profilRes.status === "fulfilled") setProfil(profilRes.value);
        if (tautanRes.status === "fulfilled" && Array.isArray(tautanRes.value)) {
          setTautan(tautanRes.value);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const namaSingkat = profil?.nama_singkat || "SDIT Muh Al-Kautsar";
  const namaLengkap =
    profil?.nama || "SDIT Muhammadiyah Al-Kautsar Kartasura";

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link
            to="/"
            className="brand-link"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src="/logo-muhammadiyah.svg"
              alt="Logo Muhammadiyah"
              className="brand-logo"
              width="40"
              height="40"
            />
            <div className="brand-text">
              <span className="brand-title">{namaSingkat}</span>
              <span className="brand-sub">
                {profil?.organisasi_induk || "PCM Kartasura"}
              </span>
            </div>
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <nav className={`site-nav ${menuOpen ? "is-open" : ""}`}>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to={isAuthenticated ? "/kelola" : "/masuk"}
              className={({ isActive }) =>
                `nav-link nav-cta ${isActive ? "active" : ""}`
              }
              onClick={() => setMenuOpen(false)}
            >
              <Lock size={14} />
              {isAuthenticated ? "Dashboard" : "Pengurus"}
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet context={{ profil }} />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-col">
            <div className="footer-brand">
              <img
                src="/logo-muhammadiyah.svg"
                alt="Logo Muhammadiyah"
                width="36"
                height="36"
              />
              <div>
                <h3>{namaLengkap}</h3>
                <p className="footer-org">
                  {profil?.jenis || "AUM pendidikan"} ·{" "}
                  {profil?.organisasi_induk || "PCM Kartasura"}
                </p>
              </div>
            </div>
            <p className="footer-desc">
              {profil?.alamat ||
                "Jl. Cendana II RT 03/RW 03, Desa Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah 57169"}
            </p>
          </div>

          <div className="footer-col">
            <h4>Kontak Resmi</h4>
            <ul className="footer-list">
              <li>Telepon: {profil?.telepon || "Belum tersedia"}</li>
              <li>Email: {profil?.email || "Belum tersedia"}</li>
              <li>Jam Layanan: {profil?.jam_layanan || "Belum tersedia"}</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Tautan Terkait</h4>
            {tautan.length > 0 ? (
              <ul className="footer-list">
                {tautan.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-ext-link"
                    >
                      {item.nama} <ExternalLink size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="footer-muted">Tautan belum tersedia.</p>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container footer-legal">
            <p>
              Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis
              Framework, bukan website resmi {namaLengkap}.
            </p>
            <p>
              Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via{" "}
              <a
                href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg"
                target="_blank"
                rel="noopener noreferrer"
              >
                Wikimedia Commons
              </a>
              , lisensi CC BY-SA 4.0. Foto gedung &amp; fasilitas sekolah
              didokumentasikan langsung di lokasi tanpa menampilkan wajah siswa;
              ilustrasi sampul berita dibuat khusus untuk portal tugas kuliah
              (sumber lengkap di README repositori).
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
