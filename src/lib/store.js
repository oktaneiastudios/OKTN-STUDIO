// OKTN — local-first data layer.
// Albums, frames (with blobs), feedback and meta live in IndexedDB; the in-memory mirror
// keeps every view synchronous. If IndexedDB is blocked the app still works for
// the session and says so.

import { SEED_ALBUMS } from '../data/seed-albums.js';
import { uid } from './util.js';

const DB_NAME = 'oktn-db';
const LEGACY_DB_NAME = 'proof-db'; // pre-rebrand name; imported once if found
const DB_VERSION = 1;

const S = {
  albums: [],
  frames: [],
  meta: new Map(),
  persistent: false,
};
const blobUrls = new Map();

let db = null;

/* ---- IndexedDB plumbing ------------------------------------------------ */
function reqP(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Transaction failed'));
    tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
  });
}
function openDB() {
  return new Promise((resolve, reject) => {
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      reject(err);
      return;
    }
    request.onupgradeneeded = () => {
      const d = request.result;
      if (!d.objectStoreNames.contains('albums')) d.createObjectStore('albums', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('frames')) {
        const fs = d.createObjectStore('frames', { keyPath: 'id' });
        fs.createIndex('albumId', 'albumId', { unique: false });
      }
      if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('IndexedDB blocked by another tab'));
  });
}

/* ---- Seed (sample) albums ---------------------------------------------- */
export function buildSeedRecords() {
  const albums = [];
  const frames = [];
  for (const s of SEED_ALBUMS) {
    const shootTs = Date.parse(`${s.date}T18:00:00`);
    const createdAt = Number.isFinite(shootTs) ? shootTs + 3600_000 : Date.now();
    const fIds = s.picks.map((_, i) => `${s.id}-f${String(i + 1).padStart(2, '0')}`);
    albums.push({
      id: s.id,
      title: s.title,
      category: s.category,
      date: s.date,
      location: s.location,
      client: s.client,
      gear: s.gear,
      layout: s.layout,
      status: s.status,
      note: s.journal,
      seed: true,
      coverFrameId: fIds[s.coverIndex] ?? fIds[0] ?? null,
      createdAt,
      updatedAt: createdAt,
    });
    s.picks.forEach((p, i) => {
      frames.push({
        id: fIds[i],
        albumId: s.id,
        name: p.name,
        caption: p.caption || '',
        story: p.story || '',
        kind: 'seed',
        src: `assets/seed/${p.id}-800.jpg`,
        srcLarge: `assets/seed/${p.id}-1600.jpg`,
        width: p.w,
        height: p.h,
        order: i,
      });
    });
  }
  return { albums, frames };
}

export async function restoreSampleAlbums() {
  const { albums, frames } = buildSeedRecords();
  const haveAlbums = new Set(S.albums.map((a) => a.id));
  const haveFrames = new Set(S.frames.map((f) => f.id));
  const addAlbums = albums.filter((a) => !haveAlbums.has(a.id));
  const addFrames = frames.filter((f) => !haveFrames.has(f.id));
  if (db && (addAlbums.length || addFrames.length)) {
    const tx = db.transaction(['albums', 'frames', 'meta'], 'readwrite');
    addAlbums.forEach((a) => tx.objectStore('albums').put(a));
    addFrames.forEach((f) => tx.objectStore('frames').put(f));
    tx.objectStore('meta').put({ key: 'seeded', value: Date.now() });
    await txDone(tx);
  }
  S.meta.set('seeded', Date.now());
  S.albums.push(...addAlbums);
  S.frames.push(...addFrames);
  return { albums: addAlbums.length, frames: addFrames.length };
}

export async function removeSampleAlbums() {
  const ids = new Set(S.albums.filter((a) => a.seed).map((a) => a.id));
  if (!ids.size) return 0;
  const frameIds = S.frames.filter((f) => ids.has(f.albumId)).map((f) => f.id);
  if (db) {
    const tx = db.transaction(['albums', 'frames'], 'readwrite');
    const as = tx.objectStore('albums');
    const fs = tx.objectStore('frames');
    ids.forEach((id) => as.delete(id));
    frameIds.forEach((id) => fs.delete(id));
    await txDone(tx);
  }
  S.albums = S.albums.filter((a) => !ids.has(a.id));
  S.frames = S.frames.filter((f) => !ids.has(f.albumId));
  frameIds.forEach(revokeFrameUrl);
  return ids.size;
}

/* ---- URLs --------------------------------------------------------------- */
function revokeFrameUrl(frameId) {
  const url = blobUrls.get(frameId);
  if (url) {
    URL.revokeObjectURL(url);
    blobUrls.delete(frameId);
  }
}
/** Light preview for cards and grids (seed: local 800px jpg, upload: JPEG data URL). */
export function thumbUrl(frame) {
  if (!frame) return '';
  return frame.kind === 'seed' ? frame.src : frame.thumb || '';
}
/** Full-resolution URL for the presentation view. */
export function fullUrl(frame) {
  if (!frame) return '';
  if (frame.kind === 'seed') return frame.srcLarge || frame.src;
  let url = blobUrls.get(frame.id);
  if (!url && frame.blob) {
    url = URL.createObjectURL(frame.blob);
    blobUrls.set(frame.id, url);
  }
  return url || frame.thumb || '';
}

/* ---- Reads --------------------------------------------------------------- */
export function getAlbums() {
  return [...S.albums].sort((a, b) => b.createdAt - a.createdAt);
}
export function getAlbum(id) {
  return S.albums.find((a) => a.id === id) || null;
}
export function getFrame(id) {
  return S.frames.find((f) => f.id === id) || null;
}
export function getFrames(albumId) {
  return S.frames.filter((f) => f.albumId === albumId).sort((a, b) => a.order - b.order);
}
export function getCoverFrame(album) {
  const frames = getFrames(album.id);
  return frames.find((f) => f.id === album.coverFrameId) || frames[0] || null;
}
export function getSeedCount() {
  return S.albums.filter((a) => a.seed).length;
}
export function getStats() {
  const total = S.albums.length;
  const published = S.albums.filter((a) => a.status === 'published').length;
  const drafts = total - published;
  const frames = S.frames.length;
  const uploadFrames = S.frames.filter((f) => f.kind === 'upload');
  const uploadBytes = uploadFrames.reduce((n, f) => n + (f.blob?.size || 0), 0);
  const byCategory = {};
  for (const a of S.albums) byCategory[a.category] = (byCategory[a.category] || 0) + 1;
  return { total, published, drafts, frames, uploadFrames: uploadFrames.length, uploadBytes, byCategory, seed: S.albums.filter((a) => a.seed).length };
}

/**
 * Frames archived per month for the last `months` months, counting every album
 * (drafts included) under its shoot date. If the archive has no shoot inside
 * that window, the window slides back so the most recent shoot stays visible.
 */
export function getMonthlyActivity(months = 8, now = new Date()) {
  const buckets = [];
  const makeBucket = (y, m) => {
    const next = new Date(y, m + 1, 1);
    const start = new Date(y, m, 1);
    let frames = 0;
    let albums = 0;
    for (const a of S.albums) {
      const d = /^(\d{4})-(\d{2})/.exec(a.date || '');
      if (!d) continue;
      if (Number(d[1]) === y && Number(d[2]) - 1 === m) {
        albums += 1;
        frames += S.frames.filter((f) => f.albumId === a.id).length;
      }
    }
    return { y, m, label: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][m], frames, albums, start: start.getTime(), end: next.getTime() };
  };
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push(makeBucket(d.getFullYear(), d.getMonth()));
  }
  if (buckets.every((b) => b.frames === 0) && S.albums.length) {
    // slide the window to end at the latest shoot month instead
    let latest = null;
    for (const a of S.albums) {
      const d = /^(\d{4})-(\d{2})/.exec(a.date || '');
      if (!d) continue;
      const t = new Date(Number(d[1]), Number(d[2]) - 1, 1).getTime();
      if (!latest || t > latest.t) latest = { t, y: Number(d[1]), m: Number(d[2]) - 1 };
    }
    if (latest) {
      buckets.length = 0;
      for (let i = months - 1; i >= 0; i--) buckets.push(makeBucket(latest.y, latest.m - i));
    }
  }
  return buckets;
}

/* ---- Writes -------------------------------------------------------------- */
/**
 * Single commit path for creating and editing albums.
 * @param {object} input
 * @param {string} [input.id]          album id (generated when isNew)
 * @param {boolean} input.isNew
 * @param {object} input.fields        title, category, date, location, client, gear, layout, note, status
 * @param {string|null} input.coverRef frame id, or pending key, or null
 * @param {string[]} input.order       frame ids / pending keys in display order
 * @param {object[]} [input.pendingAdds] [{ key, file, name, width, height, thumb }]
 * @param {Object<string,{caption?:string,story?:string}>} [input.framesMeta] per-ref caption + story
 * @param {string[]} [input.removeIds]  existing frame ids to delete
 */
export async function saveAlbumBundle({ id, isNew = false, fields, coverRef = null, order = [], pendingAdds = [], framesMeta = {}, removeIds = [] }) {
  const existing = isNew ? null : getAlbum(id);
  if (!isNew && !existing) throw new Error('Album not found');
  const albumId = isNew ? id || uid('alb') : id;
  const now = Date.now();

  const idMap = new Map();
  const newFrames = pendingAdds.map((p) => {
    const fid = uid('frm');
    idMap.set(p.key, fid);
    const meta = framesMeta[p.key] || {};
    return {
      id: fid,
      albumId,
      name: p.name,
      caption: meta.caption || '',
      story: meta.story || '',
      kind: 'upload',
      blob: p.file,
      thumb: p.thumb,
      width: p.width,
      height: p.height,
      order: 0,
    };
  });

  const resolvedOrder = order.map((ref) => idMap.get(ref) || ref);
  const existingFrames = isNew ? [] : getFrames(albumId);
  const existingById = new Map(existingFrames.map((f) => [f.id, f]));
  const newById = new Map(newFrames.map((f) => [f.id, f]));

  const writes = [];
  resolvedOrder.forEach((fid, idx) => {
    const ex = existingById.get(fid);
    if (ex) {
      const meta = framesMeta[fid] || {};
      const caption = typeof meta.caption === 'string' ? meta.caption : ex.caption || '';
      const story = typeof meta.story === 'string' ? meta.story : ex.story || '';
      if (ex.order !== idx || (ex.caption || '') !== caption || (ex.story || '') !== story) {
        writes.push({ ...ex, order: idx, caption, story });
      }
    } else {
      const nf = newById.get(fid);
      if (nf) {
        nf.order = idx;
        writes.push(nf);
      }
    }
  });
  // Safety: any pending frame missing from the order list is appended.
  newFrames.forEach((nf) => {
    if (!resolvedOrder.includes(nf.id)) {
      nf.order = resolvedOrder.length + writes.filter((w) => newById.has(w.id)).length;
      writes.push(nf);
    }
  });

  const finalCover = (coverRef && (idMap.get(coverRef) || coverRef)) || resolvedOrder[0] || null;
  const removed = removeIds.filter((fid) => existingById.has(fid));

  const album = isNew
    ? { id: albumId, ...fields, seed: false, coverFrameId: finalCover, createdAt: now, updatedAt: now }
    : { ...existing, ...fields, seed: Boolean(existing.seed), coverFrameId: finalCover, updatedAt: now };

  if (db) {
    const tx = db.transaction(['albums', 'frames'], 'readwrite');
    tx.objectStore('albums').put(album);
    const fstore = tx.objectStore('frames');
    writes.forEach((w) => fstore.put(w));
    removed.forEach((fid) => fstore.delete(fid));
    await txDone(tx);
  }

  // Commit to the in-memory mirror only after the transaction succeeded.
  const removedSet = new Set(removed);
  S.frames = S.frames.filter((f) => !(removedSet.has(f.id) && f.albumId === albumId));
  writes.forEach((w) => {
    const i = S.frames.findIndex((f) => f.id === w.id);
    if (i >= 0) S.frames[i] = w;
    else S.frames.push(w);
  });
  if (isNew) S.albums.push(album);
  else {
    const i = S.albums.findIndex((a) => a.id === albumId);
    if (i >= 0) S.albums[i] = album;
  }
  removed.forEach(revokeFrameUrl);
  return album;
}

export async function deleteAlbum(id) {
  const album = getAlbum(id);
  if (!album) return;
  const frameIds = S.frames.filter((f) => f.albumId === id).map((f) => f.id);
  if (db) {
    const tx = db.transaction(['albums', 'frames'], 'readwrite');
    tx.objectStore('albums').delete(id);
    const fstore = tx.objectStore('frames');
    frameIds.forEach((fid) => fstore.delete(fid));
    await txDone(tx);
  }
  S.albums = S.albums.filter((a) => a.id !== id);
  S.frames = S.frames.filter((f) => f.albumId !== id);
  frameIds.forEach(revokeFrameUrl);
}

export async function setAlbumStatus(id, status) {
  const album = getAlbum(id);
  if (!album) return null;
  const next = { ...album, status, updatedAt: Date.now() };
  if (db) {
    const tx = db.transaction(['albums'], 'readwrite');
    tx.objectStore('albums').put(next);
    await txDone(tx);
  }
  const i = S.albums.findIndex((a) => a.id === id);
  if (i >= 0) S.albums[i] = next;
  return next;
}

/* ---- Feedback (early access: local only; no seeded entries) ---------------
   When SITE.feedbackEndpoint is configured the form POSTs there too, but the
   browser copy always lives in this IndexedDB 'meta.feedback' list. */
export function getFeedback() {
  const mine = Array.isArray(S.meta.get('feedback')) ? S.meta.get('feedback') : [];
  return [...mine].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}
export async function addFeedback({ name = '', role = '', rating = 0, comment = '' }) {
  const text = String(comment || '').trim();
  const score = Number(rating);
  if (!text) throw new Error('Write a short comment first');
  if (!Number.isInteger(score) || score < 1 || score > 5) throw new Error('Pick a rating from 1 to 5 stars');
  const entry = {
    id: uid('fb'),
    name: String(name || '').trim().slice(0, 40) || 'Anonymous',
    role: String(role || '').trim().slice(0, 40),
    rating: score,
    comment: text.slice(0, 600),
    createdAt: new Date().toISOString(),
  };
  const mine = Array.isArray(S.meta.get('feedback')) ? S.meta.get('feedback') : [];
  const next = [...mine, entry];
  if (db) {
    const tx = db.transaction(['meta'], 'readwrite');
    tx.objectStore('meta').put({ key: 'feedback', value: next });
    await txDone(tx);
  }
  S.meta.set('feedback', next);
  return entry;
}
export async function deleteFeedback(entryId) {
  const mine = Array.isArray(S.meta.get('feedback')) ? S.meta.get('feedback') : [];
  const next = mine.filter((f) => f.id !== entryId);
  if (db) {
    const tx = db.transaction(['meta'], 'readwrite');
    tx.objectStore('meta').put({ key: 'feedback', value: next });
    await txDone(tx);
  }
  S.meta.set('feedback', next);
}

async function loadSnapshot() {
  const tx = db.transaction(['albums', 'frames', 'meta'], 'readonly');
  const [albums, frames, meta] = await Promise.all([
    reqP(tx.objectStore('albums').getAll()),
    reqP(tx.objectStore('frames').getAll()),
    reqP(tx.objectStore('meta').getAll()),
  ]);
  S.albums = albums;
  S.frames = frames.sort((a, b) => a.order - b.order);
  S.meta = new Map(meta.map((m) => [m.key, m.value]));
}

/** One-time import of a pre-OKTN 'proof-db' archive into 'oktn-db' (legacy DB left untouched). */
async function migrateLegacyDB() {
  const readLegacy = (d, name) =>
    new Promise((resolve) => {
      if (!d.objectStoreNames.contains(name)) return resolve([]);
      const req = d.transaction(name, 'readonly').objectStore(name).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  const legacy = await new Promise((resolve) => {
    let settled = false;
    let req;
    try {
      req = indexedDB.open(LEGACY_DB_NAME);
    } catch {
      return resolve(null);
    }
    req.onupgradeneeded = () => {
      settled = true;
      try {
        req.transaction.abort();
      } catch {}
      resolve(null);
    };
    req.onsuccess = () => {
      if (settled) return;
      settled = true;
      resolve(req.result);
    };
    req.onerror = req.onblocked = () => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    };
  });
  if (!legacy) return false;
  let changed = false;
  try {
    const [albums, frames, meta] = await Promise.all([
      readLegacy(legacy, 'albums'),
      readLegacy(legacy, 'frames'),
      readLegacy(legacy, 'meta'),
    ]);
    if (albums.length) {
      const tx = db.transaction(['albums', 'frames', 'meta'], 'readwrite');
      albums.forEach((a) => tx.objectStore('albums').put(a));
      frames.forEach((f) => tx.objectStore('frames').put(f));
      meta.filter((m) => m.key !== 'seedCopy').forEach((m) => tx.objectStore('meta').put(m));
      tx.objectStore('meta').put({ key: 'migratedFromProof', value: Date.now() });
      await txDone(tx);
      changed = true;
    }
  } finally {
    legacy.close();
  }
  return changed;
}

/* ---- Init ---------------------------------------------------------------- */
let initPromise = null;
export function initStore() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      db = await openDB();
      S.persistent = true;
    } catch (err) {
      console.warn('[OKTN] IndexedDB unavailable — running in memory only.', err);
      db = null;
      S.persistent = false;
    }
    if (db) {
      await loadSnapshot();
      if (!S.meta.get('seeded') && !S.meta.get('migratedFromProof')) {
        try {
          if (await migrateLegacyDB()) await loadSnapshot();
        } catch (err) {
          console.warn('[OKTN] Could not import the pre-rebrand archive.', err);
        }
      }
    }
    if (!S.meta.get('seeded')) {
      try {
        await restoreSampleAlbums();
      } catch (err) {
        console.warn('[OKTN] Could not seed sample albums.', err);
      }
    }
    await hydrateSeedCopy();
    return store;
  })();
  return initPromise;
}

/** Backfill sample captions + stories onto seed frames saved before copy existed.
 *  Runs once per browser (meta 'seedCopy'); frames that already carry copy are untouched. */
const SEED_COPY_REV = 2;
async function hydrateSeedCopy() {
  if (Number(S.meta.get('seedCopy')) >= SEED_COPY_REV) return;
  const dirty = [];
  for (const f of S.frames) {
    if (f.kind !== 'seed') continue;
    const m = /-f(\d+)$/.exec(f.id || '');
    const seed = SEED_ALBUMS.find((a) => a.id === f.albumId);
    const pick = seed && m ? seed.picks[Number(m[1]) - 1] : null;
    if (!pick) continue;
    const cap = f.caption ?? '';
    const story = f.story ?? '';
    const caption = cap || pick.caption || '';
    const nextStory = story || pick.story || '';
    if (caption !== cap || nextStory !== story) dirty.push({ ...f, caption, story: nextStory });
  }
  if (db) {
    try {
      const tx = db.transaction(['frames', 'meta'], 'readwrite');
      const fs = tx.objectStore('frames');
      dirty.forEach((f) => fs.put(f));
      tx.objectStore('meta').put({ key: 'seedCopy', value: SEED_COPY_REV });
      await txDone(tx);
    } catch (err) {
      console.warn('[OKTN] Could not save sample captions.', err);
    }
  }
  S.meta.set('seedCopy', SEED_COPY_REV);
  dirty.forEach((d) => {
    const i = S.frames.findIndex((f) => f.id === d.id);
    if (i >= 0) S.frames[i] = d;
  });
}

export const store = {
  init: initStore,
  isPersistent: () => S.persistent,
  getAlbums,
  getAlbum,
  getFrame,
  getFrames,
  getCoverFrame,
  getStats,
  getMonthlyActivity,
  getSeedCount,
  saveAlbumBundle,
  deleteAlbum,
  setAlbumStatus,
  restoreSampleAlbums,
  removeSampleAlbums,
  getFeedback,
  addFeedback,
  deleteFeedback,
  thumbUrl,
  fullUrl,
};
