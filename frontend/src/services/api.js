const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const headers = {
    ...(isForm ? {} : { 'Content-Type': 'application/json' }),
    ...(localStorage.getItem('token') ? { Authorization: 'Bearer ' + localStorage.getItem('token') } : {}),
    ...options.headers,
  };
  const res = await fetch(BASE + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && !data.detail) {
    return { error: 'http_error', status: res.status, detail: `Request failed (${res.status})` };
  }
  return data;
}

export const API_BASE = BASE;
