import * as THREE from 'three';

/**
 * Procedural Canvas Textures for Shiraz Architectural Surfaces & Particles.
 * Zero external image dependencies so WebGL materials never fail to load.
 */

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  if (srgb) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  texture.anisotropy = 16;
  return texture;
}

export function applyMaxAnisotropy(textures, maxAniso) {
  Object.values(textures).forEach((tex) => {
    if (tex && tex.isTexture) {
      tex.anisotropy = maxAniso;
      tex.needsUpdate = true;
    }
  });
}

/**
 * Ultra-High-Res 2K Ornate Persian Carpet texture (لچک و ترنج) for Nasir al-Mulk prayer hall
 */
export function createPersianCarpetTexture() {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(4, 4);

  // Deep crimson field
  ctx.fillStyle = '#74162d';
  ctx.fillRect(0, 0, 512, 512);

  // Multi-band borders (Lapis, Gold, Turquoise)
  const borders = [
    { inset: 14, width: 18, color: '#11294f' },
    { inset: 34, width: 6, color: '#efc25a' },
    { inset: 46, width: 12, color: '#1a8b82' },
    { inset: 64, width: 4, color: '#f3d796' },
  ];

  for (const b of borders) {
    ctx.strokeStyle = b.color;
    ctx.lineWidth = b.width;
    ctx.strokeRect(b.inset, b.inset, 512 - b.inset * 2, 512 - b.inset * 2);
  }

  // Border floral dots
  ctx.fillStyle = '#f2a7b8';
  for (let i = 28; i <= 484; i += 24) {
    ctx.beginPath();
    ctx.arc(i, 16, 3.2, 0, Math.PI * 2);
    ctx.arc(i, 496, 3.2, 0, Math.PI * 2);
    ctx.arc(16, i, 3.2, 0, Math.PI * 2);
    ctx.arc(496, i, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Corner Spandrels (لچک)
  ctx.fillStyle = '#153461';
  const corners = [
    [68, 68, 1, 1],
    [444, 68, -1, 1],
    [68, 444, 1, -1],
    [444, 444, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 85 * sx, cy);
    ctx.quadraticCurveTo(cx + 42 * sx, cy + 42 * sy, cx, cy + 85 * sy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#efc25a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Subtle geometric lattice across the crimson field
  ctx.strokeStyle = 'rgba(239, 194, 90, 0.16)';
  ctx.lineWidth = 1.5;
  for (let y = 90; y <= 422; y += 34) {
    for (let x = 90; x <= 422; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x + 10, y);
      ctx.lineTo(x, y + 10);
      ctx.lineTo(x - 10, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Central Medallion (ترنج)
  ctx.save();
  ctx.translate(256, 256);
  for (let i = 0; i < 16; i++) {
    ctx.rotate((Math.PI * 2) / 16);
    ctx.fillStyle = i % 2 === 0 ? '#163563' : '#1b948a';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(22, -72, 0, -108);
    ctx.quadraticCurveTo(-22, -72, 0, 0);
    ctx.fill();
  }
  ctx.fillStyle = '#efc25a';
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eb8da4';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0e2447';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  return finalizeTexture(canvas);
}


/**
 * High-Res Zand-era Traditional Persian Brick Geometric Pattern (آجرچینی لوزی ارگ کریمخان)
 */
export function createZandBrickTexture() {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(8, 8);

  // Warm baked clay base
  ctx.fillStyle = '#bd6f45';
  ctx.fillRect(0, 0, 256, 256);

  // Mortar lines and staggered bricks
  const rows = 16;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = ((r * 7 + c * 13) % 5) - 2;
      ctx.fillStyle = `rgb(${188 + shade * 6}, ${112 + shade * 4}, ${69 + shade * 3})`;
      ctx.fillRect(c * cw + offset + 1, r * rh + 1, cw - 2, rh - 2);
    }
  }

  // Persian diamond geometric relief (خوشته‌چینی)
  ctx.strokeStyle = '#e7b57c';
  ctx.lineWidth = 3;
  for (let y = 32; y < 256; y += 64) {
    for (let x = 32; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y - 24);
      ctx.lineTo(x + 24, y);
      ctx.lineTo(x, y + 24);
      ctx.lineTo(x - 24, y);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#6c361f';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  return finalizeTexture(canvas, { repeatX: 2, repeatY: 1 });
}

/**
 * 1K Brick Relief Bump Map for Zand-era Arg walls & towers
 */
export function createBrickBumpTexture() {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(8, 8);

  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 16;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = '#d4d4d4';
      ctx.fillRect(c * cw + offset + 1.5, r * rh + 1.5, cw - 3, rh - 3);
    }
  }

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  for (let y = 32; y < 256; y += 64) {
    for (let x = 32; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y - 24);
      ctx.lineTo(x + 24, y);
      ctx.lineTo(x, y + 24);
      ctx.lineTo(x - 24, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  return finalizeTexture(canvas, { repeatX: 2, repeatY: 1, srgb: false });
}

/**
 * Ultra-High-Res 1K Shiraz Haft-Rang / Moarraq Turquoise & Lapis Tilework Texture
 */
export function createPersianTileTexture(accentColor = '#eb93a9') {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(8, 8);

  ctx.fillStyle = '#12315c';
  ctx.fillRect(0, 0, 256, 256);

  const step = 64;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const cx = x + step / 2;
      const cy = y + step / 2;

      // Turquoise 8-point star
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#24b5a7';
      ctx.fillRect(-18, -18, 36, 36);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#2ec4b6';
      ctx.fillRect(-18, -18, 36, 36);

      // Gold & Rose flower center
      ctx.fillStyle = '#f1c660';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Tile border
      ctx.strokeStyle = 'rgba(245, 217, 148, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  ctx.restore();

  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2 });
}

/**
 * Ultra-High-Res 1K Stained-glass Orsi window texture with wooden lattice
 */
export function createOrsiGlassTexture() {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(8, 8);

  ctx.fillStyle = '#2b1b17';
  ctx.fillRect(0, 0, 256, 256);

  const colors = ['#ff4d79', '#2ec4b6', '#f9c74f', '#4361ee', '#f77f00', '#e056fd'];
  const rows = 6;
  const cols = 5;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const color = colors[(r * 3 + c * 2) % colors.length];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8, 8);
      ctx.fill();

      // Inner jewel highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.beginPath();
      ctx.arc(c * cellW + cellW / 2, r * cellH + cellH / 2, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  return finalizeTexture(canvas);
}


/**
 * Ultra-High-Res 1K Warm Sandstone / Travertine texture + relief bump
 */
export function createSandstoneTexture() {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(8, 8);
  ctx.fillStyle = '#dcc197';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const w = 2 + (i % 6);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(158, 118, 72, 0.14)' : 'rgba(255, 245, 224, 0.16)';
    ctx.fillRect(x, y, w, 2);
  }

  ctx.strokeStyle = 'rgba(128, 92, 54, 0.18)';
  ctx.lineWidth = 2;
  for (let y = 32; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  ctx.restore();

  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2 });
}

export function createSandstoneBumpTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#999999';
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 6500; i++) {
    const x = (i * 157) % 1024;
    const y = (i * 293) % 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(40,40,40,0.28)';
    ctx.fillRect(x, y, 4 + (i % 8), 3);
  }
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 5;
  for (let y = 128; y < 1024; y += 256) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2, srgb: false });
}

/**
 * Soft Orange Blossom Petal (بهار نارنج) sprite texture
 */
export function createBlossomPetalTexture() {
  const { canvas, ctx } = makeCanvas(64, 64);
  ctx.clearRect(0, 0, 64, 64);

  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 26);
  grad.addColorStop(0, '#fffdf7');
  grad.addColorStop(0.55, '#ffe7ee');
  grad.addColorStop(1, 'rgba(255, 220, 232, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(32, 32, 22, 13, Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(canvas);
}


/**
 * Soft circular radial glow sprite for light motes & stars
 */
export function createGlowSpriteTexture() {
  const { canvas, ctx } = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 238, 195, 0.72)');
  grad.addColorStop(1, 'rgba(255, 238, 195, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return finalizeTexture(canvas);
}


/**
 * 2K Neutral-Base Shiraz Garden Meadow Texture (چمن و باغستان شیراز)
 * Light neutral base allows vivid seasonal tinting across Spring, Summer, Autumn, and Winter snow.
 */
export function createMeadowTexture() {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(2, 2);
  ctx.fillStyle = '#dde0da';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 28000; i++) {
    const x = (i * 193 + (i % 17) * 29) % 1024;
    const y = (i * 317 + (i % 13) * 41) % 1024;
    const r = 1.5 + (i % 3);
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(255, 255, 255, 0.26)'
        : i % 3 === 1
          ? 'rgba(115, 126, 114, 0.24)'
          : 'rgba(198, 208, 192, 0.2)';
    ctx.fillRect(x, y, r, r);
  }
  ctx.restore();

  return finalizeTexture(canvas, { repeatX: 12, repeatY: 12 });
}

/**
 * 1K Fine Meadow Micro-Relief Bump Map
 */
export function createMeadowBumpTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 22000; i++) {
    const x = (i * 173 + (i % 19) * 31) % 1024;
    const y = (i * 271 + (i % 11) * 37) % 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(30,30,30,0.28)';
    ctx.fillRect(x, y, 2, 3 + (i % 3));
  }
  return finalizeTexture(canvas, { repeatX: 12, repeatY: 12, srgb: false });
}

/**
 * 2K Symmetrical Persian Shamsa, Chaharbagh & Girih Mosaic Floor for Island Hemisphere
 * (کاشی‌کاری متقارن شمسه و چهارباغ کف جزیره شیراز)
 */
export function createShamsaPlazaTexture() {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(2, 2);

  // Radial warm sandstone base gradient for seamless visual harmony
  const baseGrad = ctx.createRadialGradient(512, 512, 40, 512, 512, 512);
  baseGrad.addColorStop(0, '#f3e1bd');
  baseGrad.addColorStop(0.55, '#ebd1a4');
  baseGrad.addColorStop(1, '#dfc08d');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.save();
  ctx.translate(512, 512);

  // 1. Symmetrical concentric stone joint circles & 32-fold radial stone masonry lines
  const courseRadii = [120, 175, 230, 285, 340, 395, 450, 496];
  courseRadii.forEach((rad) => {
    ctx.strokeStyle = 'rgba(138, 100, 58, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.strokeStyle = 'rgba(138, 100, 58, 0.16)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 32; i++) {
    const ang = (i * Math.PI * 2) / 32;
    const inner = i % 2 === 0 ? 120 : 230;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
    ctx.lineTo(Math.cos(ang) * 496, Math.sin(ang) * 496);
    ctx.stroke();
  }

  // 2. Eight symmetrical Chaharbagh tile-bordered radial avenues (cardinal & diagonal axes)
  for (let a = 0; a < 8; a++) {
    ctx.save();
    ctx.rotate((a * Math.PI) / 4);
    const isCardinal = a % 2 === 0;
    const halfW = isCardinal ? 22 : 14;
    ctx.fillStyle = isCardinal ? 'rgba(20, 134, 124, 0.18)' : 'rgba(22, 53, 99, 0.14)';
    ctx.fillRect(-halfW, -482, halfW * 2, 342);
    ctx.strokeStyle = 'rgba(240, 196, 93, 0.56)';
    ctx.lineWidth = isCardinal ? 2.6 : 1.8;
    ctx.strokeRect(-halfW, -482, halfW * 2, 342);

    // Symmetrical diamond inlays along each axis
    for (let r = 195; r <= 445; r += 50) {
      ctx.fillStyle = r % 100 === 95 ? 'rgba(46, 196, 182, 0.48)' : 'rgba(240, 196, 93, 0.52)';
      ctx.beginPath();
      ctx.moveTo(0, -r - 11);
      ctx.lineTo(10, -r);
      ctx.lineTo(0, -r + 11);
      ctx.lineTo(-10, -r);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Concentric ornamental Turquoise, Lapis & Gold mosaic trim rings
  const mosaicRings = [
    { rad: 486, width: 18, color: 'rgba(18, 49, 92, 0.72)' },
    { rad: 470, width: 8, color: 'rgba(240, 196, 93, 0.85)' },
    { rad: 454, width: 10, color: 'rgba(46, 196, 182, 0.68)' },
    { rad: 342, width: 12, color: 'rgba(46, 196, 182, 0.42)' },
    { rad: 332, width: 3, color: 'rgba(240, 196, 93, 0.65)' },
    { rad: 232, width: 10, color: 'rgba(22, 53, 99, 0.45)' },
    { rad: 223, width: 3, color: 'rgba(240, 196, 93, 0.7)' },
    { rad: 152, width: 12, color: 'rgba(46, 196, 182, 0.52)' },
  ];
  mosaicRings.forEach(({ rad, width, color }) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Outer 32-fold jewel rosette border medallions
  for (let i = 0; i < 32; i++) {
    const ang = (i * Math.PI * 2) / 32;
    const rx = Math.cos(ang) * 470;
    const ry = Math.sin(ang) * 470;
    ctx.fillStyle = i % 2 === 0 ? '#2ec4b6' : '#eb93a9';
    ctx.beginPath();
    ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Dual-tier 16-fold Royal Persian Shamsa Starburst (inner intense + outer filigree)
  for (let i = 0; i < 16; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 16);

    // Outer symmetrical petal
    ctx.fillStyle = i % 2 === 0 ? 'rgba(22, 53, 99, 0.28)' : 'rgba(46, 196, 182, 0.34)';
    ctx.beginPath();
    ctx.moveTo(0, -152);
    ctx.quadraticCurveTo(28, -245, 0, -330);
    ctx.quadraticCurveTo(-28, -245, 0, -152);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 196, 93, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Inner bright turquoise-gold rosette petal
    ctx.fillStyle = i % 2 === 0 ? 'rgba(240, 196, 93, 0.42)' : 'rgba(235, 147, 169, 0.34)';
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.lineTo(14, -118);
    ctx.lineTo(0, -148);
    ctx.lineTo(-14, -118);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
  return finalizeTexture(canvas);
}


/**
 * Tileable Animated Flowing River Water Caustics & Ripple Streaks (بافت جریان رودخانه)
 */
export function createRiverWaterTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1a9990');
  grad.addColorStop(0.5, '#3be0cf');
  grad.addColorStop(1, '#1a9990');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Seamless horizontal flow streaks & caustic highlights
  for (let i = 0; i < 85; i++) {
    const x = (i * 97) % 512;
    const y = 30 + ((i * 53) % 452);
    const w = 36 + (i % 5) * 22;
    const h = 3 + (i % 3) * 2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(225, 255, 252, 0.34)' : 'rgba(14, 90, 88, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wrap horizontally for seamless RepeatWrapping
    if (x + w * 0.5 > 512) {
      ctx.beginPath();
      ctx.ellipse(x - 512, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (x - w * 0.5 < 0) {
      ctx.beginPath();
      ctx.ellipse(x + 512, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(canvas, { repeatX: 16, repeatY: 1.5 });
}

/**
 * High-Res 1024x512 Seven-Color Tilework Pediment Texture for Shapouri Mansion Crown
 */
export function createShapouriPedimentTexture() {
  const { canvas, ctx } = makeCanvas(2048, 1024);
  ctx.save();
  ctx.scale(2, 2);
  ctx.fillStyle = '#f2e4cf';
  ctx.fillRect(0, 0, 1024, 512);

  // Scalloped lapis & turquoise tile tympanum field
  const grad = ctx.createRadialGradient(512, 340, 40, 512, 300, 460);
  grad.addColorStop(0, '#2ec4b6');
  grad.addColorStop(0.55, '#194d85');
  grad.addColorStop(1, '#10294f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(40, 480);
  ctx.quadraticCurveTo(220, 320, 340, 220);
  ctx.quadraticCurveTo(512, 32, 684, 220);
  ctx.quadraticCurveTo(804, 320, 984, 480);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f3d796';
  ctx.lineWidth = 14;
  ctx.stroke();

  // Central gold & turquoise arched niche sunburst
  ctx.save();
  ctx.translate(512, 275);
  for (let i = 0; i < 16; i++) {
    ctx.rotate((Math.PI * 2) / 16);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(240, 196, 93, 0.72)' : 'rgba(235, 147, 169, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(14, -125);
    ctx.lineTo(0, -155);
    ctx.lineTo(-14, -125);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#fae09e';
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b5d8a';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Floral medallions on side wings
  [235, 789].forEach((mx) => {
    ctx.fillStyle = '#f0c45d';
    ctx.beginPath();
    ctx.arc(mx, 385, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eb93a9';
    ctx.beginPath();
    ctx.arc(mx, 385, 22, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  return finalizeTexture(canvas);
}

/**
 * High-Res 2048x1024 Seven-Color Qajar Floral Lunette Tilework for Eram, Afif-Abad & Zinat-ol-Molk
 */
export function createQajarLunetteTexture() {
  const { canvas, ctx } = makeCanvas(2048, 1024);
  ctx.save();
  ctx.scale(2, 2);
  ctx.fillStyle = '#f4e8d4';
  ctx.fillRect(0, 0, 1024, 512);

  // Semicircular Qajar royal tile tympanum
  ctx.save();
  ctx.translate(512, 500);
  const grad = ctx.createRadialGradient(0, -120, 30, 0, -120, 480);
  grad.addColorStop(0, '#f7d478');
  grad.addColorStop(0.35, '#2ec4b6');
  grad.addColorStop(0.75, '#19497d');
  grad.addColorStop(1, '#10274c');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 475, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f0c45d';
  ctx.lineWidth = 14;
  ctx.stroke();

  // Concentric Persian sunburst rays & rose floral medallions
  for (let i = 0; i <= 18; i++) {
    const ang = Math.PI + (i / 18) * Math.PI;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(247, 212, 120, 0.72)' : 'rgba(235, 147, 169, 0.65)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 95, Math.sin(ang) * 95);
    ctx.lineTo(Math.cos(ang) * 410, Math.sin(ang) * 410);
    ctx.stroke();

    const r = 340;
    ctx.fillStyle = i % 2 === 0 ? '#eb93a9' : '#f0c45d';
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * r, Math.sin(ang) * r, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central Royal Turquoise-Gold Crown Emblem
  ctx.fillStyle = '#fae09e';
  ctx.beginPath();
  ctx.arc(0, -165, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#187c74';
  ctx.beginPath();
  ctx.arc(0, -165, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eb93a9';
  ctx.beginPath();
  ctx.arc(0, -165, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
  return finalizeTexture(canvas);
}

/**
 * High-Res 2048x2048 Persian Geometric Courtyard Paving (سنگ‌فرش و آجرفرش حیاط)
 */
export function createCourtyardPavingTexture() {
  const { canvas, ctx } = makeCanvas(2048, 2048);
  ctx.save();
  ctx.scale(4, 4);
  ctx.fillStyle = '#e4cfb0';
  ctx.fillRect(0, 0, 512, 512);

  const tile = 64;
  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      const alt = ((x + y) / tile) % 2 === 0;
      ctx.fillStyle = alt ? '#e8d4b6' : '#d6bc95';
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      ctx.strokeStyle = 'rgba(138, 102, 62, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, tile - 4, tile - 4);

      // Subtle diamond inlay at intersection
      ctx.fillStyle = 'rgba(46, 196, 182, 0.25)';
      ctx.beginPath();
      ctx.moveTo(x + tile / 2, y + tile / 2 - 8);
      ctx.lineTo(x + tile / 2 + 8, y + tile / 2);
      ctx.lineTo(x + tile / 2, y + tile / 2 + 8);
      ctx.lineTo(x + tile / 2 - 8, y + tile / 2);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  return finalizeTexture(canvas, { repeatX: 3, repeatY: 3 });
}

/**
 * Royal Cobalt-Lapis & Gold Moarraq Tilework (کاشی لاجوردی و زرین شاهچراغ و دروازه قرآن)
 */
export function createLapisCobaltTileTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.save();
  ctx.scale(4, 4);

  ctx.fillStyle = '#0c1f4a';
  ctx.fillRect(0, 0, 256, 256);

  const step = 64;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const cx = x + step / 2;
      const cy = y + step / 2;

      ctx.save();
      ctx.translate(cx, cy);

      // Gold & cobalt 12-petal Shamsa rosette
      for (let p = 0; p < 12; p++) {
        ctx.rotate((Math.PI * 2) / 12);
        ctx.fillStyle = p % 2 === 0 ? '#1b4d89' : '#f2c152';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(7, -18, 0, -26);
        ctx.quadraticCurveTo(-7, -18, 0, -6);
        ctx.fill();
      }

      ctx.fillStyle = '#147a74';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fae09e';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(242, 193, 82, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  ctx.restore();
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2 });
}

/**
 * Achaemenid Ashlar Slate-Limestone Texture (سنگ تراش‌خورده و شیاردار تخت جمشید)
 */
export function createPersepolisStoneTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.save();
  ctx.scale(4, 4);
  ctx.fillStyle = '#9e9788';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const v = ((r * 11 + c * 7) % 5) - 2;
      ctx.fillStyle = `rgb(${156 + v * 6}, ${149 + v * 6}, ${134 + v * 5})`;
      ctx.fillRect(c * cw + offset + 1.5, r * rh + 1.5, cw - 3, rh - 3);
    }
  }

  // Fine vertical Achaemenid chisel striations
  ctx.fillStyle = 'rgba(55, 52, 46, 0.12)';
  for (let x = 2; x < 256; x += 6) {
    ctx.fillRect(x, 0, 1.5, 256);
  }
  ctx.fillStyle = 'rgba(245, 238, 224, 0.14)';
  for (let x = 4; x < 256; x += 6) {
    ctx.fillRect(x, 0, 1.2, 256);
  }
  ctx.restore();
  return finalizeTexture(canvas, { repeatX: 3, repeatY: 2 });
}

/**
 * Honed Ivory Travertine & Gach-Bori Stucco Wall Texture (سنگ تراورتن و گچ‌بری شیراز)
 */
export function createStuccoPlasterTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.save();
  ctx.scale(4, 4);
  ctx.fillStyle = '#f3eadb';
  ctx.fillRect(0, 0, 256, 256);

  // Delicate Qajar gach-bori recessed wall panels
  for (let x = 0; x < 256; x += 64) {
    ctx.strokeStyle = 'rgba(176, 148, 108, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, 8, 52, 112);
    ctx.strokeRect(x + 6, 136, 52, 112);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.fillRect(x + 10, 12, 44, 104);
    ctx.fillRect(x + 10, 140, 44, 104);
  }

  // Subtle horizontal travertine veining
  for (let i = 0; i < 650; i++) {
    const x = (i * 89) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(175,152,120,0.12)';
    ctx.fillRect(x, y, 8 + (i % 10), 1.5);
  }
  ctx.restore();
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 1 });
}

/**
 * Ribbed Persian Glazed Roof Tile Texture (سفال و کاشی بام شیروانی باغ‌ها)
 */
export function createTerracottaRoofTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.save();
  ctx.scale(2, 2);
  ctx.fillStyle = '#cfcfcf';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 16;
  const rows = 10;
  const cw = 256 / cols;
  const rh = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = 195 + (((r * 3 + c * 5) % 4) - 2) * 10;
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      ctx.fillRect(c * cw + 1, r * rh + 1, cw - 2, rh - 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(c * cw, (r + 1) * rh - 2.5, cw, 2.5);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(c * cw + 2, r * rh + 1.5, cw * 0.35, rh - 4);
    }
  }
  ctx.restore();
  return finalizeTexture(canvas, { repeatX: 3, repeatY: 2 });
}

/**
 * Light Zand/Qajar Ornamental Buff Brick with Turquoise Diamond Glaze (آجرکاری زرد و فیروزه‌ای)
 */
export function createQajarMosaicBrickTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.save();
  ctx.scale(4, 4);
  ctx.fillStyle = '#dfc196';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 16;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const v = ((r * 5 + c * 11) % 5) - 2;
      ctx.fillStyle = `rgb(${224 + v * 5}, ${191 + v * 5}, ${146 + v * 4})`;
      ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
    }
  }

  // Geometric turquoise-lapis glazed tile inserts in Zand/Qajar buff brickwork
  for (let y = 32; y < 256; y += 64) {
    for (let x = 32; x < 256; x += 64) {
      ctx.fillStyle = '#219b92';
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 12, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 12, y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#f5dfb2';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.restore();
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 1 });
}
