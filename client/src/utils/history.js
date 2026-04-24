// Thin wrapper around localStorage for segment history.
// Audio blobs are stored as base64 data URLs so they survive reloads.

const KEY = "mp3seg:history";
const MAX_ITEMS = 25;

export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // QuotaExceeded — drop oldest until it fits.
    try {
      localStorage.setItem(KEY, JSON.stringify(items.slice(0, Math.floor(MAX_ITEMS / 2))));
    } catch {
      /* give up */
    }
  }
}

export function addHistoryItem(item) {
  const items = loadHistory();
  items.unshift(item);
  saveHistory(items);
  return items;
}

export function deleteHistoryItem(id) {
  const items = loadHistory().filter((i) => i.id !== id);
  saveHistory(items);
  return items;
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
