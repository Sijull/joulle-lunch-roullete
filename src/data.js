// Data Layer — Joulle Lunch Roulette
// Handles localStorage persistence and resto.json seeding

const STORAGE_KEY = 'joulle_restos';
let _cache = null;

/**
 * Load restaurants: from localStorage if available, else seed from /resto.json
 */
export async function loadRestos() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            _cache = JSON.parse(stored);
            return _cache;
        } catch {
            // corrupted — fall through to seed
        }
    }
    // Seed from bundled JSON
    const res = await fetch('/resto.json');
    const data = await res.json();
    _cache = data;
    saveRestos(_cache);
    return _cache;
}

/**
 * Persist current list to localStorage
 */
export function saveRestos(list) {
    _cache = list;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/**
 * Return in-memory cache (must call loadRestos first)
 */
export function getRestos() {
    return _cache ?? [];
}
