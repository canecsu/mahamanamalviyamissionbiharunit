const API_BASE = process.env.NODE_ENV === "production"
  ? "/api"
  : (process.env.REACT_APP_ADMIN_API_URL || "http://localhost:8000").replace(/\/$/, "");

export async function getPublic(type) {
  const res = await fetch(`${API_BASE}/${type}`);
  if (!res.ok) throw new Error(`Failed to load ${type}`);
  return res.json();
}

export async function getBlog(slug) {
  let cleanSlug;
  try { cleanSlug = decodeURIComponent(String(slug ?? "")).trim(); }
  catch { cleanSlug = String(slug ?? "").trim(); }
  if (!cleanSlug) throw new Error("Blog not found");
  const res = await fetch(`${API_BASE}/blogs/slug/${encodeURIComponent(cleanSlug)}`);
  if (!res.ok) throw new Error(res.status === 404 ? "Blog not found" : "Failed to load blog");
  return res.json();
}
