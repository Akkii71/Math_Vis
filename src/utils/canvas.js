// src/utils/canvas.js
import { evaluateFunction } from './math';

export const setupCanvas = (canvas) => {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  return { ctx, width: rect.width, height: rect.height };
};

export const toScreenX = (x, width, xMin, xMax) => {
  return ((x - xMin) / (xMax - xMin)) * (width - 100) + 50;
};

export const toScreenY = (y, height, yMin, yMax) => {
  return height - 50 - ((y - yMin) / (yMax - yMin)) * (height - 100);
};

export const drawAxes = (ctx, width, height, xMin, xMax, yMin, yMax) => {
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  
  // Grid X
  for (let i = Math.ceil(xMin); i <= Math.floor(xMax); i++) {
    const x = toScreenX(i, width, xMin, xMax);
    ctx.beginPath();
    ctx.moveTo(x, 50);
    ctx.lineTo(x, height - 50);
    ctx.stroke();
  }
  
  // Grid Y
  for (let i = Math.ceil(yMin); i <= Math.floor(yMax); i++) {
    const y = toScreenY(i, height, yMin, yMax);
    ctx.beginPath();
    ctx.moveTo(50, y);
    ctx.lineTo(width - 50, y);
    ctx.stroke();
  }
  
  // Main axes
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 2;
  
  const zeroX = toScreenX(0, width, xMin, xMax);
  const zeroY = toScreenY(0, height, yMin, yMax);
  
  ctx.beginPath();
  ctx.moveTo(50, zeroY);
  ctx.lineTo(width - 50, zeroY);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(zeroX, 50);
  ctx.lineTo(zeroX, height - 50);
  ctx.stroke();
  
  // Labels
  ctx.fillStyle = '#374151';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  
  for (let i = Math.ceil(xMin); i <= Math.floor(xMax); i++) {
    if (i !== 0) {
      const x = toScreenX(i, width, xMin, xMax);
      ctx.fillText(i.toString(), x, zeroY + 20);
    }
  }
  
  ctx.textAlign = 'right';
  for (let i = Math.ceil(yMin); i <= Math.floor(yMax); i++) {
    if (i !== 0) {
      const y = toScreenY(i, height, yMin, yMax);
      ctx.fillText(i.toString(), zeroX - 10, y + 4);
    }
  }
};

export const drawFunction = (ctx, func, width, height, xMin, xMax, yMin, yMax, color, lineWidth = 2) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  
  let started = false;
  for (let px = 50; px <= width - 50; px += 1) {
    const x = xMin + ((px - 50) / (width - 100)) * (xMax - xMin);
    const y = evaluateFunction(func, x);
    
    if (isFinite(y) && y >= yMin && y <= yMax) {
      const screenY = toScreenY(y, height, yMin, yMax);
      if (!started) {
        ctx.moveTo(px, screenY);
        started = true;
      } else {
        ctx.lineTo(px, screenY);
      }
    } else {
      if (started) {
        ctx.stroke();
        ctx.beginPath();
        started = false;
      }
    }
  }
  ctx.stroke();
};