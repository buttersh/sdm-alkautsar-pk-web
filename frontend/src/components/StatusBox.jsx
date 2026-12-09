import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

export function LoadingState({ text = "Memuat data..." }) {
  return (
    <div className="status-box status-loading" role="status" aria-live="polite">
      <Loader2 className="spin-icon" size={24} />
      <p>{text}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="status-box status-error" role="alert">
      <AlertCircle size={26} />
      <div>
        <strong>Gagal memuat data</strong>
        <p>{message || "Terjadi gangguan saat menghubungi server."}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-outline" onClick={onRetry}>
          <RefreshCw size={15} /> Coba Lagi
        </button>
      )}
    </div>
  );
}