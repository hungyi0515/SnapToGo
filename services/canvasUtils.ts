import { LayoutType, PhotoData, FilterType } from '../types';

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

  // Determine dimensions
  let width = 0;
  let height = 0;

  if (layout === LayoutType.GRID_2X2) {
    width = PRINT_WIDTH;
    height = PRINT_HEIGHT;
  } else {
    // Strips (2x6)
    width = PRINT_WIDTH / 2;
    height = PRINT_HEIGHT;
  }

  if (isPrintVersion && layout !== LayoutType.GRID_2X2) {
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
  if (bgPattern !== 'none') {
      ctx.save();
      // Set pattern style - semi-transparent black or white depending on background could be better, 
      // but for simplicity we use a subtle overlay color.
      // Using a semi-transparent overlay that works on most colors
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
                  // Offset every other row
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

  // Drawing Helper
  const drawStrip = async (offsetX: number) => {
    const padding = 40;
    const headerHeight = 120; 
    const footerHeight = 100;
    const availableHeight = height - headerHeight - footerHeight - (padding * (photos.length + 1));
    
    const photoWidth = width - (padding * 2);
    const photoHeight = availableHeight / photos.length;

    for (let i = 0; i < photos.length; i++) {
      const img = await loadImage(photos[i].dataUrl);
      const x = offsetX + padding;
      const y = headerHeight + padding + (i * (photoHeight + padding));

      // Draw White Border (Behind photo)
      if (hasWhiteBorder) {
          ctx.save();
          ctx.fillStyle = '#fff';
          ctx.fillRect(x - 10, y - 10, photoWidth + 20, photoHeight + 20);
          ctx.restore();
      }

      // Draw Photo with Filter
      ctx.save();
      if (filter && filter !== FilterType.NORMAL) {
          ctx.filter = filter;
      }
      drawImageProp(ctx, img, x, y, photoWidth, photoHeight);
      ctx.restore();
    }

    // Watermark
    ctx.font = 'bold 40px Courier New';
    ctx.fillStyle = '#222';
    ctx.textAlign = 'center';
    ctx.fillText('SimpleSnap', offsetX + (width / 2), 80);
    
    // Date
    if (showDate) {
      ctx.font = '20px Courier New';
      ctx.fillStyle = '#444';
      ctx.fillText(new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), offsetX + (width / 2), height - 50);
    }
  };

  const drawGrid = async () => {
      const padding = 50;
      const topMargin = 150;
      const bottomMargin = 200;
      
      // 2 cols, 2 rows
      const photoW = (width - (padding * 3)) / 2;
      const photoH = (height - topMargin - bottomMargin - padding) / 2;
      
      for (let i = 0; i < 4; i++) {
          if (i >= photos.length) break;
          const img = await loadImage(photos[i].dataUrl);
          
          const col = i % 2;
          const row = Math.floor(i / 2);

          const x = padding + (col * (photoW + padding));
          const y = topMargin + (row * (photoH + padding));

          // White Border
          if (hasWhiteBorder) {
              ctx.save();
              ctx.fillStyle = '#fff';
              ctx.fillRect(x - 10, y - 10, photoW + 20, photoH + 20);
              ctx.restore();
          }

          // Draw Photo with Filter
          ctx.save();
          if (filter && filter !== FilterType.NORMAL) {
              ctx.filter = filter;
          }
          drawImageProp(ctx, img, x, y, photoW, photoH);
          ctx.restore();
      }

      // Watermark Bottom
      ctx.font = 'bold 70px Courier New';
      ctx.fillStyle = '#222';
      ctx.textAlign = 'center';
      ctx.fillText('SimpleSnap', width / 2, height - 100);

      if (showDate) {
        ctx.font = '30px Courier New';
        ctx.fillStyle = '#555';
        ctx.fillText(new Date().toLocaleString(), width / 2, height - 50);
      }
  }

  if (layout === LayoutType.GRID_2X2) {
    await drawGrid();
  } else {
    await drawStrip(0);
    if (isPrintVersion) {
       // Draw separator line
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

  return canvas.toDataURL('image/jpeg', 0.9);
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
        sWidth = iw;
        sHeight = iw / arDest;
        sx = 0;
        sy = (ih - sHeight) / 2;
    } else {
        sWidth = ih * arDest;
        sHeight = ih;
        sx = (iw - sWidth) / 2;
        sy = 0;
    }

    ctx.drawImage(img, sx, sy, sWidth, sHeight, x, y, w, h);
}