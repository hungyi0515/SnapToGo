
import { LayoutType, PhotoData, FilterType } from '../types';
import { OVERLAY_MAP } from '../constants';

// Constants for 4x6 inch @ 300 DPI (approx)
const PRINT_WIDTH = 1200;
const PRINT_HEIGHT = 1800;

interface CompositionOptions {
  photos: PhotoData[];
  layout: LayoutType;
  filter: FilterType;
  bgColor: string;
  bgPattern: string;
  showDate: boolean;
  hasWhiteBorder: boolean;
  isPrintVersion?: boolean;
}

export const composeImage = async (options: CompositionOptions): Promise<string> => {
  const { photos, layout, filter, bgColor, bgPattern, showDate, hasWhiteBorder, isPrintVersion } = options;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Canvas not supported');

  const isFilterSupported = 'filter' in (ctx as any);

  // Enable high quality scaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Determine dimensions
  let width = 0;
  let height = 0;

  if (layout === LayoutType.GRID_2X2 || layout === LayoutType.STRIP_1X4_SIDE) {
    width = PRINT_WIDTH;
    height = PRINT_HEIGHT;
  } else {
    // Strips (2x6) - Half of a 4x6
    width = PRINT_WIDTH / 2;
    height = PRINT_HEIGHT;
  }

  // Handle Print Version (Double strip on 4x6)
  if (isPrintVersion && layout !== LayoutType.GRID_2X2 && layout !== LayoutType.STRIP_1X4_SIDE) {
    canvas.width = PRINT_WIDTH;
    canvas.height = PRINT_HEIGHT;
  } else {
    canvas.width = width;
    canvas.height = height;
  }

  // 1. Background Color
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Background Pattern Drawing
  if (bgPattern !== 'none' && !bgPattern.startsWith('newbg') && !OVERLAY_MAP[bgPattern]) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; 
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 2;

      const w = canvas.width;
      const h = canvas.height;

      if (bgPattern === 'dots') {
          const spacing = 40;
          for (let x = 0; x < w; x += spacing) {
              for (let y = 0; y < h; y += spacing) {
                  ctx.beginPath();
                  ctx.arc(x, y, 4, 0, Math.PI * 2);
                  ctx.fill();
              }
          }
      } else if (bgPattern === 'lines') {
          const spacing = 30;
          ctx.beginPath();
          for (let x = -h; x < w; x += spacing) {
              ctx.moveTo(x, 0);
              ctx.lineTo(x + h, h);
          }
          ctx.stroke();
      } else if (bgPattern === 'grid') {
          const spacing = 50;
          ctx.beginPath();
          for (let x = 0; x <= w; x += spacing) {
              ctx.moveTo(x, 0);
              ctx.lineTo(x, h);
          }
          for (let y = 0; y <= h; y += spacing) {
              ctx.moveTo(0, y);
              ctx.lineTo(w, y);
          }
          ctx.stroke();
      } else if (bgPattern === 'stars') {
          ctx.font = '30px Arial';
          const spacing = 80;
          for (let x = 20; x < w; x += spacing) {
              for (let y = 20; y < h; y += spacing) {
                  const offsetX = (y / spacing) % 2 === 0 ? 0 : spacing / 2;
                  ctx.fillText('★', x + offsetX, y);
              }
          }
      } else if (bgPattern === 'hearts') {
          ctx.font = '30px Arial';
          const spacing = 80;
          for (let x = 20; x < w; x += spacing) {
              for (let y = 20; y < h; y += spacing) {
                  const offsetX = (y / spacing) % 2 === 0 ? 0 : spacing / 2;
                  ctx.fillText('♥', x + offsetX, y);
              }
          }
      } else if (bgPattern === 'mix') {
          ctx.font = '24px Arial';
          const items = ['★', '♥', '●', '■'];
          const spacing = 60;
          for (let x = 20; x < w; x += spacing) {
              for (let y = 20; y < h; y += spacing) {
                   const item = items[Math.floor(Math.random() * items.length)];
                   const offsetX = (Math.random() * 20) - 10;
                   const offsetY = (Math.random() * 20) - 10;
                   ctx.fillText(item, x + offsetX, y + offsetY);
              }
          }
      }
      ctx.restore();
  }

  // Drawing Helper for Photos
  const drawPhoto = (img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
      ctx.save();
      if (hasWhiteBorder) {
          ctx.fillStyle = '#fff';
          ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
      }
      if (filter && filter !== FilterType.NORMAL) {
        if (isFilterSupported) {
          ctx.filter = filter;
          drawImageProp(ctx, img, x, y, w, h);
          ctx.filter = 'none';
        } else {
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = w;
          tempCanvas.height = h;
          const tempCtx = tempCanvas.getContext('2d');
          if (tempCtx) {
              drawImageProp(tempCtx, img, 0, 0, w, h);
              const imageData = tempCtx.getImageData(0, 0, w, h);
              applyManualFilter(imageData.data, filter);
              tempCtx.putImageData(imageData, 0, 0);
              ctx.drawImage(tempCanvas, x, y);
          } else {
              drawImageProp(ctx, img, x, y, w, h);
          }
        }
      } else {
        ctx.filter = 'none';
        drawImageProp(ctx, img, x, y, w, h);
      }
      ctx.restore();
  };

  const drawStrip = async (offsetX: number, forcedWidth?: number) => {
    const stripWidth = forcedWidth || width;
    const padding = 40;
    const headerHeight = 120; 
    const footerHeight = 100;
    const availableHeight = height - headerHeight - footerHeight - (padding * (photos.length + 1));
    
    const photoWidth = stripWidth - (padding * 2);
    const photoHeight = availableHeight / photos.length;

    for (let i = 0; i < photos.length; i++) {
      const img = await loadImage(photos[i].dataUrl);
      const x = offsetX + padding;
      const y = headerHeight + padding + (i * (photoHeight + padding));
      drawPhoto(img, x, y, photoWidth, photoHeight);
    }

    // Watermark
    ctx.save();
    ctx.font = 'bold 40px Courier New';
    ctx.fillStyle = '#222';
    ctx.textAlign = 'center';
    ctx.fillText('SimpleSnap', offsetX + (stripWidth / 2), 80);
    
    // Date
    if (showDate) {
      ctx.font = '20px Courier New';
      ctx.fillStyle = '#444';
      ctx.fillText(new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), offsetX + (stripWidth / 2), height - 50);
    }
    ctx.restore();
  };

  const drawGrid = async () => {
      const padding = 50;
      const topMargin = 150;
      const bottomMargin = 200;
      const photoW = (width - (padding * 3)) / 2;
      const photoH = (height - topMargin - bottomMargin - padding) / 2;
      for (let i = 0; i < 4; i++) {
          if (i >= photos.length) break;
          const img = await loadImage(photos[i].dataUrl);
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = padding + (col * (photoW + padding));
          const y = topMargin + (row * (photoH + padding));
          drawPhoto(img, x, y, photoW, photoH);
      }
      ctx.save();
      ctx.font = 'bold 70px Courier New';
      ctx.fillStyle = '#222';
      ctx.textAlign = 'center';
      ctx.fillText('SimpleSnap', width / 2, height - 100);
      if (showDate) {
        ctx.font = '30px Courier New';
        ctx.fillStyle = '#555';
        ctx.fillText(new Date().toLocaleString(), width / 2, height - 50);
      }
      ctx.restore();
  }

  // Draw main content
  if (layout === LayoutType.GRID_2X2) {
    await drawGrid();
  } else if (layout === LayoutType.STRIP_1X4_SIDE) {
    // Canvas is 1200x1800. Strip is on the left 600px.
    await drawStrip(0, 600);
  } else {
    // Standard Strip (Single column)
    await drawStrip(0);
    if (isPrintVersion) {
       ctx.beginPath();
       ctx.setLineDash([20, 15]);
       ctx.moveTo(width, 0);
       ctx.lineTo(width, height);
       ctx.strokeStyle = '#bbb';
       ctx.lineWidth = 2;
       ctx.stroke();
       await drawStrip(width);
    }
  }

  // Final Step: Draw PNG Overlay if applicable (Drawn on top of everything)
  if (bgPattern && OVERLAY_MAP[bgPattern]) {
    try {
      const overlayImg = await loadImage(OVERLAY_MAP[bgPattern]);
      if (layout === LayoutType.STRIP_1X4_SIDE) {
        // designerGraphics/newbg is a pre-designed 4x6 (1200x1800) image
        ctx.drawImage(overlayImg, 0, 0, canvas.width, canvas.height);
      } else {
        // For standard strips, draw it over the active strip area(s)
        ctx.drawImage(overlayImg, 0, 0, width, height);
        if (isPrintVersion && layout !== LayoutType.GRID_2X2) {
          ctx.drawImage(overlayImg, width, 0, width, height);
        }
      }
    } catch (err) {
      console.warn('Failed to load overlay image:', err);
    }
  }

  return canvas.toDataURL('image/jpeg', 0.92);
};

const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
};

function drawImageProp(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
    const iw = img.width, ih = img.height;
    const arSrc = iw / ih;
    const arDest = w / h;
    let sx, sy, sWidth, sHeight;
    if (arDest > arSrc) {
        sWidth = iw; sHeight = iw / arDest;
        sx = 0; sy = (ih - sHeight) / 2;
    } else {
        sWidth = ih * arDest; sHeight = ih;
        sx = (iw - sWidth) / 2; sy = 0;
    }
    ctx.drawImage(
        img, 
        Math.floor(sx), Math.floor(sy), Math.floor(sWidth), Math.floor(sHeight), 
        Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)
    );
}

function applyManualFilter(data: Uint8ClampedArray, type: FilterType) {
    const len = data.length;
    const clamp = (v: number) => Math.min(255, Math.max(0, v));
    for (let i = 0; i < len; i += 4) {
        let r = data[i], g = data[i+1], b = data[i+2];
        if (type === FilterType.BW) {
             const avg = 0.299 * r + 0.587 * g + 0.114 * b;
             r = g = b = avg;
        } else if (type === FilterType.HIGH_CONTRAST) {
             const factor = 1.5; const intercept = 128 * (1 - factor);
             r = r * factor + intercept; g = g * factor + intercept; b = b * factor + intercept;
        } else if (type === FilterType.VINTAGE) {
             const sr = (r * 0.393) + (g * 0.769) + (b * 0.189);
             const sg = (r * 0.349) + (g * 0.686) + (b * 0.168);
             const sb = (r * 0.272) + (g * 0.534) + (b * 0.131);
             r = r * 0.4 + sr * 0.6; g = g * 0.4 + sg * 0.6; b = b * 0.4 + sb * 0.6;
             r = (r - 128) * 1.1 + 128; g = (g - 128) * 1.1 + 128; b = (b - 128) * 1.1 + 128;
        } else if (type === FilterType.SOFT) {
             r = (r - 128) * 0.9 + 128; g = (g - 128) * 0.9 + 128; b = (b - 128) * 0.9 + 128;
             r *= 1.1; g *= 1.1; b *= 1.1;
             const avg = 0.299 * r + 0.587 * g + 0.114 * b;
             r = r * 0.9 + avg * 0.1; g = g * 0.9 + avg * 0.1; b = b * 0.9 + avg * 0.1;
        } else if (type === FilterType.WARM) {
             const sr = (r * 0.393) + (g * 0.769) + (b * 0.189);
             const sg = (r * 0.349) + (g * 0.686) + (b * 0.168);
             const sb = (r * 0.272) + (g * 0.534) + (b * 0.131);
             r = r * 0.7 + sr * 0.3; g = g * 0.7 + sg * 0.3; b = b * 0.7 + sb * 0.3;
             r *= 1.05; g *= 1.02; b *= 0.95;
             const avg = 0.299 * r + 0.587 * g + 0.114 * b;
             r = r * 1.2 - avg * 0.2; g = g * 1.2 - avg * 0.2; b = b * 1.2 - avg * 0.2;
        } else if (type === FilterType.COOL) {
             r = (r - 128) * 1.1 + 128; g = (g - 128) * 1.1 + 128; b = (b - 128) * 1.1 + 128;
             r *= 1.1; g *= 1.1; b *= 1.1;
             const avg = 0.299 * r + 0.587 * g + 0.114 * b;
             r = r * 0.8 + avg * 0.2; g = g * 0.8 + avg * 0.2; b = b * 0.8 + avg * 0.2;
        }
        data[i] = clamp(r); data[i+1] = clamp(g); data[i+2] = clamp(b);
    }
}
