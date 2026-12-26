// OKTN — tiny JPEG/EXIF reader (no dependencies).
// Reads DateTimeOriginal, Make, Model and LensModel from the first APP1 segment.
// Everything is wrapped defensively: a malformed file simply yields nulls.

const TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };

export function parseExif(arrayBuffer) {
  const empty = { date: null, camera: null, lens: null, make: null, model: null };
  try {
    const view = new DataView(arrayBuffer);
    if (view.byteLength < 20 || view.getUint16(0) !== 0xffd8) return empty;
    let offset = 2;
    let guard = 0;
    while (offset + 4 <= view.byteLength && guard++ < 128) {
      if (view.getUint8(offset) !== 0xff) break;
      const marker = view.getUint8(offset + 1);
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      if (marker === 0xda || marker === 0xd9) break;
      const size = view.getUint16(offset + 2);
      if (size < 2) break;
      if (marker === 0xe1 && offset + 12 <= view.byteLength) {
        const exifHeader = view.getUint32(offset + 4) === 0x45786966 && view.getUint16(offset + 8) === 0x0000;
        const order = view.getUint16(offset + 10);
        if (exifHeader && (order === 0x4949 || order === 0x4d4d)) {
          const parsed = parseTiff(view, offset + 10, Math.min(view.byteLength, offset + 2 + size));
          if (parsed) return { ...empty, ...parsed };
        }
      }
      offset += 2 + size;
    }
  } catch {
    /* malformed EXIF is expected — ignore */
  }
  return empty;
}

function parseTiff(view, start, end) {
  if (start + 8 > end) return null;
  const bom = view.getUint16(start);
  if (bom !== 0x4949 && bom !== 0x4d4d) return null;
  const le = bom === 0x4949;
  const u16 = (o) => view.getUint16(o, le);
  const u32 = (o) => view.getUint32(o, le);
  if (u16(start + 2) !== 0x002a) return null;
  const ifd0 = start + u32(start + 4);
  if (ifd0 + 2 > end) return null;

  const readIfd = (ifdOffset) => {
    const tags = new Map();
    if (ifdOffset + 2 > end) return tags;
    const count = u16(ifdOffset);
    if (count > 512) return tags;
    for (let i = 0; i < count; i++) {
      const entry = ifdOffset + 2 + i * 12;
      if (entry + 12 > end) break;
      const tag = u16(entry);
      const type = u16(entry + 2);
      const n = u32(entry + 4);
      const size = (TYPE_SIZE[type] || 1) * Math.min(n, 4096);
      let valueOffset = entry + 8;
      if (size > 4) {
        valueOffset = start + u32(entry + 8);
      }
      if (valueOffset < start || valueOffset + Math.max(size, 1) > end + 8) continue;
      tags.set(tag, { type, count: n, offset: valueOffset });
    }
    return tags;
  };

  const readAscii = (tag) => {
    if (!tag) return null;
    let out = '';
    const max = Math.min(tag.count, 256);
    for (let i = 0; i < max; i++) {
      const code = view.getUint8(tag.offset + i);
      if (code === 0) break;
      out += String.fromCharCode(code);
    }
    out = out.replace(/\s+/g, ' ').trim();
    return out || null;
  };
  const readLong = (tag) => {
    if (!tag) return null;
    try {
      if (tag.type === 3) return u16(tag.offset);
      if (tag.type === 4) return u32(tag.offset);
      if (tag.type === 13) return u32(tag.offset);
    } catch {
      /* ignore */
    }
    return null;
  };

  const ifd0Tags = readIfd(ifd0);
  let exifTags = new Map();
  const exifPointer = readLong(ifd0Tags.get(0x8769));
  if (exifPointer) exifTags = readIfd(start + exifPointer);

  const rawDate = readAscii(exifTags.get(0x9003)) || readAscii(exifTags.get(0x9004)) || readAscii(ifd0Tags.get(0x0132));
  let date = null;
  const dm = /^(\d{4})[:\-](\d{2})[:\-](\d{2})/.exec(rawDate || '');
  if (dm) {
    const year = Number(dm[1]);
    const month = Number(dm[2]);
    const day = Number(dm[3]);
    if (year >= 1990 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      date = `${dm[1]}-${dm[2]}-${dm[3]}`;
    }
  }

  const make = readAscii(ifd0Tags.get(0x010f));
  const model = readAscii(ifd0Tags.get(0x0110));
  const lens = readAscii(exifTags.get(0xa434));

  let camera = null;
  if (make || model) {
    const m = make || '';
    const md = model || '';
    const cleanMake = m.replace(/\b(corporation|corp\.?|co\.?,?\s*ltd\.?|inc\.?)\b/gi, '').trim();
    if (cleanMake && md && md.toLowerCase().startsWith(cleanMake.toLowerCase().split(' ')[0])) {
      camera = md;
    } else if (cleanMake && md) {
      camera = `${cleanMake} ${md}`;
    } else {
      camera = md || cleanMake;
    }
    camera = camera.replace(/\s+/g, ' ').trim();
  }

  const cleanLens = lens && lens !== '----' && lens.length < 60 ? lens : null;
  return { date, camera, lens: cleanLens, make, model };
}

/** Read EXIF from the first 256 KB of a File. Never throws. */
export async function readExifFromFile(file) {
  try {
    const head = await file.slice(0, 256 * 1024).arrayBuffer();
    return parseExif(head);
  } catch {
    return { date: null, camera: null, lens: null, make: null, model: null };
  }
}

/** "Sony ILCE-7M4 · FE 35mm F1.4 GM" — without doubling the lens if the model already includes it. */
export function describeGear(exif) {
  if (!exif) return '';
  const camera = exif.camera || '';
  const lens = exif.lens || '';
  if (!camera && !lens) return '';
  if (lens && camera && !camera.toLowerCase().includes(lens.toLowerCase().slice(0, 10))) {
    return `${camera} · ${lens}`.slice(0, 70);
  }
  return (camera || lens).slice(0, 70);
}
