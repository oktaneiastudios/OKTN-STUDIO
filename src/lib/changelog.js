// OKTN — tiny parser for the plain-text CHANGELOG.txt at the repo root.
// CHANGELOG.txt is PUBLIC: curated, visitor-facing milestones only — no file
// names, code identifiers, tokens or engineering notes (those go in the
// gitignored DEVLOG.md). Keep bullets plain text: the site escapes them as-is.
// Format:
//   [0.2.0] — 2026-12-26 — The Oktaneia showcase
//   - Change line
//   - Another change line

import { SITE } from '../data/site-config.js';

export function parseChangelog(text = '') {
  const entries = [];
  let cur = null;
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const head = /^\[([^\]]+)\]\s*[—–-]\s*(\d{4}-\d{2}-\d{2})\s*[—–-]\s*(.+)$/.exec(line);
    if (head) {
      cur = { version: head[1].trim(), date: head[2], title: head[3].trim(), items: [] };
      entries.push(cur);
      continue;
    }
    if (!cur) continue;
    if (/^[-*•]\s+/.test(line)) {
      cur.items.push(line.replace(/^[-*•]\s+/, ''));
    } else if (cur.items.length && /^\s{2,}\S/.test(raw)) {
      // continuation line of the previous bullet
      cur.items[cur.items.length - 1] += ` ${line}`;
    }
  }
  return entries;
}

let cache = null;
export async function loadChangelog() {
  if (cache) return cache;
  try {
    const res = await fetch('CHANGELOG.txt', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const entries = parseChangelog(await res.text());
    if (!entries.length) throw new Error('No entries');
    cache = entries;
    return cache;
  } catch (err) {
    console.warn('[OKTN] changelog unavailable', err);
    // Graceful fallback so the section never blanks out.
    return [
      {
        version: SITE.version,
        date: SITE.released,
        title: SITE.versionName,
        items: ['Changelog file could not be loaded — open CHANGELOG.txt in the repo for the release notes.'],
      },
    ];
  }
}
