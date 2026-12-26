// OKTN — image preparation for uploads: validate, measure, build a preview.

const MAX_BYTES = 25 * 1024 * 1024;
const OK_EXT = /\.(jpe?g|png|webp|gif|avif|bmp|svg)$/i;
const THUMB_SIDE = 960;
const THUMB_QUALITY = 0.78;

export const MAX_UPLOAD_MB = 25;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('decode'));
    img.src = url;
  });
}

function drawThumb(source, width, height) {
  const scale = Math.min(1, THUMB_SIDE / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', THUMB_QUALITY);
}

/**
 * Validate and prepare one uploaded image.
 * @returns {Promise<{key:string,file:File,name:string,width:number,height:number,thumb:string}>}
 */
export async function prepareUpload(file, key) {
  const isImage = (file.type && file.type.startsWith('image/')) || OK_EXT.test(file.name || '');
  if (!isImage) throw new Error(`${file.name || 'That file'} is not an image`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name || 'That file'} is over ${MAX_UPLOAD_MB} MB`);
  if (file.size === 0) throw new Error(`${file.name || 'That file'} is empty`);

  let width = 0;
  let height = 0;
  let thumb = '';

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      thumb = drawThumb(bitmap, width, height);
      bitmap.close?.();
    } catch {
      width = 0; // fall through to <img> decode
    }
  }
  if (!thumb) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      width = img.naturalWidth || 1200;
      height = img.naturalHeight || 800;
      thumb = drawThumb(img, width, height);
    } catch {
      throw new Error(`Couldn't read ${file.name || 'that image'} — try JPEG, PNG, WebP or AVIF`);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return { key, file, name: (file.name || 'untitled.jpg').slice(0, 120), width, height, thumb };
}

/** Keep only files that look like images (filters folders, .DS_Store etc. before work starts). */
export function filterImageFiles(fileList) {
  const files = Array.from(fileList || []);
  return files.filter((f) => {
    if (!f || f.size === 0) return false;
    if (f.name.startsWith('.') || f.name.toLowerCase() === 'thumbs.db') return false;
    return Boolean((f.type && f.type.startsWith('image/')) || OK_EXT.test(f.name || ''));
  });
}
