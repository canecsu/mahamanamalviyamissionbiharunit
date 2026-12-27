const CHOICE_KEY = 'mmm_visitor_choice';
const ID_KEY = 'mmm_visitor_id';
const MARKETING_KEY = 'mmm_marketing_consent';
const SENT_KEY = 'mmm_visitor_sent_for_load';
const API_BASE = process.env.NODE_ENV === 'production'
  ? '/api'
  : (process.env.REACT_APP_ADMIN_API_URL || 'http://localhost:8000').replace(/\/$/, '');

function newVisitorId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const LOAD_ID = newVisitorId();
let visitInFlight = null;

export const getVisitorChoice = () => localStorage.getItem(CHOICE_KEY);
export const getMarketingChoice = () => localStorage.getItem(MARKETING_KEY) === 'yes';
export const getConsentedVisitorId = () => getVisitorChoice() === 'yes' ? localStorage.getItem(ID_KEY) : null;
export const hasPendingWithdrawal = () => getVisitorChoice() === 'no' && !!localStorage.getItem(ID_KEY);

function deviceType() {
  const agent = navigator.userAgent || '';
  if (/iPad|Tablet/i.test(agent) || (/Macintosh/i.test(agent) && navigator.maxTouchPoints > 1)) return 'tablet';
  if (/Android/i.test(agent) && !/Mobile/i.test(agent)) return 'tablet';
  if (/Mobi|iPhone|iPod|Android/i.test(agent)) return 'mobile';
  return 'computer';
}

export async function recordConsentedVisit(force = false) {
  if (getVisitorChoice() !== 'yes') return;
  if (visitInFlight) await visitInFlight;
  const countVisit = sessionStorage.getItem(SENT_KEY) !== LOAD_ID;
  if (!force && !countVisit) return;
  let visitorId = localStorage.getItem(ID_KEY);
  if (!visitorId) {
    visitorId = newVisitorId();
    localStorage.setItem(ID_KEY, visitorId);
  }
  const token = localStorage.getItem('access_token');
  const task = (async () => {
    const response = await fetch(`${API_BASE}/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        visitor_id: visitorId,
        device_type: deviceType(),
        marketing_consent: getMarketingChoice(),
        analytics_consent: true,
        count_visit: countVisit
      })
    });
    if (!response.ok) throw new Error('Visit could not be saved');
    sessionStorage.setItem(SENT_KEY, LOAD_ID);
  })();
  visitInFlight = task;
  try { await task; } finally { if (visitInFlight === task) visitInFlight = null; }
}

export function allowVisitorTracking(marketing) {
  localStorage.setItem(CHOICE_KEY, 'yes');
  localStorage.setItem(MARKETING_KEY, marketing ? 'yes' : 'no');
  return recordConsentedVisit(true);
}

export async function declineVisitorTracking() {
  const visitorId = localStorage.getItem(ID_KEY);
  localStorage.setItem(CHOICE_KEY, 'no');
  localStorage.setItem(MARKETING_KEY, 'no');
  if (visitInFlight) {
    try { await visitInFlight; } catch (_error) {}
  }
  if (visitorId) {
    const response = await fetch(`${API_BASE}/analytics/withdraw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitor_id: visitorId })
    });
    if (!response.ok) throw new Error('Could not remove visitor record');
  }
  localStorage.removeItem(ID_KEY);
  sessionStorage.removeItem(SENT_KEY);
}
