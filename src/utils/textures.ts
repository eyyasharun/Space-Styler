import * as THREE from 'three';
import { WallPrint } from '../types';

/**
 * Procedurally generates a tileable texture on a 2D canvas 
 * and returns it as a Three.js CanvasTexture.
 */
export function createPatternTexture(pattern: WallPrint, baseColor: string): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    return new THREE.Texture();
  }

  // Fill base color
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  if (pattern === 'none') {
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  // Stroke and fill colors for patterns
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)'; // soft Slate-900 line
  ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
  ctx.lineWidth = 4;

  switch (pattern) {
    case 'stripes': {
      // Modern vertical stripes
      const step = 32;
      for (let x = 0; x < 512; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 512);
        ctx.stroke();
      }
      break;
    }
    case 'dots': {
      // Cute polka dots
      const step = 48;
      for (let x = 24; x < 512; x += step) {
        for (let y = 24; y < 512; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'brick': {
      // Classic running bond bricks
      const rowHeight = 32;
      const colWidth = 64;
      ctx.lineWidth = 2;
      for (let y = 0; y < 512; y += rowHeight) {
        // Horizontal joints
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();

        // Vertical joint offset
        const offset = (Math.round(y / rowHeight) % 2) * (colWidth / 2);
        for (let x = -offset; x < 512 + colWidth; x += colWidth) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowHeight);
          ctx.stroke();
        }
      }
      break;
    }
    case 'chevron': {
      // Elegant zig-zag chevron
      const step = 64;
      ctx.lineWidth = 4;
      for (let y = -64; y < 512 + 64; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 512; x += step) {
          ctx.lineTo(x, y + (x % (step * 2) === 0 ? 24 : -24));
        }
        ctx.stroke();
      }
      break;
    }
    case 'wood': {
      // Dynamic wood plank grain
      const plankWidth = 42;
      ctx.lineWidth = 3;
      for (let x = 0; x < 512; x += plankWidth) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 512);
        ctx.stroke();

        // Soft internal wavy lines for wood grain
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.03)';
        ctx.lineWidth = 1.5;
        for (let offset = 8; offset < plankWidth; offset += 10) {
          ctx.beginPath();
          ctx.moveTo(x + offset, 0);
          ctx.quadraticCurveTo(x + offset + (offset % 2 === 0 ? 5 : -5), 256, x + offset, 512);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
        ctx.lineWidth = 3;
      }
      break;
    }
    case 'grid': {
      // Modern architectural grid lines
      const step = 40;
      ctx.lineWidth = 2;
      for (let i = 0; i < 512; i += step) {
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();

        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
      break;
    }
    default:
      break;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  return texture;
}
