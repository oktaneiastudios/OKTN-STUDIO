// OKTN — shared editorial row rhythm for the gallery tile grid and the Mosaic layout.
// Every row sums to 12 columns; a short tail becomes a deliberate closing row.

const PATTERNS = {
  gallery: [
    { kind: 'lead', spans: [8, 4] },
    { kind: 'trio', spans: [4, 4, 4] },
    { kind: 'wide', spans: [7, 5] },
    { kind: 'trio', spans: [4, 4, 4] },
  ],
  mosaic: [
    { kind: 'lead', spans: [8, 4] },
    { kind: 'trio', spans: [4, 4, 4] },
    { kind: 'wide', spans: [7, 5] },
    { kind: 'trio', spans: [4, 4, 4] },
    { kind: 'pair', spans: [6, 6] },
  ],
};

export function buildRows(items, patternName = 'gallery') {
  const defs = PATTERNS[patternName] || PATTERNS.gallery;
  const rows = [];
  let i = 0;
  let d = 0;
  let guard = 0;
  while (i < items.length && guard++ < 500) {
    const def = defs[d % defs.length];
    const remaining = items.length - i;
    let kind = def.kind;
    let spans;
    if (remaining >= def.spans.length) {
      spans = def.spans;
    } else if (remaining === 1) {
      kind = 'solo';
      spans = [12];
    } else if (remaining === 2) {
      kind = 'pair';
      spans = [6, 6];
    } else if (remaining === 3) {
      kind = 'trio';
      spans = [4, 4, 4];
    } else {
      kind = 'trio';
      spans = [3, 3, 3, 3];
    }
    const slice = items.slice(i, i + spans.length);
    rows.push({
      kind,
      cells: slice.map((item, k) => ({ item, span: spans[k] })),
    });
    i += slice.length;
    d += 1;
  }
  return rows;
}
