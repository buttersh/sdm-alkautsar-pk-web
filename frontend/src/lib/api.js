const RAW_API_URL = (import.meta.env.VITE_API_URL || "").trim();
export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, "").replace(/\/api$/i, "");

const ACCESS_KEY = "sdm_access_token";
const REFRESH_KEY = "sdm_refresh_token";
const USER_KEY = "sdm_username";

export function getAccessToken() {
  return sessionStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return sessionStorage.getItem(REFRESH_KEY);
}

export function getStoredUsername() {
  return sessionStorage.getItem(USER_KEY) || "";
}

export function saveAuthTokens({ access, refresh, username }) {
  if (access) sessionStorage.setItem(ACCESS_KEY, access);
  if (refresh) sessionStorage.setItem(REFRESH_KEY, refresh);
  if (username !== undefined) sessionStorage.setItem(USER_KEY, username);
}

export function clearAuthTokens() {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function tryRefreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.access) {
      saveAuthTokens({ access: data.access });
      return data.access;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiFetch(path, options = {}) {
  if (!API_BASE_URL) {
    throw new ApiError(
      "Konfigurasi VITE_API_URL belum diatur di environment variable.",
      0
    );
  }

  const {
    method = "GET",
    body = undefined,
    auth = false,
    headers: customHeaders = {},
    _retried = false,
  } = options;

  const headers = { ...customHeaders };
  const isFormData = body instanceof FormData;

  if (body !== undefined && !isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau pastikan backend sedang berjalan.",
      0
    );
  }

  if (response.status === 401 && auth && !_retried) {
    const newAccess = await tryRefreshAccessToken();
    if (newAccess) {
      return apiFetch(path, { ...options, _retried: true });
    }
    clearAuthTokens();
    window.dispatchEvent(new Event("auth:expired"));
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const detail =
      (data && typeof data === "object" && (data.detail || data.message)) ||
      (response.status === 429
        ? "Terlalu banyak permintaan. Silakan coba lagi nanti."
        : response.status === 404
        ? "Data tidak ditemukan."
        : "Terjadi kesalahan saat memproses permintaan.");
    throw new ApiError(detail, response.status, data);
  }

  return data;
}

export function formatTanggal(isoString, withTime = false) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const opts = {
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  if (withTime) {
    opts.hour = "2-digit";
    opts.minute = "2-digit";
  }
  return new Intl.DateTimeFormat("id-ID", opts).format(date);
}