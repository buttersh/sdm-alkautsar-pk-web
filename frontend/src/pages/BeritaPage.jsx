import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Calendar, Search, X } from "lucide-react";
import { apiFetch, formatTanggal } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StatusBox";

const PAGE_SIZE = 6;

export default function BeritaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") || "1");
  const activeSearch = searchParams.get("search") || "";

  const [keyword, setKeyword] = useState(activeSearch);
  const [result, setResult] = useState({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  usePageMeta(
    "Berita & Informasi",
    "Berita kegiatan, prestasi, dan pengumuman resmi SD Muhammadiyah Al Kautsar PK Kartasura."
  );

  useEffect(() => {
    setKeyword(activeSearch);
  }, [activeSearch]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (page > 1) qs.set("page", String(page));
      if (activeSearch) qs.set("search", activeSearch);
      const query = qs.toString() ? `?${qs.toString()}` : "";
      const data = await apiFetch(`/api/berita/${query}`);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, activeSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = keyword.trim();
    const nextParams = {};
    if (trimmed) nextParams.search = trimmed;
    setSearchParams(nextParams);
  }

  function handleResetSearch() {
    setKeyword("");
    setSearchParams({});
  }

  function goToPage(targetPage) {
    const nextParams = {};
    if (activeSearch) nextParams.search = activeSearch;
    if (targetPage > 1) nextParams.page = String(targetPage);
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
            resmi sekolah.
          </p>
        </div>
      </section>

      <div className="container section">
        <form className="search-bar" onSubmit={handleSearchSubmit}>
          <input
            type="search"
            className="form-control"
            placeholder="Cari judul atau isi berita..."
            aria-label="Cari berita"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={16} /> Cari
          </button>
          {activeSearch && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleResetSearch}
            >
              <X size={16} /> Reset
            </button>
          )}
        </form>

        {activeSearch && !loading && !error && (
          <p style={{ color: "var(--text-muted)", marginBottom: "1.25rem" }}>
            Menampilkan <strong>{result.count}</strong> hasil untuk kata kunci{" "}
            <strong>&ldquo;{activeSearch}&rdquo;</strong>.
          </p>
        )}

        {loading ? (
          <LoadingState text="Memuat daftar berita..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : result.results.length === 0 ? (
          <div className="panel">
            {activeSearch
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
                <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                  Halaman <strong>{page}</strong> dari{" "}
                  <strong>{totalPages}</strong>
                </span>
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