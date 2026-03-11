// Roulette Logic — Joulle Lunch Roulette

/**
 * Pick a random restaurant, avoiding repeating the previous pick
 * (unless the list has only one entry).
 *
 * @param {Array} restos - Array of restaurant objects
 * @param {number|null} previousIndex - Index of last picked restaurant
 * @returns {{ resto: object, index: number }}
 */
export function pickRandom(restos, previousIndex = null) {
    if (!restos || restos.length === 0) return null;
    if (restos.length === 1) return { resto: restos[0], index: 0 };

    let index;
    do {
        index = Math.floor(Math.random() * restos.length);
    } while (index === previousIndex);

    return { resto: restos[index], index };
}
