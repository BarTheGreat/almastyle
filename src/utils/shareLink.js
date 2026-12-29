// shareLink.js - Packs the whole room into the link itself (after the #), so sharing needs no server.
// Anyone can edit a link, so only known fields of the right type are read back.
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { DESIGN_THEMES } from '../data/themesData';

const NUMBERS = ['x', 'y', 'z', 'rotY', 'width', 'depth', 'height'];
const STRINGS = ['id', 'catalogId', 'name', 'type', 'category', 'color', 'frameColor', 'accentColor', 'mount', 'wall', 'attachedTo', 'broughtBy', 'owner'];
const BOOLEANS = ['movable', 'deletable', 'isPreOwned', 'lofted', 'surface'];
const KNOWN = new Set([...NUMBERS, ...STRINGS, ...BOOLEANS]);

const toBase64Url = text => btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = text => new TextDecoder().decode(Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

export function buildShareLink({ roomNumber, universityId, hallId, totalBudget, selectedThemeId, activeLayout, preOwnedItems, roomItems }) {
  const items = roomItems.map(item =>
    Object.fromEntries(Object.entries(item)
      .filter(([k, v]) => KNOWN.has(k) && v !== undefined && v !== null && v !== false)
      .map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 1000) / 1000 : v])));
  const plan = { v: 1, n: roomNumber, u: universityId, h: hallId, b: totalBudget, t: selectedThemeId, l: activeLayout, o: preOwnedItems.map(p => p.id), i: items };
  return `${window.location.href.split('#')[0]}#room=${toBase64Url(JSON.stringify(plan))}`;
}

export function readShareLink(hash = window.location.hash) {
  const packed = hash.match(/^#room=([\w-]+)$/)?.[1];
  if (!packed) return null;
  try {
    const plan = JSON.parse(fromBase64Url(packed));
    if (plan.v !== 1 || !Array.isArray(plan.i)) return null;
    const items = plan.i.slice(0, 80).map(raw => {
      const item = { deletable: false, movable: false, isPreOwned: false };
      NUMBERS.forEach(k => { if (Number.isFinite(raw[k])) item[k] = raw[k]; });
      STRINGS.forEach(k => { if (typeof raw[k] === 'string') item[k] = raw[k].slice(0, 120); });
      BOOLEANS.forEach(k => { if (raw[k] === true) item[k] = true; });
      return item;
    }).filter(item => item.id && item.type && NUMBERS.every(k => k === 'rotY' || Number.isFinite(item[k])))
      .map(item => ({ rotY: 0, ...item }))
      // Something to buy has to be a real product from the catalog
      .filter(item => !item.deletable || CATALOG_PRODUCTS.some(p => p.id === item.catalogId) || item.isPreOwned);
    if (!items.length) return null;
    const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
    return {
      roomNumber: text(plan.n, 40), universityId: text(plan.u, 40), hallId: text(plan.h, 40), activeLayout: text(plan.l, 40),
      totalBudget: Number.isFinite(plan.b) ? Math.max(0, Math.min(10000, plan.b)) : 800,
      selectedThemeId: DESIGN_THEMES.some(t => t.id === plan.t) ? plan.t : 'basic-room',
      ownedIds: Array.isArray(plan.o) ? plan.o.filter(x => typeof x === 'string') : [],
      items,
    };
  } catch {
    return null;
  }
}
