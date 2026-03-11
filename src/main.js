// Main Entry Point — Joulle Lunch Roulette
// Wires up data layer, routing, and spin interaction

import { loadRestos, getRestos } from './data.js';
import { pickRandom } from './roulette.js';

// ── State ──────────────────────────────────────────────────────
let previousIndex = null;
let isSpinning = false;

// ── DOM Refs ───────────────────────────────────────────────────
const btnSpin = document.getElementById('btn-spin');
const btnRespin = document.getElementById('btn-respin');
const slotReel = document.getElementById('slot-reel');
const slotMachine = document.getElementById('slot-machine');
const resultCard = document.getElementById('result-card');
const resultName = document.getElementById('result-name');
const resultLoc = document.getElementById('result-location');
const resultTags = document.getElementById('result-tags');
const resultDesc = document.getElementById('result-description');

// Nav & Screens
const navRoulette = document.getElementById('nav-roulette');
const navRestaurants = document.getElementById('nav-restaurants');
const screenRoulette = document.getElementById('screen-roulette');
const screenRestos = document.getElementById('screen-restaurants');

// ── Hash Routing ───────────────────────────────────────────────
function navigate(hash) {
    const route = hash || '#roulette';
    const isRestos = route === '#restaurants';

    screenRoulette.classList.toggle('hidden', isRestos);
    screenRestos.classList.toggle('hidden', !isRestos);

    navRoulette.classList.toggle('active', !isRestos);
    navRestaurants.classList.toggle('active', isRestos);

    // Update the address bar without a full reload
    if (window.location.hash !== route) {
        history.replaceState(null, '', route);
    }
}

window.addEventListener('hashchange', () => navigate(window.location.hash));
navRoulette.addEventListener('click', e => { e.preventDefault(); navigate('#roulette'); });
navRestaurants.addEventListener('click', e => { e.preventDefault(); navigate('#restaurants'); });

// ── Slot Machine Animation ─────────────────────────────────────
/**
 * Build a tall reel of shuffled restaurant name cards, then animate
 * scrolling down to the winning card at the bottom.
 */
function runSlotAnimation(winnerResto, allRestos, durationMs = 2200) {
    return new Promise(resolve => {
        // Build reel cards: random names (noise) + winner at the end
        const NOISE_COUNT = 14;
        const reel = [];

        // Shuffle-fill noise cards (wrap around allRestos)
        const shuffled = [...allRestos].sort(() => Math.random() - 0.5);
        for (let i = 0; i < NOISE_COUNT; i++) {
            reel.push(shuffled[i % shuffled.length]);
        }
        // Final card is the actual winner
        reel.push(winnerResto);

        const CARD_H = slotMachine.clientHeight; // e.g. 200px

        // Render cards into reel
        slotReel.innerHTML = reel
            .map(r => `
        <div class="slot-card">
          <div class="slot-card-name">${escapeHtml(r.name)}</div>
          <div class="slot-card-location">${escapeHtml(r.location)}</div>
        </div>
      `)
            .join('');

        // Total reel height — start from top (translateY = 0)
        // Target: scroll so the LAST card is centered
        const totalCards = reel.length;
        const totalHeight = totalCards * CARD_H;
        const endY = -(totalHeight - CARD_H); // pull reel up so last card shows

        // CSS custom property drives the keyframe
        slotReel.style.transform = 'translateY(0)';
        slotReel.style.transition = 'none';

        // Force reflow
        void slotReel.offsetHeight;

        // Animate with CSS transition (ease-out for natural deceleration)
        slotReel.style.transition = `transform ${durationMs}ms cubic-bezier(0.15, 0.85, 0.35, 1)`;
        slotReel.style.transform = `translateY(${endY}px)`;

        slotMachine.classList.add('spinning');

        setTimeout(() => {
            slotMachine.classList.remove('spinning');
            slotMachine.classList.add('winner');
            setTimeout(() => slotMachine.classList.remove('winner'), 1200);
            resolve();
        }, durationMs);
    });
}

// ── Result Card ────────────────────────────────────────────────
function showResult(resto) {
    resultName.textContent = resto.name;
    resultLoc.textContent = resto.location;
    resultDesc.textContent = resto.description;

    resultTags.innerHTML = (resto.tags || [])
        .map(t => `<span class="tag">${escapeHtml(t)}</span>`)
        .join('');

    resultCard.hidden = false;
}

function hideResult() {
    resultCard.hidden = true;
}

// ── Spin Handler ───────────────────────────────────────────────
async function spin() {
    if (isSpinning) return;
    const restos = getRestos();
    if (!restos.length) {
        alert('No restaurants found! Something went wrong loading the data.');
        return;
    }

    isSpinning = true;
    hideResult();

    btnSpin.disabled = true;
    btnSpin.classList.add('spinning');
    btnSpin.querySelector('.btn-spin-text').textContent = 'Spinning…';

    const { resto, index } = pickRandom(restos, previousIndex);
    previousIndex = index;

    await runSlotAnimation(resto, restos);

    showResult(resto);

    btnSpin.disabled = false;
    btnSpin.classList.remove('spinning');
    btnSpin.querySelector('.btn-spin-text').textContent = 'SPIN!';
    isSpinning = false;
}

btnSpin.addEventListener('click', spin);
btnRespin.addEventListener('click', spin);

// ── Init ───────────────────────────────────────────────────────
function resetReelToPlaceholder() {
    slotReel.innerHTML = `
    <div class="slot-placeholder">
      <span class="slot-icon">🎲</span>
      <span class="slot-hint">Hit spin to discover your lunch!</span>
    </div>
  `;
    slotReel.style.transform = '';
    slotReel.style.transition = '';
}

async function init() {
    try {
        await loadRestos();
    } catch (err) {
        console.error('Failed to load restaurants:', err);
    }
    resetReelToPlaceholder();
    navigate(window.location.hash || '#roulette');
}

// ── Helpers ────────────────────────────────────────────────────
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

init();
