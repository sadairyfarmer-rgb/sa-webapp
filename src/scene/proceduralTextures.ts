import * as THREE from 'three';

export interface KarachiTextureSet {
  earthMap: THREE.Texture;
  masonryMap: THREE.Texture;
  asphaltMap: THREE.Texture;
  yardConcreteMap: THREE.CanvasTexture;
  corrugatedMap: THREE.CanvasTexture;
  corrugatedBumpMap: THREE.CanvasTexture;
  concreteBumpMap: THREE.CanvasTexture;
  truckArtMap: THREE.CanvasTexture;
  feedBagMap: THREE.CanvasTexture;
  feedBagBumpMap: THREE.CanvasTexture;
  feedBagGussetMap: THREE.CanvasTexture;
  feedBagHemMap: THREE.CanvasTexture;
  burlapSackMap: THREE.CanvasTexture;
  gateSignMap: THREE.CanvasTexture;
  labSignMap: THREE.CanvasTexture;
  labCheckMap: THREE.CanvasTexture;
  millBannerMap: THREE.CanvasTexture;
  roadSignMap: THREE.CanvasTexture;
  chaffFodderMap: THREE.CanvasTexture;
  bhusaStrawMap: THREE.CanvasTexture;
  leafClusterMap: THREE.CanvasTexture;
  palmFrondMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  tex: THREE.CanvasTexture,
  anisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function drawWovenPPBase(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#ece6d8';
  ctx.fillRect(0, 0, w, h);

  // Subtle woven polypropylene threads
  ctx.strokeStyle = 'rgba(155, 142, 120, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < w; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, h);
    ctx.stroke();
  }
  for (let j = 0; j < h; j += 4) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(w, j);
    ctx.stroke();
  }
}

function buildFeedBagTextures(anisotropy: number): {
  frontMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  gussetMap: THREE.CanvasTexture;
  hemMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);

  // Immediate realistic SA Dairy Feed bori base (never black on Frame 1)
  drawWovenPPBase(ctx, size, size);
  // Signature emerald green left & right vertical gussets
  ctx.fillStyle = '#11743c';
  ctx.fillRect(0, 0, 52, size);
  ctx.fillRect(size - 52, 0, 52, size);

  // Stitched top & bottom hems
  ctx.strokeStyle = '#d6d0c4';
  ctx.setLineDash([8, 5]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, 16);
  ctx.lineTo(size - 8, 16);
  ctx.moveTo(8, size - 16);
  ctx.lineTo(size - 8, size - 16);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fallback centered typography until real bori PNG uploads
  ctx.fillStyle = '#c81e1e';
  ctx.font = '700 32px "Noto Sans Arabic", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ایس اے فیڈ', 256, 175);
  ctx.fillStyle = '#141414';
  ctx.font = '800 40px "Noto Sans Arabic", sans-serif';
  ctx.fillText('ایس اے ڈیری فیڈ', 256, 260);
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('0321-3751175', 256, 405);

  const frontMap = finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);
  frontMap.wrapS = THREE.ClampToEdgeWrapping;
  frontMap.wrapT = THREE.ClampToEdgeWrapping;

  // Composite real user-supplied bori photo onto woven PP canvas, flood-removing exterior white pixels
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const [tmpCanvas, tmpCtx] = makeCanvas(size, size);
    tmpCtx.clearRect(0, 0, size, size);
    // Draw cropped slightly tighter around the sack interior so green gussets & typography fill the UV cleanly
    const cropX = img.width * 0.14;
    const cropY = img.height * 0.055;
    const cropW = img.width * 0.72;
    const cropH = img.height * 0.89;
    tmpCtx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, size, size);

    const imgData = tmpCtx.getImageData(0, 0, size, size);
    const data = imgData.data;
    const visited = new Uint8Array(size * size);
    const queue = new Int32Array(size * size);
    let head = 0;
    let tail = 0;

    const trySeed = (x: number, y: number) => {
      const idx = y * size + x;
      if (visited[idx]) return;
      const o = idx * 4;
      if (data[o] > 234 && data[o + 1] > 234 && data[o + 2] > 234) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    // Seed flood fill from all perimeter borders to strip isolated white studio background
    for (let x = 0; x < size; x++) {
      trySeed(x, 0);
      trySeed(x, size - 1);
    }
    for (let y = 0; y < size; y++) {
      trySeed(0, y);
      trySeed(size - 1, y);
    }

    while (head < tail) {
      const curr = queue[head++];
      const o = curr * 4;
      data[o + 3] = 0; // transparent exterior
      const cx = curr % size;
      const cy = (curr - cx) / size;
      if (cx > 0) trySeed(cx - 1, cy);
      if (cx < size - 1) trySeed(cx + 1, cy);
      if (cy > 0) trySeed(cx, cy - 1);
      if (cy < size - 1) trySeed(cx, cy + 1);
    }
    tmpCtx.putImageData(imgData, 0, 0);

    // Paint woven PP + emerald gusset sides underneath so every UV corner has real material
    drawWovenPPBase(ctx, size, size);
    ctx.fillStyle = '#11743c';
    ctx.fillRect(0, 0, 56, size);
    ctx.fillRect(size - 56, 0, 56, size);

    ctx.drawImage(tmpCanvas, 0, 0);

    // Crisp hem stitch highlight at top and bottom edge
    ctx.strokeStyle = 'rgba(248, 245, 236, 0.85)';
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(10, 14);
    ctx.lineTo(size - 10, 14);
    ctx.moveTo(10, size - 14);
    ctx.lineTo(size - 10, size - 14);
    ctx.stroke();
    ctx.setLineDash([]);

    frontMap.needsUpdate = true;
  };
  img.src = '/assets/aistudio/image_c9a6c5af.png';

  // Matching woven PP + fabric crease bump map
  const [bCanvas, bCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    bCtx.fillStyle = y % 6 === 0 ? '#969696' : '#6c6c6c';
    bCtx.fillRect(0, y, 256, 1.5);
  }
  for (let x = 0; x < 256; x += 3) {
    bCtx.fillStyle = x % 6 === 0 ? 'rgba(170,170,170,0.45)' : 'rgba(90,90,90,0.45)';
    bCtx.fillRect(x, 0, 1.5, 256);
  }
  // Subtle diagonal sack fold waves near top and bottom
  bCtx.strokeStyle = 'rgba(40,40,40,0.35)';
  bCtx.lineWidth = 5;
  for (let k = -2; k <= 2; k++) {
    bCtx.beginPath();
    bCtx.moveTo(128 + k * 28, 10);
    bCtx.quadraticCurveTo(128 + k * 14, 55, 128 + k * 6, 86);
    bCtx.stroke();
  }
  const bumpMap = finalizeTexture(new THREE.CanvasTexture(bCanvas), anisotropy, false, 1, 1);

  // Side emerald green PP gusset texture
  const [gCanvas, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#11743c';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) {
    gCtx.fillStyle = i % 8 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
    gCtx.fillRect(i, 0, 2, 256);
    gCtx.fillRect(0, i, 256, 2);
  }
  const gussetMap = finalizeTexture(new THREE.CanvasTexture(gCanvas), anisotropy, true, 1, 1);

  // Top/bottom folded cream stitched hem texture
  const [hCanvas, hCtx] = makeCanvas(256, 256);
  drawWovenPPBase(hCtx, 256, 256);
  hCtx.fillStyle = '#11743c';
  hCtx.fillRect(0, 0, 26, 256);
  hCtx.fillRect(230, 0, 26, 256);
  hCtx.strokeStyle = '#d1d5db';
  hCtx.setLineDash([6, 4]);
  hCtx.lineWidth = 3;
  hCtx.beginPath();
  hCtx.moveTo(6, 128);
  hCtx.lineTo(250, 128);
  hCtx.stroke();
  hCtx.setLineDash([]);
  const hemMap = finalizeTexture(new THREE.CanvasTexture(hCanvas), anisotropy, true, 1, 1);

  return { frontMap, bumpMap, gussetMap, hemMap };
}

function buildCorrugatedTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const [cColor, ctxColor] = makeCanvas(512, 512);
  const [cBump, ctxBump] = makeCanvas(512, 512);

  const ridges = 18;
  for (let x = 0; x < 512; x++) {
    const wave = 0.5 + 0.5 * Math.sin((x / 512) * Math.PI * 2 * ridges);
    const base = Math.round(112 + wave * 72);
    ctxColor.fillStyle = `rgb(${base + 4}, ${base + 6}, ${base + 2})`;
    ctxColor.fillRect(x, 0, 1, 512);

    const bVal = Math.round(45 + wave * 190);
    ctxBump.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
    ctxBump.fillRect(x, 0, 1, 512);
  }

  for (let i = 0; i < 480; i++) {
    const rx = (Math.sin(i * 73.1) * 0.5 + 0.5) * 512;
    const ry = (Math.cos(i * 41.7) * 0.5 + 0.5) * 512;
    const rw = 4 + (i % 18);
    const rh = 12 + (i % 34);
    ctxColor.fillStyle =
      i % 3 === 0 ? 'rgba(130, 82, 46, 0.16)' : 'rgba(176, 154, 118, 0.14)';
    ctxColor.fillRect(rx, ry, rw, rh);
  }

  ctxColor.fillStyle = 'rgba(35, 38, 40, 0.28)';
  ctxColor.fillRect(0, 254, 512, 3);
  ctxBump.fillStyle = 'rgb(20, 20, 20)';
  ctxBump.fillRect(0, 254, 512, 3);

  return {
    map: finalizeTexture(new THREE.CanvasTexture(cColor), anisotropy, true, 3, 2),
    bump: finalizeTexture(new THREE.CanvasTexture(cBump), anisotropy, false, 3, 2),
  };
}

function buildConcreteBump(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    const x = (Math.sin(i * 19.3) * 0.5 + 0.5) * 256;
    const y = (Math.cos(i * 37.1) * 0.5 + 0.5) * 256;
    const v = 86 + (i % 96);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, false, 4, 4);
}

function buildTruckArtPanel(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = '#4e2c17';
  ctx.fillRect(0, 0, 1024, 256);

  for (let y = 0; y < 256; y += 64) {
    ctx.fillStyle = y % 128 === 0 ? '#5c341b' : '#4a2915';
    ctx.fillRect(0, y + 3, 1024, 58);
    ctx.fillStyle = '#241207';
    ctx.fillRect(0, y, 1024, 3);
  }

  ctx.strokeStyle = '#e5a928';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 1004, 236);

  ctx.strokeStyle = '#157f49';
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, 980, 212);

  const panels = 5;
  const step = 960 / panels;
  for (let i = 0; i < panels; i++) {
    const cx = 64 + i * step + step * 0.32;
    const cy = 128;

    ctx.fillStyle = i % 2 === 0 ? '#c82829' : '#0f7644';
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f8c537';
    ctx.lineWidth = 5;
    ctx.stroke();

    for (let p = 0; p < 8; p++) {
      const ang = (p / 8) * Math.PI * 2;
      ctx.fillStyle = p % 2 === 0 ? '#fde047' : '#ffffff';
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(ang) * 22,
        cy + Math.sin(ang) * 22,
        11,
        6,
        ang,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let x = 28; x < 996; x += 28) {
    ctx.fillStyle = (x / 28) % 2 === 0 ? '#facc15' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(x, 28);
    ctx.lineTo(x + 14, 46);
    ctx.lineTo(x + 28, 28);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#0b4f2e';
  ctx.fillRect(392, 92, 240, 72);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.strokeRect(392, 92, 240, 72);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 26px "Noto Sans Arabic", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SA FEEDS · بھینس کالونی', 512, 128);

  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);
}

function buildBurlapSackTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b59467';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(92, 68, 36, 0.25)' : 'rgba(220, 195, 155, 0.18)';
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(92, 68, 36, 0.2)' : 'rgba(220, 195, 155, 0.14)';
    ctx.fillRect(x, 0, 2, 256);
  }
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 114, 256, 12);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 130, 256, 12);

  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);
}

function buildBrandedSignboard(
  anisotropy: number,
  subtitle: string,
  detailLine: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);

  const drawFrame = (logoImg?: HTMLImageElement) => {
    ctx.fillStyle = '#faf8f5';
    ctx.fillRect(0, 0, 1024, 256);

    // Deep SA green outer frame + orange inner pinstripe
    ctx.strokeStyle = '#134e31';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 1010, 242);
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 984, 216);

    if (logoImg && logoImg.naturalWidth > 0) {
      const targetH = 128;
      const targetW = (logoImg.naturalWidth / logoImg.naturalHeight) * targetH;
      ctx.drawImage(logoImg, 44, (256 - targetH) / 2, targetW, targetH);

      // Divider
      ctx.fillStyle = '#d6cfc2';
      ctx.fillRect(44 + targetW + 28, 44, 3, 168);

      const textX = 44 + targetW + 56;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#134e31';
      ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(subtitle, textX, 98);

      ctx.fillStyle = '#44403c';
      ctx.font = '700 28px "DM Sans", "Noto Sans Arabic", sans-serif';
      ctx.fillText(detailLine, textX, 158);
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1c1917';
      ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SA Dairies & Feeds', 512, 88);

      ctx.fillStyle = '#134e31';
      ctx.font = '700 30px "DM Sans", "Noto Sans Arabic", sans-serif';
      ctx.fillText(subtitle, 512, 162);
    }
  };

  drawFrame();
  const tex = finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);

  const logo = new Image();
  logo.crossOrigin = 'anonymous';
  logo.onload = () => {
    drawFrame(logo);
    tex.needsUpdate = true;
  };
  logo.src = '/assets/aistudio/image_d0d1b40c.png';

  return tex;
}

function buildSignboardTexture(
  anisotropy: number,
  bg: string,
  accent: string,
  line1: string,
  line2: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 1000, 232);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1, 512, 95);

  ctx.fillStyle = accent;
  ctx.font = '700 36px "DM Sans", "Noto Sans Arabic", sans-serif';
  ctx.fillText(line2, 512, 175);

  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);
}

function buildChaffFodderTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#3f6212';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = (Math.sin(i * 47.3) * 0.5 + 0.5) * 256;
    const y = (Math.cos(i * 83.7) * 0.5 + 0.5) * 256;
    const colors = ['#4d7c0f', '#65a30d', '#365314', '#ca8a04', '#eab308'];
    ctx.fillStyle = colors[i % colors.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i % 12) * 0.52);
    ctx.fillRect(-5, -1.5, 10, 3);
    ctx.restore();
  }
  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 3, 1);
}

function buildBhusaStrawTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#caa256';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2000; i++) {
    const x = (Math.sin(i * 29.7) * 0.5 + 0.5) * 256;
    const y = (Math.cos(i * 67.1) * 0.5 + 0.5) * 256;
    const colors = ['#d9b468', '#b98d3c', '#e6c884', '#9e742b'];
    ctx.fillStyle = colors[i % colors.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i % 16) * 0.39);
    ctx.fillRect(-6, -1.2, 12, 2.4);
    ctx.restore();
  }
  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 2, 2);
}

function buildLeafClusterTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  // Subtle woody twig stems
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 240);
  ctx.quadraticCurveTo(124, 150, 128, 42);
  ctx.moveTo(126, 175);
  ctx.lineTo(54, 108);
  ctx.moveTo(127, 155);
  ctx.lineTo(202, 92);
  ctx.stroke();

  const tones = ['#274e1e', '#326326', '#3d742d', '#498236', '#214219'];
  // Overlapping Neem-like compound leaflet sprays
  for (let i = 0; i < 110; i++) {
    const ang = i * 2.39996; // golden angle phyllotaxis
    const rad = Math.sqrt(i / 110) * 96;
    const cx = 128 + Math.cos(ang) * rad;
    const cy = 126 + Math.sin(ang) * rad * 0.92;
    const len = 18 + (i % 9);
    const wid = 7 + (i % 4);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang + Math.sin(i) * 0.35);
    ctx.fillStyle = tones[i % tones.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function buildPalmFrondTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 512);
  ctx.clearRect(0, 0, 256, 512);

  // Central woody rachis stem
  ctx.strokeStyle = '#6c7a36';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 508);
  ctx.lineTo(128, 18);
  ctx.stroke();

  // Slender pinnate Date Palm leaflets along both sides
  const greens = ['#356822', '#427b2b', '#2b561b', '#4d8734'];
  for (let y = 34; y < 488; y += 11) {
    const progress = (y - 34) / 454;
    const span = Math.sin(progress * Math.PI) * 110 + 18;
    for (const side of [-1, 1]) {
      ctx.fillStyle = greens[Math.floor((y + (side > 0 ? 3 : 0)) % greens.length)];
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(
        128 + side * span * 0.58,
        y - 10,
        128 + side * span,
        y + 12
      );
      ctx.quadraticCurveTo(
        128 + side * span * 0.55,
        y - 2,
        128,
        y + 6
      );
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function buildContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(18, 12, 6, 0.78)');
  grad.addColorStop(0.55, 'rgba(18, 12, 6, 0.34)');
  grad.addColorStop(1, 'rgba(18, 12, 6, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildYardConcreteTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#c8bca7';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3600; i++) {
    const x = (Math.sin(i * 31.7) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 53.3) * 0.5 + 0.5) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(155, 136, 108, 0.22)' : 'rgba(225, 215, 198, 0.22)';
    ctx.fillRect(x, y, 3, 3);
  }

  ctx.strokeStyle = 'rgba(110, 96, 78, 0.32)';
  ctx.lineWidth = 2;
  for (let g = 0; g < 512; g += 128) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 512);
    ctx.moveTo(0, g);
    ctx.lineTo(512, g);
    ctx.stroke();
  }
  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 4, 3);
}

function buildLabCheckTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#059669';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(64, 134);
  ctx.lineTo(108, 178);
  ctx.lineTo(192, 84);
  ctx.stroke();

  return finalizeTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);
}

export function createKarachiTextures(renderer: THREE.WebGLRenderer): KarachiTextureSet {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const loadTiledWithFallback = (
    url: string,
    fallbackHex: string,
    rx: number,
    ry: number
  ): THREE.Texture => {
    const size = 512;
    const [canvas, ctx] = makeCanvas(size, size);
    ctx.fillStyle = fallbackHex;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect((i * 53) % size, (i * 97) % size, 3, 3);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = anisotropy;
    tex.needsUpdate = true;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 0, 0, size, size);
      tex.needsUpdate = true;
    };
    img.src = url;
    return tex;
  };

  const earthMap = loadTiledWithFallback(
    '/assets/aistudio/textures/tex_karachi_earth_1797448311349.jpg',
    '#d2b48c',
    28,
    28
  );
  const masonryMap = loadTiledWithFallback(
    '/assets/aistudio/textures/tex_pakistani_masonry_1797448311466.jpg',
    '#cdbba0',
    2,
    1.5
  );
  const asphaltMap = loadTiledWithFallback(
    '/assets/aistudio/textures/tex_karachi_asphalt_1797448312131.jpg',
    '#45474a',
    18,
    2
  );

  const yardConcreteMap = buildYardConcreteTexture(anisotropy);
  const corrugated = buildCorrugatedTextures(anisotropy);
  const concreteBumpMap = buildConcreteBump(anisotropy);
  const truckArtMap = buildTruckArtPanel(anisotropy);
  const bori = buildFeedBagTextures(anisotropy);
  const burlapSackMap = buildBurlapSackTexture(anisotropy);

  const gateSignMap = buildBrandedSignboard(
    anisotropy,
    'FEED MILL · PLOT 125, ROAD 7, BHAINS COLONY',
    'KARACHI  ·  0321-3751175  ·  ایس اے ڈیریز اینڈ فیڈز'
  );
  const labSignMap = buildSignboardTexture(
    anisotropy,
    '#0f3d6e',
    '#60a5fa',
    'QUALITY CONTROL LAB',
    'MOISTURE · PROTEIN · AFLATOXIN TEST'
  );
  const labCheckMap = buildLabCheckTexture(anisotropy);
  const millBannerMap = buildBrandedSignboard(
    anisotropy,
    'HIGH-YIELD DAIRY WANDA MILL',
    '40 KG SA DAIRY FEED BORI  ·  0321-3751175'
  );
  const roadSignMap = buildSignboardTexture(
    anisotropy,
    '#0b5d34',
    '#ffffff',
    'BHAINS COLONY ROAD 7  →',
    'پلاٹ 125 بھینس کالونی کراچی · 0321-3751175'
  );
  const chaffFodderMap = buildChaffFodderTexture(anisotropy);
  const bhusaStrawMap = buildBhusaStrawTexture(anisotropy);
  const leafClusterMap = buildLeafClusterTexture(anisotropy);
  const palmFrondMap = buildPalmFrondTexture(anisotropy);
  const contactShadowMap = buildContactShadowTexture();

  const allTextures: THREE.Texture[] = [
    earthMap,
    masonryMap,
    asphaltMap,
    yardConcreteMap,
    corrugated.map,
    corrugated.bump,
    concreteBumpMap,
    truckArtMap,
    bori.frontMap,
    bori.bumpMap,
    bori.gussetMap,
    bori.hemMap,
    burlapSackMap,
    gateSignMap,
    labSignMap,
    labCheckMap,
    millBannerMap,
    roadSignMap,
    chaffFodderMap,
    bhusaStrawMap,
    leafClusterMap,
    palmFrondMap,
    contactShadowMap,
  ];

  return {
    earthMap,
    masonryMap,
    asphaltMap,
    yardConcreteMap,
    corrugatedMap: corrugated.map,
    corrugatedBumpMap: corrugated.bump,
    concreteBumpMap,
    truckArtMap,
    feedBagMap: bori.frontMap,
    feedBagBumpMap: bori.bumpMap,
    feedBagGussetMap: bori.gussetMap,
    feedBagHemMap: bori.hemMap,
    burlapSackMap,
    gateSignMap,
    labSignMap,
    labCheckMap,
    millBannerMap,
    roadSignMap,
    chaffFodderMap,
    bhusaStrawMap,
    leafClusterMap,
    palmFrondMap,
    contactShadowMap,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
