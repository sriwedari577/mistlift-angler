// shop.js — sell the day's catch and buy gear that changes the next cast.
import { GEAR_SHELVES } from './gear.js';
import { dayWorthCoins } from './state.js';
export function sellAllCatch(state) {
  // Sold fish stay in the day's log (marked sold) so the logbook still
  // shows what the day was worth after the sale.
  let total = 0;
  for (const c of state.caught) if (!c.sold) { c.sold = true; total += c.coins; }
  state.coins += total; state.soldToday += total;
  return total;
}
export function unsoldCoins(state) {
  return state.caught.reduce((s, c) => s + (c.sold ? 0 : c.coins), 0);
}
export function buyOrEquip(state, shelfKey, itemIdx) {
  const shelf = GEAR_SHELVES.find((s) => s.key === shelfKey);
  const item = shelf.items[itemIdx];
  if (state.owned[shelfKey][itemIdx]) { state.gear[shelfKey] = itemIdx; return 'equipped'; }
  if (state.coins < item.price) return 'denied';
  state.coins -= item.price;
  state.owned[shelfKey][itemIdx] = true;
  state.gear[shelfKey] = itemIdx;
  return 'bought';
}
export function startNextDay(state) {
  state.day++;
  state.castsLeft = 10;
  state.caught = []; state.soldToday = 0;
  state.goalCoins = 150 + (state.day - 1) * 90;
  state.mode = 'ready';
}
export function goalMet(state) { return dayWorthCoins(state) >= state.goalCoins; }
