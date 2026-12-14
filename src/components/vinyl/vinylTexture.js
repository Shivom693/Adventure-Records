import * as THREE from 'three';

/**
 * 6-Color Palette for Interactive 3D Turntable Vinyl (Pink default, no purple)
 */
export const VINYL_COLORS = [
  { id: 'pink',        name: 'Pink',          hex: '#F4B6C2', color: 0xf4b6c2, edgeColor: 0xe399a8, ringColor: 0x9b5362 },
  { id: 'black',       name: 'Classic Black', hex: '#141416', color: 0x141416, edgeColor: 0x09090b, ringColor: 0xe5e5e5 },
  { id: 'cream-white', name: 'Cream White',   hex: '#F3EFE4', color: 0xf3efe4, edgeColor: 0xd6cfc0, ringColor: 0x736f66 },
  { id: 'red',         name: 'Red',           hex: '#B91C1C', color: 0xb91c1c, edgeColor: 0x7f1d1d, ringColor: 0xe5e5e5 },
  { id: 'blue',        name: 'Blue',          hex: '#1D4ED8', color: 0x1d4ed8, edgeColor: 0x12328b, ringColor: 0xe5e5e5 },
  { id: 'green',       name: 'Green',         hex: '#15803D', color: 0x15803d, edgeColor: 0x0f5132, ringColor: 0xe5e5e5 }
];

/**
 * Procedural vinyl label (cream/off-white), concentric groove bump map, and roughness map.
 */
export function createVinylTextures() {
  const size = 1024;
  const center = size / 2;

  // 1. Cream/White Center Paper Label
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = size;
  labelCanvas.height = size;
  const ctx = labelCanvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const labelRadius = size * 0.48;
  ctx.beginPath();
  ctx.arc(center, center, labelRadius, 0, Math.PI * 2);
  const labelGrad = ctx.createRadialGradient(center, center, 15, center, center, labelRadius);
  labelGrad.addColorStop(0, '#fcfaf5');
  labelGrad.addColorStop(0.65, '#f5f0e4');
  labelGrad.addColorStop(1, '#ebe4d4');
  ctx.fillStyle = labelGrad;
  ctx.fill();

  // Thin editorial hairline rings on cream label
  const drawDarkRing = (radius, width, opacity = 0.35) => {
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(24, 24, 27, ${opacity})`;
    ctx.stroke();
  };

  drawDarkRing(labelRadius - 10, 4, 0.38);
  drawDarkRing(labelRadius - 28, 2, 0.22);
  drawDarkRing(size * 0.14, 2.5, 0.28);

  // Subtle geometric center motif & typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#18181b';
  ctx.font = '800 50px "Outfit", "Inter", sans-serif';
  ctx.fillText('ADVENTURE', center, center - 155);

  ctx.fillStyle = '#52525b';
  ctx.font = '700 28px "Outfit", "Inter", sans-serif';
  ctx.fillText('RECORDS', center, center - 105);

  ctx.fillStyle = '#27272a';
  ctx.font = '700 22px "Outfit", "Inter", sans-serif';
  ctx.fillText('33 ⅓ RPM  •  STEREO', center, center + 150);

  // Punch transparent center hole for spindle
  const holeRadius = size * 0.055;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(center, center, holeRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const labelTexture = new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  labelTexture.anisotropy = 8;
  labelTexture.needsUpdate = true;

  // 2. Concentric Vinyl Grooves Bump Map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const minGrooveR = size * 0.17;
  const maxGrooveR = size * 0.495;
  for (let r = minGrooveR; r < maxGrooveR; r += 1.6) {
    const intensity = Math.sin(r * 0.55) * 48 + Math.random() * 20;
    bCtx.beginPath();
    bCtx.arc(center, center, r, 0, Math.PI * 2);
    bCtx.strokeStyle = `rgb(${128 + intensity}, ${128 + intensity}, ${128 + intensity})`;
    bCtx.lineWidth = 1.1;
    bCtx.stroke();
  }

  const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
  bumpTexture.anisotropy = 8;
  bumpTexture.needsUpdate = true;

  // 3. Glossy Vinyl Roughness Map
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#1f1f1f';
  rCtx.fillRect(0, 0, size, size);

  for (let r = minGrooveR; r < maxGrooveR; r += 5) {
    rCtx.beginPath();
    rCtx.arc(center, center, r, 0, Math.PI * 2);
    rCtx.strokeStyle = `rgba(255, 255, 255, ${0.06 + Math.random() * 0.1})`;
    rCtx.lineWidth = 2.5;
    rCtx.stroke();
  }

  const roughnessTexture = new THREE.CanvasTexture(roughCanvas);
  roughnessTexture.anisotropy = 8;
  roughnessTexture.needsUpdate = true;

  return { labelTexture, bumpTexture, roughnessTexture };
}

/**
 * Subtle cream matte / fine leather grain texture for turntable cabinet base.
 */
export function createCabinetTexture() {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const ctx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle leather/matte micro-grain
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 114 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const grainBump = new THREE.CanvasTexture(bumpCanvas);
  grainBump.wrapS = THREE.RepeatWrapping;
  grainBump.wrapT = THREE.RepeatWrapping;
  grainBump.repeat.set(4, 4);
  grainBump.needsUpdate = true;

  return grainBump;
}

/**
 * Rose-gold / copper perforated speaker grill texture (front left & right).
 */
export function createSpeakerGrillTexture() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rose-gold/copper brushed base
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#d8a694');
  grad.addColorStop(0.5, '#c78c78');
  grad.addColorStop(1, '#b87b68');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Inner dark acoustic backing panel inside bevel
  ctx.fillStyle = '#472a23';
  ctx.fillRect(14, 14, w - 28, h - 28);

  // Dense copper perforated mesh over backing
  ctx.fillStyle = '#cfa08e';
  const stepX = 11;
  const stepY = 10;
  for (let y = 20; y < h - 20; y += stepY) {
    const rowOffset = Math.floor(y / stepY) % 2 === 0 ? 0 : stepX / 2;
    for (let x = 20 + rowOffset; x < w - 20; x += stepX) {
      ctx.beginPath();
      ctx.arc(x, y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Thin outer frame line
  ctx.strokeStyle = '#996554';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Rose-gold center front control strip texture (dark LED display + 4 small buttons + ports, zero brand logos).
 */
export function createControlPanelTexture() {
  const w = 512;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Metallic rose-gold faceplate
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#deb09f');
  grad.addColorStop(0.5, '#cf9885');
  grad.addColorStop(1, '#bf8572');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Crisp metallic bezel stroke
  ctx.strokeStyle = '#8e5a49';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // Dark horizontal digital display window (left-top)
  ctx.fillStyle = '#121215';
  ctx.fillRect(92, 26, 250, 56);
  ctx.strokeStyle = '#6f483b';
  ctx.lineWidth = 2;
  ctx.strokeRect(92, 26, 250, 56);

  // Minimal clean digital readout glyphs
  ctx.fillStyle = '#e5e5e5';
  ctx.font = '700 28px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LP  33', 217, 55);

  // AUX port on left
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(48, 128, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5c3c31';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 4 small brushed rose-gold tactile buttons under display
  for (let i = 0; i < 4; i++) {
    const bx = 98 + i * 60;
    const by = 104;
    ctx.fillStyle = '#f2dbd2';
    ctx.fillRect(bx, by, 44, 24);
    ctx.strokeStyle = '#8b5b4c';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, 44, 24);
  }

  // Right-side clean geometric port slots (USB / TF)
  ctx.fillStyle = '#18181b';
  ctx.fillRect(374, 42, 92, 22);
  ctx.fillRect(386, 102, 72, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
