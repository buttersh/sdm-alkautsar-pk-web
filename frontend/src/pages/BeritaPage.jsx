import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Calendar, Search, X } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

const PAGE_SIZE = 6;

export default function BeritaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = Number(searchParams.get("page") || "1");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const activeQuery = (
    searchParams.get("q") ??
    searchParams.get("search") ??
    ""
  ).trim();

  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    key: "",
    error: "",
    result: {
      count: 0,
      next: null,
      previous: null,
      results: [],
    },
  });

  const currentKey = `${page}:${activeQuery}:${reloadKey}`;
  const loading = state.key !== currentKey;
  const error = loading ? "" : state.error;
  const result = state.result;

  usePageMeta(
    activeQuery
      ? `Cari Berita: ${activeQuery}`
      : page > 1
      ? `Berita & Informasi (Halaman ${page})`
      : "Berita & Informasi",
    "Berita kegiatan, prestasi, dan pengumuman SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura."
  );

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (page > 1) qs.set("page", String(page));
    if (activeQuery) qs.set("search", activeQuery);
    const query = qs.toString() ? `?${qs.toString()}` : "";

    apiFetch(`/api/berita/${query}`)
      .then((data) => {
        if (!active) return;
        setState({
          key: currentKey,
          error: "",
          result: data,
        });
      })
      .catch((err) => {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          key: currentKey,
          error: err.message,
        }));
      });
    return () => {
      active = false;
    };
  }, [page, activeQuery, currentKey]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const trimmed = String(formData.get("q") || "").trim();
    const nextParams = {};
    if (trimmed) nextParams.q = trimmed;
    setSearchParams(nextParams);
  }

  function handleResetSearch() {
    setSearchParams({});
  }

  function goToPage(targetPage) {
    const nextParams = {};
    if (targetPage > 1) nextParams.page = String(targetPage);
    if (activeQuery) nextParams.q = activeQuery;
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const totalPages = Math.max(1, Math.ceil((result.count || 0) / PAGE_SIZE));

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Berita &amp; Pengumuman</h1>
          <p>
            Kabar terbaru seputar kegiatan pembelajaran, prestasi, dan informasi
            SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura.
          </p>
        </div>
      </section>

      <div className="container section">
        <form
          key={activeQuery}
          className="search-bar"
          onSubmit={handleSearchSubmit}
        >
          <input
            name="q"
            type="search"
            className="form-control"
            placeholder="Cari judul atau isi berita..."
            aria-label="Cari berita"
            defaultValue={activeQuery}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={16} /> Cari
          </button>
          {activeQuery && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleResetSearch}
            >
              <X size={16} /> Reset
            </button>
          )}
        </form>

        {activeQuery && !loading && !error && (
          <p style={{ color: "var(--text-muted)", marginBottom: "1.25rem" }}>
            Menampilkan <strong>{result.count}</strong> hasil untuk kata kunci{" "}
            <strong>&ldquo;{activeQuery}&rdquo;</strong>.
          </p>
        )}

        {loading ? (
          <LoadingState text="Memuat daftar berita..." />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => setReloadKey((k) => k + 1)}
          />
        ) : result.results.length === 0 ? (
          <div className="panel">
            {activeQuery
              ? "Tidak ditemukan berita yang sesuai dengan kata kunci tersebut."
              : "Belum ada berita yang diterbitkan."}
          </div>
        ) : (
          <>
            <div className="card-grid">
              {result.results.map((item) => (
                <article key={item.id} className="card">
                  <div className="card-img-wrap">
                    {item.gambar_sampul ? (
                      <img src={item.gambar_sampul} alt={item.judul} />
                    ) : (
                      <div className="card-img-fallback">Berita Sekolah</div>
                    )}
                  </div>
                  <div className="card-body">
                    <div className="card-meta">
                      <Calendar size={14} />
                      <span>{formatTanggal(item.tanggal_terbit)}</span>
                    </div>
                    <h2 className="card-title">
                      <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                    </h2>
                    <p className="card-text">{item.ringkasan}</p>
                    <Link
                      to={`/berita/${item.slug}`}
                      className="btn btn-outline btn-sm"
                    >
                      Baca Selengkapnya
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="pagination" aria-label="Navigasi halaman berita">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={!result.previous}
                  onClick={() => goToPage(page - 1)}
                >
                  Sebelumnya
                </button>
                <div className="page-numbers">
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        className={`btn btn-sm ${
                          num === page ? "btn-primary" : "btn-outline"
                        }`}
                        aria-current={num === page ? "page" : undefined}
                        onClick={() => goToPage(num)}
                      >
                        {num}
                      </button>
                    )
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={!result.next}
                  onClick={() => goToPage(page + 1)}
                >
                  Berikutnya
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </>
  );
}
