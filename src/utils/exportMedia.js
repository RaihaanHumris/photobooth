import { GIFEncoder, quantize, applyPalette } from 'gifenc';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar untuk ekspor.'));
    img.src = src;
  });
}

function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawImageCover(ctx, img, dx, dy, dWidth, dHeight) {
  const imgRatio = img.width / img.height;
  const boxRatio = dWidth / dHeight;

  let sx = 0;
  let sy = 0;
  let sWidth = img.width;
  let sHeight = img.height;

  if (imgRatio > boxRatio) {
    sWidth = img.height * boxRatio;
    sx = (img.width - sWidth) / 2;
  } else {
    sHeight = img.width / boxRatio;
    sy = (img.height - sHeight) / 2;
  }

  ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight);
}

/**
 * Generate a 4R (4x6 inch @ 300 DPI) double-strip print sheet with center cut guide.
 */
export async function build4RPrintSheetDataUrl(stripDataUrl, isNarrowStrip = true) {
  const stripImg = await loadImage(stripDataUrl);

  const width = isNarrowStrip ? 1200 : 1800;
  const height = isNarrowStrip ? 1800 : 1200;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Clean photo paper white background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Subtle center dashed cut guide
  const halfW = width / 2;
  ctx.save();
  ctx.strokeStyle = '#d4d4d8';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(halfW, 32);
  ctx.lineTo(halfW, height - 56);
  ctx.stroke();
  ctx.restore();

  // Fit strip cleanly inside each half with comfortable print margin
  const padX = 44;
  const padTop = 52;
  const padBottom = 72;
  const cellW = halfW - padX * 2;
  const cellH = height - padTop - padBottom;

  const imgRatio = stripImg.width / stripImg.height;
  const cellRatio = cellW / cellH;

  let drawW = cellW;
  let drawH = cellH;
  if (imgRatio > cellRatio) {
    drawH = cellW / imgRatio;
  } else {
    drawW = cellH * imgRatio;
  }

  const drawY = padTop + (cellH - drawH) / 2;
  const leftX = (halfW - drawW) / 2;
  const rightX = halfW + (halfW - drawW) / 2;

  ctx.drawImage(stripImg, leftX, drawY, drawW, drawH);
  ctx.drawImage(stripImg, rightX, drawY, drawW, drawH);

  // Tiny footer print guide
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SNAPPOP 4R PRINT · GUNTING DI GARIS TENGAH', halfW, height - 26);

  return canvas.toDataURL('image/png');
}

/**
 * Generate an animated GIF strip from recorded live clips + frame/sticker overlays.
 */
export async function buildAnimatedStripGifBlob({
  baseStripDataUrl,
  overlayDataUrl,
  stripRect,
  slotRects,
  liveClips,
  filter,
  isDualMode,
  swapLayout,
}) {
  const targetWidth = Math.min(440, Math.max(300, Math.round(stripRect.width * 1.4)));
  const scale = targetWidth / stripRect.width;
  const targetHeight = Math.round(stripRect.height * scale);

  const [baseImg, overlayImg] = await Promise.all([
    loadImage(baseStripDataUrl),
    overlayDataUrl ? loadImage(overlayDataUrl) : Promise.resolve(null),
  ]);

  // Resolve clips for each slot and preload all frame images
  const slotFramesByIndex = {};
  let maxFrameCount = 0;

  await Promise.all(
    slotRects.map(async (slot) => {
      let clip;
      if (isDualMode) {
        const col = slot.index % 2;
        const row = Math.floor(slot.index / 2);
        const useFriend = swapLayout ? col === 0 : col === 1;
        clip = useFriend ? liveClips.friend[row] : liveClips.mine[row];
      } else {
        clip = liveClips.mine[slot.index];
      }

      if (Array.isArray(clip) && clip.length > 0) {
        const loaded = await Promise.all(clip.map((src) => loadImage(src)));
        slotFramesByIndex[slot.index] = loaded;
        if (loaded.length > maxFrameCount) {
          maxFrameCount = loaded.length;
        }
      }
    })
  );

  if (maxFrameCount === 0) {
    throw new Error('Belum ada rekaman Live Photo untuk dijadikan GIF.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const gif = GIFEncoder();
  const cssFilter = filter?.cssFilter && filter.cssFilter !== 'none' ? filter.cssFilter : 'none';

  for (let frameIdx = 0; frameIdx < maxFrameCount; frameIdx += 1) {
    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(baseImg, 0, 0, targetWidth, targetHeight);

    slotRects.forEach((slot) => {
      const frames = slotFramesByIndex[slot.index];
      if (!frames || frames.length === 0) return;

      const frameImg = frames[Math.min(frameIdx, frames.length - 1)];
      const dx = slot.x * scale;
      const dy = slot.y * scale;
      const dw = slot.width * scale;
      const dh = slot.height * scale;
      const dr = (slot.borderRadius || 0) * scale;

      ctx.save();
      drawRoundedRectPath(ctx, dx, dy, dw, dh, dr);
      ctx.clip();

      ctx.filter = cssFilter;
      drawImageCover(ctx, frameImg, dx, dy, dw, dh);
      ctx.filter = 'none';

      // Subtle vignette for vignette-heavy filters
      if (filter?.id === 'ccd-2004' || filter?.id === 'flash-party' || filter?.id === 'noir-dramatic') {
        const grad = ctx.createRadialGradient(
          dx + dw * 0.5,
          dy + dh * 0.45,
          dw * 0.25,
          dx + dw * 0.5,
          dy + dh * 0.5,
          dw * 0.78
        );
        grad.addColorStop(0, 'rgba(255,255,255,0.06)');
        grad.addColorStop(1, 'rgba(0,0,0,0.32)');
        ctx.fillStyle = grad;
        ctx.fillRect(dx, dy, dw, dh);
      } else if (filter?.id === 'golden-hour') {
        const grad = ctx.createRadialGradient(dx + dw * 0.12, dy + dh * 0.15, 0, dx + dw * 0.12, dy + dh * 0.15, dw * 0.8);
        grad.addColorStop(0, 'rgba(251, 146, 60, 0.30)');
        grad.addColorStop(0.5, 'rgba(253, 224, 71, 0.12)');
        grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(dx, dy, dw, dh);
      } else if (filter?.id === 'cinestill-800') {
        const grad = ctx.createRadialGradient(dx + dw * 0.86, dy + dh * 0.18, 0, dx + dw * 0.86, dy + dh * 0.18, dw * 0.85);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.22)');
        grad.addColorStop(0.55, 'rgba(20, 184, 166, 0.14)');
        grad.addColorStop(1, 'rgba(15, 23, 42, 0.22)');
        ctx.fillStyle = grad;
        ctx.fillRect(dx, dy, dw, dh);
      }

      ctx.restore();
    });

    if (overlayImg) {
      ctx.drawImage(overlayImg, 0, 0, targetWidth, targetHeight);
    }

    const { data } = ctx.getImageData(0, 0, targetWidth, targetHeight);
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);
    const isLast = frameIdx === maxFrameCount - 1;
    gif.writeFrame(index, targetWidth, targetHeight, {
      palette,
      delay: isLast ? 420 : 130,
    });
  }

  gif.finish();
  return new Blob([gif.bytes()], { type: 'image/gif' });
}

export async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function shareOrCopyImage({ blob, filename, title, text }) {
  const file = new File([blob], filename, { type: blob.type || 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title,
        text,
      });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }

  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof window.ClipboardItem !== 'undefined' &&
    blob.type === 'image/png'
  ) {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
      return 'copied';
    } catch {
      // Fall through to download
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
