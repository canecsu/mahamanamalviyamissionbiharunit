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
  if (res.ok) return res.json();
  if (res.status !== 404) throw new Error("Failed to load blog");
  if (/^\d+$/.test(cleanSlug)) {
    const byId = await fetch(`${API_BASE}/blogs/${cleanSlug}`);
    if (byId.ok) return byId.json();
  }
  // Older records can contain whitespace in slug. The public list already
  // filters unpublished posts, so this also works before the API redeploys.
  const posts = await getPublic("blogs");
  const match = posts.find((post) => String(post.slug || "").trim() === cleanSlug || (/^\d+$/.test(cleanSlug) && String(post.id) === cleanSlug));
  if (match) return match;
  throw new Error("Blog not found");
}
