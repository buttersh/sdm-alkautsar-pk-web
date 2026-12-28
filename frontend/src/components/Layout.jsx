import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Clock,
  ExternalLink,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { splitTautan } from "../lib/socialLinks";
import { useAuth } from "../context/useAuth";
import SocialIcon from "./SocialIcon";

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
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profil, setProfil] = useState(null);
  const [tautan, setTautan] = useState([]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    profil?.nama || "SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura";
  const { socialLinks, orgLinks } = splitTautan(tautan);

  return (
    <div className="site-shell">
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="container header-inner">
          <Link
            to="/"
            className="brand-link"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src="/logo-sekolah.png"
              alt="Logo SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura"
              className="brand-logo"
              width="42"
              height="42"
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
        <Outlet context={{ profil, tautan }} />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-col footer-col-brand">
            <div className="footer-brand">
              <img
                src="/logo-sekolah.png"
                alt="Logo SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura"
                width="46"
                height="46"
                className="footer-school-logo"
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
              <MapPin size={14} className="footer-inline-icon" />
              <span>
                {profil?.alamat ||
                  "Jl. Cendana II RT 03/RW 03, Desa Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah 57169"}
              </span>
            </p>

            {socialLinks.length > 0 && (
              <div className="footer-social-wrap">
                <span className="footer-social-label">Media Sosial Resmi</span>
                <div className="footer-social-grid">
                  {socialLinks.map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-social-btn"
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

          <div className="footer-col">
            <h4>Kontak Resmi</h4>
            <ul className="footer-contact-list">
              <li>
                <Phone size={15} />
                <div>
                  <span className="footer-contact-label">Telepon Kantor</span>
                  <span>{profil?.telepon || "Belum tersedia"}</span>
                </div>
              </li>
              <li>
                <Mail size={15} />
                <div>
                  <span className="footer-contact-label">Email Resmi</span>
                  <span>{profil?.email || "Belum tersedia"}</span>
                </div>
              </li>
              <li>
                <Clock size={15} />
                <div>
                  <span className="footer-contact-label">Jam Layanan</span>
                  <span className="multiline-text">
                    {profil?.jam_layanan || "Belum tersedia"}
                  </span>
                </div>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Tautan Terkait</h4>
            {orgLinks.length > 0 ? (
              <ul className="footer-list">
                {orgLinks.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-ext-link"
                    >
                      <span>{item.nama}</span>
                      <ExternalLink size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="footer-muted">Tautan belum tersedia.</p>
            )}
          </div>

          <div className="footer-col">
            <h4>Naungan Persyarikatan</h4>
            <div className="footer-muh-card">
              <img
                src="/logo-muhammadiyah.svg"
                alt="Logo Muhammadiyah"
                width="54"
                height="54"
                className="footer-muh-logo"
              />
              <div>
                <strong>Amal Usaha Muhammadiyah</strong>
                <p>
                  Binaan{" "}
                  {profil?.organisasi_induk ||
                    "PCM Kartasura / PDM Kab. Sukoharjo"}
                </p>
                <a
                  href="https://muhammadiyah.or.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-ext-link"
                >
                  muhammadiyah.or.id <ExternalLink size={12} />
                </a>
              </div>
            </div>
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
              , lisensi CC BY-SA 4.0. Logo sekolah digunakan atas persetujuan
              pihak sekolah. Foto gedung &amp; fasilitas didokumentasikan
              langsung di lokasi tanpa menampilkan wajah siswa; ilustrasi sampul
              berita dibuat khusus untuk portal tugas kuliah.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
