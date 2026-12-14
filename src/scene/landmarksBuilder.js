import * as THREE from 'three';
import { LANDMARKS } from '../data/landmarks.js';
import { createCypressTree, createOrangeTree, createRoseBush } from './island.js';

/**
 * Creates a zero-shader-overhead additive warm night glow halo sprite for landmarks
 */
function addNightGlowHalo(root, textures, nightSpotlights, { x, y, z, color, size = 7.5, dayOpacity = 0, nightOpacity = 0.45 }) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color,
      transparent: true,
      opacity: dayOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sprite.position.set(x, y, z);
  sprite.scale.set(size, size, 1);
  root.add(sprite);
  nightSpotlights.push({ sprite, dayOpacity, nightOpacity });
}

/**
 * Creates a floating 3D glowing crystal marker pin above each landmark
 */
function createPinMarker(landmark, colorHex) {
  const group = new THREE.Group();
  group.position.set(...landmark.pinOffset);
  group.userData = { landmarkId: landmark.id, baseY: landmark.pinOffset[1] };

  const crystalMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.85,
    roughness: 0.12,
    metalness: 0.35,
  });

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), crystalMat);
  crystal.userData = { landmarkId: landmark.id };
  group.add(crystal);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf0c45d,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.6, 24), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.35;
  group.add(ring);

  return { group, crystal, ring };
}

/**
 * Shared High-Resolution Architectural Builders (Columns, Railings, Arched Windows, Lamps)
 */
function createClassicColumn({
  height = 2.0,
  radiusTop = 0.085,
  radiusBot = 0.11,
  shaftMat,
  baseMat,
  capMat,
  radialSegments = 28,
}) {
  const group = new THREE.Group();
  const baseH = 0.14;
  const capH = 0.18;
  const shaftH = Math.max(0.3, height - baseH - capH);

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(radiusBot * 2.5, baseH, radiusBot * 2.5),
    baseMat || shaftMat
  );
  plinth.position.y = baseH * 0.5;
  plinth.castShadow = true;

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBot, shaftH, radialSegments),
    shaftMat
  );
  shaft.position.y = baseH + shaftH * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;

  const neck = new THREE.Mesh(
    new THREE.TorusGeometry(radiusTop * 1.15, radiusTop * 0.24, 10, 22),
    capMat || shaftMat
  );
  neck.rotation.x = Math.PI / 2;
  neck.position.y = baseH + shaftH;

  const bell = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop * 1.75, radiusTop * 1.05, capH * 0.68, 20),
    capMat || shaftMat
  );
  bell.position.y = baseH + shaftH + capH * 0.34;

  const abacus = new THREE.Mesh(
    new THREE.BoxGeometry(radiusTop * 3.1, capH * 0.34, radiusTop * 3.1),
    capMat || shaftMat
  );
  abacus.position.y = baseH + shaftH + capH * 0.84;

  group.add(plinth, shaft, neck, bell, abacus);
  return group;
}

function createBalconyRailing({ x1, z1, x2, z2, y, height = 0.36, railMat, spacing = 0.22 }) {
  const group = new THREE.Group();
  const dist = Math.hypot(x2 - x1, z2 - z1);
  if (dist < 0.05) return group;
  const angle = Math.atan2(x2 - x1, z2 - z1);
  const midX = (x1 + x2) * 0.5;
  const midZ = (z1 + z2) * 0.5;

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, dist), railMat);
  topRail.position.set(midX, y + height, midZ);
  topRail.rotation.y = angle;

  const botRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, dist), railMat);
  botRail.position.set(midX, y + 0.03, midZ);
  botRail.rotation.y = angle;
  group.add(topRail, botRail);

  const count = Math.max(2, Math.floor(dist / spacing));
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, height, 8), railMat);
    post.position.set(THREE.MathUtils.lerp(x1, x2, t), y + height * 0.5, THREE.MathUtils.lerp(z1, z2, t));
    group.add(post);
  }
  return group;
}

function createArchedWindow({ width = 0.44, height = 1.05, frameMat, glassMat, archMat, depth = 0.1 }) {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), frameMat);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, height - 0.12, depth + 0.02), glassMat);
  const fan = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.48, width * 0.48, depth + 0.01, 20, 1, false, 0, Math.PI),
    archMat || glassMat
  );
  fan.rotation.z = Math.PI / 2;
  fan.rotation.y = Math.PI / 2;
  fan.position.y = height * 0.5;
  group.add(frame, glass, fan);
  return group;
}

function createPalaceLamp(postMat, glowMat, height = 0.72) {
  const group = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.052, height, 10), postMat);
  post.position.y = height * 0.5;
  const globe = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), glowMat);
  globe.position.y = height + 0.06;
  group.add(post, globe);
  return group;
}

function createCurvedLunettePanel(radius, material) {
  const shape = new THREE.Shape();
  shape.moveTo(-radius, 0);
  shape.absarc(0, 0, radius, Math.PI, 0, true);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 36);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + radius) / (radius * 2), pos.getY(i) / radius);
  }
  uv.needsUpdate = true;
  return new THREE.Mesh(geo, material);
}

/**
 * 1. Persepolis (تخت جمشید): Fluted columns with twin-bull capitals, stepped battlements, Gate of All Nations, braziers
 */
function buildPersepolis(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const flames = [];

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.ashlarStone || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.045,
    color: 0xd8ccb8,
    roughness: 0.78,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    map: textures.ashlarStone || textures.sandstone,
    color: 0x8f887b,
    roughness: 0.88,
  });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf0c45d,
    emissive: 0x5c3c00,
    roughness: 0.32,
    metalness: 0.68,
  });

  // Grand Apadana Platform
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.35, 6.4), stoneMat);
  base.position.y = 0.68;
  base.castShadow = true;
  base.receiveShadow = true;
  root.add(base);

  const terrace = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.22, 6.7), darkStoneMat);
  terrace.position.y = 1.42;
  terrace.receiveShadow = true;
  root.add(terrace);

  // Carved Achaemenid Stepped Battlements (کنگره‌های پلکانی تخت جمشید)
  for (let x = -4.6; x <= 4.6; x += 0.92) {
    if (Math.abs(x) < 1.2) continue; // Keep center staircase landing open
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.22), darkStoneMat);
    merlon.position.set(x, 1.66, 3.22);
    root.add(merlon);
  }
  for (let x = -4.6; x <= 4.6; x += 0.92) {
    const backMerlon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.22), darkStoneMat);
    backMerlon.position.set(x, 1.66, -3.22);
    root.add(backMerlon);
  }

  // Iconic Double Ceremonial Staircases (South-facing front)
  const buildStairWing = (dir) => {
    const wing = new THREE.Group();
    const steps = 9;
    for (let i = 0; i < steps; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 1.18), darkStoneMat);
      step.position.set(dir * (2.95 - i * 0.3), 0.12 + i * 0.15, 3.7);
      step.castShadow = true;
      step.receiveShadow = true;
      wing.add(step);
    }
    return wing;
  };
  root.add(buildStairWing(-1));
  root.add(buildStairWing(1));

  // Central landing porch between staircases + Carved Tribute-Bearer Relief Pilasters
  const landing = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.35, 1.25), stoneMat);
  landing.position.set(0, 0.68, 3.7);
  landing.castShadow = true;
  landing.receiveShadow = true;
  root.add(landing);

  for (let rx = -4.2; rx <= 4.2; rx += 0.55) {
    if (Math.abs(rx) < 0.9) continue;
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.12), darkStoneMat);
    pilaster.position.set(rx, 0.75, 3.24);
    root.add(pilaster);
  }

  // Fluted Achaemenid Columns with Torus Bases & Twin-Bull Capitals
  const columnLayout = [
    { x: -3.4, z: -1.5, h: 3.15, broken: false },
    { x: -1.7, z: -1.5, h: 3.15, broken: false },
    { x: 0.0, z: -1.5, h: 2.1, broken: true },
    { x: 1.7, z: -1.5, h: 3.15, broken: false },
    { x: 3.4, z: -1.5, h: 3.15, broken: false },
    { x: -3.4, z: 0.35, h: 3.15, broken: false },
    { x: -1.7, z: 0.35, h: 1.75, broken: true },
    { x: 1.7, z: 0.35, h: 3.15, broken: false },
    { x: 3.4, z: 0.35, h: 2.45, broken: true },
  ];

  columnLayout.forEach((c) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.22, 0.64), darkStoneMat);
    plinth.position.set(c.x, 1.62, c.z);
    root.add(plinth);

    const torusBase = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 16, 36), stoneMat);
    torusBase.rotation.x = Math.PI / 2;
    torusBase.position.set(c.x, 1.76, c.z);
    root.add(torusBase);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, c.h, 40), stoneMat);
    shaft.position.set(c.x, 1.75 + c.h / 2, c.z);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    root.add(shaft);

    // Fluted relief collar rings along column height
    [0.35, 0.72].forEach((frac) => {
      if (c.h * frac > 0.6) {
        const fluteBand = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.018, 8, 28), darkStoneMat);
        fluteBand.rotation.x = Math.PI / 2;
        fluteBand.position.set(c.x, 1.75 + c.h * frac, c.z);
        root.add(fluteBand);
      }
    });

    if (!c.broken) {
      // Multi-tier Achaemenid Lotus & Double-Volute Capital + Twin-Bull Heads
      const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.19, 0.22, 32), darkStoneMat);
      lotus.position.set(c.x, 1.75 + c.h + 0.08, c.z);
      root.add(lotus);

      const voluteNeck = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.34), stoneMat);
      voluteNeck.position.set(c.x, 1.75 + c.h + 0.24, c.z);
      root.add(voluteNeck);

      const capital = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.3, 0.36), goldAccentMat);
      capital.position.set(c.x, 1.75 + c.h + 0.44, c.z);
      capital.castShadow = true;
      root.add(capital);

      // Stylized twin bull protomes (heads, snouts & horns)
      [-0.44, 0.44].forEach((hx) => {
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.26), stoneMat);
        snout.position.set(c.x + hx, 1.75 + c.h + 0.42, c.z);
        root.add(snout);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 10), goldAccentMat);
        horn.position.set(c.x + hx * 1.06, 1.75 + c.h + 0.6, c.z);
        horn.rotation.z = hx > 0 ? -0.45 : 0.45;
        root.add(horn);
      });
    }
  });

  // Stone Architrave / Lintel connecting intact back columns
  const lintelLeft = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 0.4), darkStoneMat);
  lintelLeft.position.set(-2.55, 5.26, -1.5);
  lintelLeft.castShadow = true;
  root.add(lintelLeft);

  const lintelRight = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 0.4), darkStoneMat);
  lintelRight.position.set(2.55, 5.26, -1.5);
  lintelRight.castShadow = true;
  root.add(lintelRight);

  // Gate of All Nations Portal + Winged Lamassu Guardian Plinths
  [-1.15, 1.15].forEach((gx) => {
    const gatePillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.35, 0.8), stoneMat);
    gatePillar.position.set(gx, 2.68, 2.05);
    gatePillar.castShadow = true;
    root.add(gatePillar);

    // Stylized Winged Guardian relief on front face
    const wingRelief = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.95, 0.35), goldAccentMat);
    wingRelief.position.set(gx * 0.72, 2.15, 2.48);
    root.add(wingRelief);
  });

  const gateTop = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.44, 0.92), darkStoneMat);
  gateTop.position.set(0, 4.02, 2.05);
  gateTop.castShadow = true;
  root.add(gateTop);

  // Carved Faravahar Winged Sun-Disc Emblem above Gate of All Nations
  const faravaharRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 14, 32), goldAccentMat);
  faravaharRing.position.set(0, 4.02, 2.52);
  root.add(faravaharRing);
  [-0.45, 0.45].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.08), goldAccentMat);
    wing.position.set(wx, 4.06, 2.52);
    wing.rotation.z = wx > 0 ? 0.12 : -0.12;
    root.add(wing);
  });

  // Staircase Balustrade Parapets
  [-3.15, 3.15].forEach((sx) => {
    const stairWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 1.35), darkStoneMat);
    stairWall.position.set(sx, 0.48, 3.7);
    root.add(stairWall);
  });

  // Ceremonial Fire Braziers (آتش‌دان) with flickering flames
  [-4.0, 4.0].forEach((bx, idx) => {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.68, 24), darkStoneMat);
    stand.position.set(bx, 1.85, 2.35);
    root.add(stand);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.22, 24), goldAccentMat);
    bowl.position.set(bx, 2.24, 2.35);
    root.add(bowl);

    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xffb84d,
      emissive: 0xff6a00,
      emissiveIntensity: 0.75,
      roughness: 0.18,
    });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.48, 7), flameMat);
    flame.position.set(bx, 2.52, 2.35);
    flame.userData = { baseY: 2.52, phase: idx * 2.1 };
    root.add(flame);
    flames.push(flame);
    nightGlowTargets.push({ material: flameMat, dayIntensity: 0.75, nightIntensity: 3.3 });
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 4.0, z: 1.5, color: 0xffbe66, size: 11, nightOpacity: 0.42 });

  return { group: root, flames };
}

/**
 * 2. Nasir al-Mulk Mosque (مسجد نصیرالملک / مسجد صورتی)
 * Spiral columns, pointed arches, 5 Orsi stained-glass light rays on Persian carpet, geranium pots
 */
function buildNasirAlMulk(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const rayMeshes = [];

  const pinkTileMat = new THREE.MeshStandardMaterial({
    map: textures.pinkTile,
    color: 0xf4c7d3,
    roughness: 0.5,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.03,
    color: 0xe6cda6,
    roughness: 0.78,
  });
  const pavingMat = new THREE.MeshStandardMaterial({
    map: textures.courtyardPaving,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xebd7b8,
    roughness: 0.76,
  });

  // Courtyard stone plinth with geometric Shiraz paving
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.35, 7.4), pavingMat);
  courtyard.position.y = 0.18;
  courtyard.receiveShadow = true;
  root.add(courtyard);

  // Recessed Pink-Tiled Courtyard Side Arcade Wing (رواق صحن)
  const sideArcade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.25, 4.8), pinkTileMat);
  sideArcade.position.set(-3.45, 1.45, 1.0);
  sideArcade.castShadow = true;
  root.add(sideArcade);
  for (let az = -0.8; az <= 2.6; az += 1.12) {
    const bay = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 1.45, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x162442, roughness: 0.55 })
    );
    bay.position.set(-3.22, 1.12, az);
    root.add(bay);
  }

  // Persian Carpet Floor inside the Prayer Hall (شبستان)
  const carpetMat = new THREE.MeshStandardMaterial({
    map: textures.carpet,
    roughness: 0.84,
  });
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 4.0), carpetMat);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.37, -1.2);
  carpet.receiveShadow = true;
  root.add(carpet);

  // Back Pink-Tiled Wall with Pointed Arch Niches & Central Mehrab
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.85, 0.34), pinkTileMat);
  backWall.position.set(0, 1.76, -3.25);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);

  const mehrabMat = new THREE.MeshStandardMaterial({ color: 0x163563, roughness: 0.4 });
  [-1.95, 0, 1.95].forEach((nx, i) => {
    const niche = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.85, 0.14), mehrabMat);
    niche.position.set(nx, 1.35, -3.05);
    root.add(niche);
    if (i === 1) {
      const goldTrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.05, 6, 14, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.7, roughness: 0.25 })
      );
      goldTrim.position.set(0, 2.15, -2.96);
      root.add(goldTrim);
    }
  });

  // East-facing Stained-Glass Orsi Wall
  const orsiWallFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.85, 4.4), pinkTileMat);
  orsiWallFrame.position.set(3.1, 1.76, -1.2);
  orsiWallFrame.castShadow = true;
  root.add(orsiWallFrame);

  // Five Glowing Orsi Stained-Glass Windows casting colorful rays across the carpet
  const orsiGlassMat = new THREE.MeshStandardMaterial({
    map: textures.orsiGlass,
    emissiveMap: textures.orsiGlass,
    emissive: 0xffffff,
    emissiveIntensity: 1.05,
    roughness: 0.15,
  });
  nightGlowTargets.push({ material: orsiGlassMat, dayIntensity: 1.05, nightIntensity: 2.0 });

  const windowZ = [-2.55, -1.85, -1.15, -0.45, 0.25];
  const rayColors = [0xff4d7e, 0x2ec4b6, 0xf9c74f, 0x38b000, 0x9b5de5];

  windowZ.forEach((wz, idx) => {
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.92), orsiGlassMat);
    glass.position.set(2.92, 1.6, wz);
    glass.rotation.y = -Math.PI / 2;
    root.add(glass);

    // Wooden Orsi Lattice Frame (گره‌چینی)
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.75 });
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.9, 0.03), frameMat);
    mullionV.position.set(2.9, 1.6, wz);
    root.add(mullionV);
    [1.1, 1.6, 2.1].forEach((my) => {
      const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.56), frameMat);
      mullionH.position.set(2.9, my, wz);
      root.add(mullionH);
    });

    // Pointed arch crown above each Orsi window
    const archCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.36, 24, 1, false, 0, Math.PI),
      pinkTileMat
    );
    archCrown.rotation.z = Math.PI / 2;
    archCrown.position.set(3.1, 2.55, wz);
    root.add(archCrown);

    // Colorful Stained-Glass Light Beam
    const rayMat = new THREE.MeshBasicMaterial({
      color: rayColors[idx],
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.62), rayMat);
    ray.position.set(1.42, 1.12, wz);
    ray.rotation.z = -0.45;
    ray.rotation.y = Math.PI / 2;
    ray.userData = { baseOpacity: 0.28, phase: idx * 1.1, isBeam: true, basePosX: 1.42 };
    root.add(ray);
    rayMeshes.push(ray);

    // Glowing stained-glass pool projected onto the Persian carpet
    const poolMat = new THREE.MeshBasicMaterial({
      color: rayColors[idx],
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.46, 16), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.scale.set(1.65, 0.9, 1);
    const poolBaseX = 0.32 - (idx % 2) * 0.18;
    pool.position.set(poolBaseX, 0.385, wz);
    pool.userData = { baseOpacity: 0.38, phase: idx * 1.1, isPool: true, basePosX: poolBaseX };
    root.add(pool);
    rayMeshes.push(pool);
  });

  // Spiral-Carved Shabestan Columns with Carved Bases, Capitals & Brick Vault Ribbing
  [-1.65, 0.65].forEach((px) => {
    [-2.05, -0.35].forEach((pz) => {
      const colGroup = new THREE.Group();
      colGroup.position.set(px, 0.35, pz);

      const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.46), sandstoneMat);
      colBase.position.y = 0.09;
      colGroup.add(colBase);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 2.35, 24), sandstoneMat);
      core.position.y = 1.18;
      core.castShadow = true;
      colGroup.add(core);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.15, 0.24, 16), sandstoneMat);
      cap.position.y = 2.38;
      colGroup.add(cap);

      // Helical spiral ribs
      for (let r = 0; r < 7; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 12, 24), sandstoneMat);
        ring.position.y = 0.32 + r * 0.3;
        ring.rotation.x = Math.PI / 2 + 0.25;
        ring.rotation.z = r * 0.55;
        colGroup.add(ring);
      }
      root.add(colGroup);
    });
  });

  // Ornate Mosque Lanterns inside Prayer Hall
  const mLampMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffaa33,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  nightGlowTargets.push({ material: mLampMat, dayIntensity: 0.7, nightIntensity: 2.8 });
  [-0.5, 1.4].forEach((lx) => {
    const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), mLampMat);
    lamp.position.set(lx, 2.35, -1.2);
    root.add(lamp);
  });

  // Iconic Pink-Tiled Arched Iwan Facade & Turquoise Dome Crown
  const portalArch = new THREE.Mesh(new THREE.BoxGeometry(2.65, 3.35, 0.48), pinkTileMat);
  portalArch.position.set(-1.55, 2.0, 0.95);
  portalArch.castShadow = true;
  root.add(portalArch);

  const archCutout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.82, 0.52, 36, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x201533, roughness: 0.7 })
  );
  archCutout.rotation.z = Math.PI / 2;
  archCutout.rotation.y = Math.PI / 2;
  archCutout.position.set(-1.55, 1.48, 0.96);
  root.add(archCutout);

  const domeMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x3ed4c6,
    roughness: 0.3,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 44, 28, 0, Math.PI * 2, 0, Math.PI * 0.62),
    domeMat
  );
  dome.position.set(-1.55, 3.45, -1.55);
  dome.castShadow = true;
  root.add(dome);

  // Courtyard Reflecting Pool + Iconic Red Geranium Pots (شمعدانی‌های لب حوض)
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.26, 1.8), sandstoneMat);
  poolRim.position.set(0.65, 0.42, 2.2);
  root.add(poolRim);

  const poolWater = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.28, 1.45),
    new THREE.MeshStandardMaterial({
      color: 0x2ec4b6,
      emissive: 0x0d524c,
      emissiveIntensity: 0.35,
      roughness: 0.1,
    })
  );
  poolWater.position.set(0.65, 0.43, 2.2);
  root.add(poolWater);

  const potMat = new THREE.MeshStandardMaterial({ color: 0xb8663e, roughness: 0.8 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xe63961, roughness: 0.55 });
  [-0.55, 0.65, 1.85].forEach((gx) => {
    [1.35, 3.05].forEach((gz) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.16, 8), potMat);
      pot.position.set(gx, 0.62, gz);
      root.add(pot);
      const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), flowerMat);
      bloom.position.set(gx, 0.76, gz);
      root.add(bloom);
    });
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0.4, y: 2.6, z: -1.0, color: 0xff9bb8, size: 9, dayOpacity: 0.14, nightOpacity: 0.48 });

  return { group: root, rayMeshes };
}

/**
 * 3. Hafezieh (حافظیه): Ribbed octagonal turquoise dome on 8 carved columns, marble tomb, cypresses & roses
 */
function buildHafezieh(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();

  const marbleMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoPlaster || textures.courtyardPaving,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.02,
    color: 0xf7f0e4,
    roughness: 0.42,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: textures.qajarBrick || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.03,
    color: 0xd9ad7c,
    roughness: 0.78,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c95d,
    metalness: 0.72,
    roughness: 0.25,
  });

  // Stepped Octagonal Garden Terrace + Marble Entry Steps & Stone Benches
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.85, 0.32, 8), sandstoneMat);
  step1.position.y = 0.16;
  step1.receiveShadow = true;
  root.add(step1);

  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(3.32, 3.5, 0.36, 8), marbleMat);
  step2.position.y = 0.48;
  step2.castShadow = true;
  step2.receiveShadow = true;
  root.add(step2);

  // 4 Symmetrical Entry Staircases leading up to Hafez's Octagon Terrace
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rot) => {
    const stairGroup = new THREE.Group();
    stairGroup.rotation.y = rot;
    for (let s = 0; s < 3; s++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.34), marbleMat);
      st.position.set(0, 0.58 - s * 0.14, 3.25 + s * 0.32);
      st.receiveShadow = true;
      stairGroup.add(st);
    }
    root.add(stairGroup);
  });

  [-2.6, 2.6].forEach((bx) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.38), marbleMat);
    bench.position.set(bx, 0.45, 3.85);
    root.add(bench);
  });

  // 8 Slender Carved Columns via Shared Architectural Helper
  const colRadius = 2.08;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(angle) * colRadius;
    const cz = Math.sin(angle) * colRadius;

    const col = createClassicColumn({
      height: 2.48,
      radiusTop: 0.11,
      radiusBot: 0.135,
      shaftMat: marbleMat,
      baseMat: sandstoneMat,
      capMat: goldMat,
      radialSegments: 28,
    });
    col.position.set(cx, 0.65, cz);
    root.add(col);
  }

  // Entablature Cornice, Muqarnas Collar & Gold Frieze Band
  const muqarnasCollar = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.15, 0.24, 32), marbleMat);
  muqarnasCollar.position.y = 3.08;
  root.add(muqarnasCollar);

  const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.44, 2.44, 0.28, 32), sandstoneMat);
  ring.position.y = 3.26;
  ring.castShadow = true;
  root.add(ring);

  // Carved Marble Balustrade Posts & Rails around Upper Terrace (skipping staircase gaps)
  const postRadius = 3.12;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.PI / 16;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.34, 14), marbleMat);
    post.position.set(Math.cos(a) * postRadius, 0.82, Math.sin(a) * postRadius);
    root.add(post);

    if (i % 4 !== 3) {
      const nextA = ((i + 1) / 16) * Math.PI * 2 + Math.PI / 16;
      const rail = createBalconyRailing({
        x1: Math.cos(a) * postRadius,
        z1: Math.sin(a) * postRadius,
        x2: Math.cos(nextA) * postRadius,
        z2: Math.sin(nextA) * postRadius,
        y: 0.66,
        height: 0.28,
        railMat: marbleMat,
        spacing: 0.24,
      });
      root.add(rail);
    }
  }

  const goldFrieze = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.08, 8), goldMat);
  goldFrieze.position.y = 3.24;
  root.add(goldFrieze);

  // Iconic Ribbed Octagonal Turquoise-and-Gold Dome (کلاه فرنگی)
  const domeMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x35d6c6,
    roughness: 0.28,
    metalness: 0.18,
  });
  const dome = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.5, 8), domeMat);
  dome.position.y = 4.05;
  dome.castShadow = true;
  root.add(dome);

  // Golden ribs along the 8 dome edges
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.06), goldMat);
    rib.position.set(Math.cos(angle) * 1.18, 4.05, Math.sin(angle) * 1.18);
    rib.lookAt(0, 4.82, 0);
    root.add(rib);
  }

  // Multi-tier Brass Finial (علمک گنبد)
  const finialStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.55, 16), goldMat);
  finialStem.position.y = 5.02;
  root.add(finialStem);
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 20), goldMat);
  finialOrb.position.y = 4.9;
  root.add(finialOrb);

  // Marble Tombstone of Hafez beneath the pavilion
  const tombBase = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.16, 0.82), sandstoneMat);
  tombBase.position.y = 0.72;
  root.add(tombBase);

  const tomb = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 0.6), marbleMat);
  tomb.position.y = 0.9;
  tomb.castShadow = true;
  root.add(tomb);

  // Warm glowing poet lantern above tomb
  const poetGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe6a3,
    emissive: 0xffb74d,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  const poetLight = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), poetGlowMat);
  poetLight.position.y = 2.75;
  root.add(poetLight);
  nightGlowTargets.push({ material: poetGlowMat, dayIntensity: 0.7, nightIntensity: 3.1 });

  // Cypress & Rose Gardens framing Hafezieh
  [
    [-3.75, -2.55, 3.85],
    [3.75, -2.55, 3.85],
    [-4.0, 2.25, 3.35],
    [4.0, 2.25, 3.35],
  ].forEach(([cx, cz, h]) => {
    const tree = createCypressTree(h, 0.52);
    tree.position.set(cx, 0.15, cz);
    root.add(tree);
  });

  [
    [-2.55, 3.25],
    [2.55, 3.25],
    [-3.2, -0.2],
    [3.2, -0.2],
  ].forEach(([rx, rz]) => {
    const bush = createRoseBush(1.1);
    bush.position.set(rx, 0.15, rz);
    root.add(bush);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 2.8, z: 0, color: 0xffcf77, size: 9.5, dayOpacity: 0.12, nightOpacity: 0.5 });

  return { group: root };
}

/**
 * 4. Eram Garden (باغ ارم) — High-Resolution Three-Tier Qajar Palace Edition
 * Recessed 5-bay lower arcade, 10 fluted upper columns with gold capitals, wrought-iron balconies,
 * glowing arched French windows, sculpted Qajar tile lunette crown, twin stairs & illuminated reflecting pool.
 */
function buildEramGarden(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();

  const plasterMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoPlaster || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xfaf2e4,
    roughness: 0.56,
  });
  const corniceMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.44 });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x45d4c6,
    roughness: 0.34,
  });
  const cobaltMat = new THREE.MeshStandardMaterial({
    map: textures.cobaltTile || textures.turquoiseTile,
    color: 0x3b6cb8,
    roughness: 0.28,
  });
  const lunetteMat = new THREE.MeshStandardMaterial({
    map: textures.qajarLunette,
    roughness: 0.36,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2d1b, roughness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1d2636, metalness: 0.72, roughness: 0.34 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x356947, roughness: 0.9 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.68, roughness: 0.28 });

  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.28,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: winMat, dayIntensity: 0.28, nightIntensity: 2.0 });

  // 1. Garden Lawn Base & Flagstone Palace Terrace
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.24, 9.6), grassMat);
  lawn.position.y = 0.12;
  lawn.receiveShadow = true;
  root.add(lawn);

  const stoneTerrace = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.26, 3.25),
    new THREE.MeshStandardMaterial({ map: textures.courtyardPaving, color: 0xebd6b5, roughness: 0.76 })
  );
  stoneTerrace.position.set(0, 0.34, -2.55);
  stoneTerrace.receiveShadow = true;
  root.add(stoneTerrace);

  // Twin Front Staircases flanking central pool axis
  [-1.35, 1.35].forEach((sx) => {
    for (let st = 0; st < 3; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.28), corniceMat);
      step.position.set(sx, 0.42 - st * 0.1, -1.02 + st * 0.25);
      root.add(step);
    }
  });

  // 2. Three-Tiered Eram Qajar Palace Body
  const palaceBase = new THREE.Mesh(new THREE.BoxGeometry(5.95, 2.75, 2.3), plasterMat);
  palaceBase.position.set(0, 1.82, -2.85);
  palaceBase.castShadow = true;
  palaceBase.receiveShadow = true;
  root.add(palaceBase);

  // Ground-Floor 5-Bay Recessed Stone Arcade (طاق‌های همکف عمارت ارم)
  for (let b = -2; b <= 2; b++) {
    const bx = b * 1.1;
    const recess = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.92, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x162b4d, roughness: 0.55 })
    );
    recess.position.set(bx, 0.96, -1.68);
    root.add(recess);

    const door = createArchedWindow({
      width: 0.52,
      height: 0.84,
      frameMat: woodMat,
      glassMat: winMat,
      archMat: tileMat,
      depth: 0.1,
    });
    door.position.set(bx, 0.94, -1.64);
    root.add(door);
  }

  // Projecting 2nd-Floor Gallery Deck + Wrought-Iron Balcony Railing
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.18, 0.72), corniceMat);
  deck2.position.set(0, 1.56, -1.45);
  deck2.castShadow = true;
  root.add(deck2);

  root.add(
    createBalconyRailing({
      x1: -2.95,
      z1: -1.14,
      x2: 2.95,
      z2: -1.14,
      y: 1.65,
      height: 0.34,
      railMat: ironMat,
      spacing: 0.2,
    })
  );

  // Central Recessed Talar + Twin Flanking Fluted Columns on Upper Tiers
  const iwanRecess = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 1.42, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x183868, roughness: 0.45 })
  );
  iwanRecess.position.set(0, 2.38, -1.78);
  root.add(iwanRecess);

  [-2.7, -1.9, -1.05, 1.05, 1.9, 2.7].forEach((vx) => {
    const col = createClassicColumn({
      height: 1.52,
      radiusTop: 0.08,
      radiusBot: 0.1,
      shaftMat: corniceMat,
      baseMat: plasterMat,
      capMat: goldMat,
      radialSegments: 24,
    });
    col.position.set(vx, 1.64, -1.26);
    root.add(col);
  });

  // Side 7-Color Cobalt-Lapis Tile Pilasters + Glowing Upper Arched French Windows
  [-2.35, 2.35].forEach((px) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.38, 0.12), cobaltMat);
    panel.position.set(px, 2.36, -1.65);
    root.add(panel);
  });

  [-1.55, 0, 1.55].forEach((wx) => {
    const isCenter = wx === 0;
    const win = createArchedWindow({
      width: isCenter ? 0.85 : 0.62,
      height: 0.98,
      frameMat: woodMat,
      glassMat: winMat,
      archMat: lunetteMat,
      depth: 0.1,
    });
    win.position.set(wx, 2.2, isCenter ? -1.56 : -1.65);
    root.add(win);
  });

  // 3. Rooftop Molded Cornice, Parapet Merlons & Sculpted Qajar Floral Lunette Pediment (سنتوری قاجاری)
  const roofCornice = new THREE.Mesh(new THREE.BoxGeometry(6.25, 0.2, 2.65), corniceMat);
  roofCornice.position.set(0, 3.22, -2.55);
  roofCornice.castShadow = true;
  root.add(roofCornice);

  for (let mx = -2.8; mx <= 2.8; mx += 0.56) {
    if (Math.abs(mx) < 1.4) continue;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.14), corniceMat);
    post.position.set(mx, 3.42, -1.32);
    root.add(post);
  }

  // Iconic Triple-Crescent Eram Crown Pediments (۳ سنتوری هلالی عمارت ارم)
  const pedimentRim = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.42, 0.26, 44, 1, false, -Math.PI / 2, Math.PI),
    corniceMat
  );
  pedimentRim.rotation.z = Math.PI / 2;
  pedimentRim.rotation.y = Math.PI / 2;
  pedimentRim.position.set(0, 3.3, -1.42);
  pedimentRim.castShadow = true;
  root.add(pedimentRim);

  const lunetteFace = createCurvedLunettePanel(1.3, lunetteMat);
  lunetteFace.position.set(0, 3.32, -1.27);
  root.add(lunetteFace);

  [-2.05, 2.05].forEach((px) => {
    const sidePedRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.76, 0.22, 32, 1, false, -Math.PI / 2, Math.PI),
      corniceMat
    );
    sidePedRim.rotation.z = Math.PI / 2;
    sidePedRim.rotation.y = Math.PI / 2;
    sidePedRim.position.set(px, 3.3, -1.45);
    root.add(sidePedRim);

    const sideFace = createCurvedLunettePanel(0.68, cobaltMat);
    sideFace.position.set(px, 3.31, -1.33);
    root.add(sideFace);
  });

  const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 20), goldMat);
  crownSpire.position.set(0, 4.92, -1.42);
  root.add(crownSpire);

  // 4. Long Central Reflecting Pool with Textured Shimmering Water, Stone Coping & Lamp Posts
  const poolRim = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.26, 5.15),
    new THREE.MeshStandardMaterial({ map: textures.sandstone, color: 0xe6cda6, roughness: 0.72 })
  );
  poolRim.position.set(0, 0.34, 1.52);
  poolRim.receiveShadow = true;
  root.add(poolRim);

  const poolWater = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.28, 4.72),
    new THREE.MeshStandardMaterial({
      map: textures.riverWater || null,
      color: 0x2ec4b6,
      emissive: 0x0b4c47,
      emissiveIntensity: 0.42,
      roughness: 0.08,
      metalness: 0.32,
    })
  );
  poolWater.position.set(0, 0.35, 1.52);
  root.add(poolWater);

  // Antique Lamp Posts flanking Reflecting Pool
  const lampGlow = new THREE.MeshStandardMaterial({
    color: 0xffe5a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  nightGlowTargets.push({ material: lampGlow, dayIntensity: 0.55, nightIntensity: 2.6 });
  [-1.45, 1.45].forEach((lx) => {
    [-0.45, 3.45].forEach((lz) => {
      const lamp = createPalaceLamp(ironMat, lampGlow, 0.68);
      lamp.position.set(lx, 0.24, lz);
      root.add(lamp);
    });
  });

  // Multi-jet Fountain Plume
  const fountainJet = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.78, 20),
    new THREE.MeshStandardMaterial({
      color: 0xdffcf9,
      transparent: true,
      opacity: 0.82,
      roughness: 0.1,
    })
  );
  fountainJet.position.set(0, 0.84, 1.52);
  root.add(fountainJet);

  // Symmetrical Avenue of Tall Shiraz Cypresses, Orange Trees & Roses
  [-2.75, 2.75].forEach((sideX) => {
    [-0.2, 1.65, 3.5].forEach((tz, i) => {
      const cypress = createCypressTree(3.85 - i * 0.2, 0.52);
      cypress.position.set(sideX, 0.2, tz);
      root.add(cypress);
    });
    const orange = createOrangeTree(0.95);
    orange.position.set(sideX * 0.72, 0.2, 2.55);
    root.add(orange);

    const rose = createRoseBush(0.9);
    rose.position.set(sideX * 0.7, 0.2, 0.55);
    root.add(rose);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 3.0, z: -0.4, color: 0xffe099, size: 9.5, nightOpacity: 0.44 });

  return { group: root, fountainJet };
}

/**
 * 5. Arg of Karim Khan & Vakil Bazaar (ارگ کریمخان و بازار وکیل)
 * Crenellated brick bastions with geometric patterns, leaning SE tower, studded gate, and Vakil Bazaar domes
 */
function buildArgAndBazaar(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brick,
    bumpMap: textures.brickBump,
    bumpScale: 0.06,
    color: 0xd8895e,
    roughness: 0.78,
  });
  const plainBrickMat = new THREE.MeshStandardMaterial({
    map: textures.brick,
    bumpMap: textures.brickBump,
    bumpScale: 0.04,
    color: 0xc27048,
    roughness: 0.85,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x3ed4c6,
    roughness: 0.34,
  });
  const lunetteMat = new THREE.MeshStandardMaterial({ map: textures.qajarLunette, roughness: 0.36 });

  // Paved Brick Citadel Courtyard (حیاط آجرفرش ارگ)
  const citadelFloor = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.2, 5.0),
    new THREE.MeshStandardMaterial({
      map: textures.courtyardPaving,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.025,
      color: 0xe3cba6,
      roughness: 0.8,
    })
  );
  citadelFloor.position.y = 0.1;
  citadelFloor.receiveShadow = true;
  root.add(citadelFloor);

  // Citadel Walls + Recessed Brick Blind-Arcades + Crenellated Battlements (قوس‌های آجری و کنگره دژ)
  const wallSpecs = [
    { w: 5.4, h: 2.35, d: 0.55, x: 0, z: -2.4, axis: 'x' },
    { w: 5.4, h: 2.35, d: 0.55, x: 0, z: 2.4, axis: 'x' },
    { w: 0.55, h: 2.35, d: 4.8, x: -2.45, z: 0, axis: 'z' },
    { w: 0.55, h: 2.35, d: 4.8, x: 2.45, z: 0, axis: 'z' },
  ];
  wallSpecs.forEach((ws) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ws.w, ws.h, ws.d), brickMat);
    wall.position.set(ws.x, ws.h / 2 + 0.1, ws.z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    root.add(wall);

    // Recessed Brick Blind-Arch Pilasters along the fortress walls
    for (let t = -1.8; t <= 1.8; t += 0.9) {
      if (ws.axis === 'x' && ws.z > 0 && Math.abs(t) < 1.1) continue;
      const pilaster = new THREE.Mesh(
        new THREE.BoxGeometry(ws.axis === 'x' ? 0.16 : ws.d + 0.08, ws.h * 0.86, ws.axis === 'z' ? 0.16 : ws.d + 0.08),
        plainBrickMat
      );
      pilaster.position.set(ws.axis === 'x' ? t : ws.x, ws.h * 0.48 + 0.1, ws.axis === 'z' ? t : ws.z);
      root.add(pilaster);
    }

    // Battlement merlons along the top of the wall
    for (let t = -2.0; t <= 2.0; t += 0.58) {
      if (ws.axis === 'x' && ws.z > 0 && Math.abs(t) < 1.0) continue; // Keep portal clear
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.28), plainBrickMat);
      merlon.position.set(
        ws.axis === 'x' ? t : ws.x,
        ws.h + 0.23,
        ws.axis === 'z' ? t : ws.z
      );
      root.add(merlon);
    }
  });

  // Four Cylindrical Corner Bastions with Conical Caps (preserving iconic SE tilt!)
  const towerPositions = [
    { x: -2.6, z: -2.5, tilt: 0 },
    { x: 2.6, z: -2.5, tilt: 0 },
    { x: -2.6, z: 2.5, tilt: 0 },
    { x: 2.6, z: 2.5, tilt: 0.06 }, // Famous leaning tower of Arg Karim Khan
  ];

  towerPositions.forEach((tp) => {
    const towerGroup = new THREE.Group();
    towerGroup.position.set(tp.x, 0.1, tp.z);
    towerGroup.rotation.z = -tp.tilt;

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 3.25, 32), brickMat);
    shaft.position.y = 1.62;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    towerGroup.add(shaft);

    // Horizontal Brick Cornice Band & Arrow-Slit Embrasures
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.14, 32), plainBrickMat);
    band.position.y = 2.45;
    towerGroup.add(band);

    for (let s = 0; s < 4; s++) {
      const slitAngle = (s / 4) * Math.PI * 2 + Math.PI / 4;
      const slit = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.42, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x2d170e, roughness: 0.9 })
      );
      slit.position.set(Math.cos(slitAngle) * 0.7, 2.0, Math.sin(slitAngle) * 0.7);
      slit.rotation.y = -slitAngle;
      towerGroup.add(slit);
    }

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.28, 32), plainBrickMat);
    crown.position.y = 3.35;
    towerGroup.add(crown);

    // Tower ring of battlements
    for (let b = 0; b < 8; b++) {
      const ang = (b / 8) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.2), plainBrickMat);
      tooth.position.set(Math.cos(ang) * 0.64, 3.58, Math.sin(ang) * 0.64);
      tooth.rotation.y = -ang;
      towerGroup.add(tooth);
    }

    root.add(towerGroup);
  });

  // Tiled Entrance Iwan Portal + Arched Tympanum + Wooden Studded Gate
  const portal = new THREE.Mesh(new THREE.BoxGeometry(1.92, 2.85, 0.78), tileMat);
  portal.position.set(0, 1.52, 2.52);
  portal.castShadow = true;
  root.add(portal);

  const portalArchTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.08, 14, 32, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.65, roughness: 0.28 })
  );
  portalArchTrim.position.set(0, 1.85, 2.93);
  root.add(portalArchTrim);

  const portalLunette = createCurvedLunettePanel(0.64, lunetteMat);
  portalLunette.position.set(0, 1.86, 2.94);
  root.add(portalLunette);

  const gateDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 1.65, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x3b2217, roughness: 0.78 })
  );
  gateDoor.position.set(0, 0.92, 2.54);
  root.add(gateDoor);

  // Brass Gate Studs & Knockers on Citadel Door
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.8, roughness: 0.25 });
  [-0.22, 0.22].forEach((kx) => {
    const knocker = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 14), brassMat);
    knocker.position.set(kx, 0.92, 2.94);
    root.add(knocker);
  });

  // Inner Courtyard Garden Pool & Orange Trees
  const innerPool = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 0.2, 1.55),
    new THREE.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.15 })
  );
  innerPool.position.set(0, 0.25, 0);
  root.add(innerPool);

  const innerOrange = createOrangeTree(0.78);
  innerOrange.position.set(-1.32, 0.2, -1.0);
  root.add(innerOrange);

  // Adjacent Vakil Bazaar Vaulted Brick Domes (گنبدهای بازار وکیل) with Glowing Skylights
  const skylightMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffaa33,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  nightGlowTargets.push({ material: skylightMat, dayIntensity: 0.45, nightIntensity: 2.6 });

  const awningColors = [0xd64550, 0x2ec4b6, 0xf0c45d, 0x3d5a80, 0xeb93a9];

  for (let i = 0; i < 5; i++) {
    const bz = -2.1 + i * 1.05;
    const bx = 4.25;

    const bazaarBase = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.18, 0.98), plainBrickMat);
    bazaarBase.position.set(bx, 0.65, bz);
    bazaarBase.castShadow = true;
    bazaarBase.receiveShadow = true;
    root.add(bazaarBase);

    const vaultDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56),
      brickMat
    );
    vaultDome.position.set(bx, 1.22, bz);
    vaultDome.castShadow = true;
    root.add(vaultDome);

    const skylight = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 18), skylightMat);
    skylight.position.set(bx, 1.78, bz);
    root.add(skylight);

    // Colorful Bazaar Stall Awning (سایه‌بان حجره‌های بازار وکیل) + Rolled Persian Rugs
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.08, 0.72),
      new THREE.MeshStandardMaterial({ color: awningColors[i], roughness: 0.7 })
    );
    awning.position.set(bx + 0.8, 0.85, bz);
    awning.rotation.z = -0.35;
    root.add(awning);

    const rugRoll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.52, 8),
      new THREE.MeshStandardMaterial({ color: awningColors[(i + 2) % awningColors.length], roughness: 0.8 })
    );
    rugRoll.rotation.x = Math.PI / 2;
    rugRoll.position.set(bx + 0.76, 0.25, bz);
    root.add(rugRoll);
  }

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0.5, y: 3.8, z: 2.0, color: 0xffb66b, size: 10.5, nightOpacity: 0.44 });

  return { group: root };
}

/**
 * 6. Quran Gate (دروازه قرآن شیراز)
 * Grand arched gateway with turquoise tiled frieze, side arches, and flanking mountain cliffs
 */
function buildQuranGate(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.ashlarStone || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.04,
    color: 0xe2d4bc,
    roughness: 0.8,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.cobaltTile || textures.turquoiseTile,
    color: 0x3b7ad6,
    roughness: 0.3,
  });

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.16, 6.4),
    new THREE.MeshStandardMaterial({
      map: textures.courtyardPaving,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.025,
      color: 0xcbb28e,
      roughness: 0.84,
    })
  );
  road.position.y = 0.08;
  road.receiveShadow = true;
  root.add(road);

  // Main Gateway Piers & Carved Stone Molding Base Plinths
  [-1.95, 1.95].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.35, 1.52), stoneMat);
    plinth.position.set(px, 0.25, 0);
    root.add(plinth);

    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.95, 1.35), stoneMat);
    pier.position.set(px, 1.55, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    root.add(pier);
  });

  // Inner Ribbed Vault Tunnel Soffit + Carved Columns flanking Central Arch
  const gateLampMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffb347,
    emissiveIntensity: 0.55,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: gateLampMat, dayIntensity: 0.55, nightIntensity: 2.7 });
  [-1.36, 1.36].forEach((cx) => {
    [-0.68, 0.68].forEach((cz) => {
      const col = createClassicColumn({
        height: 2.2,
        radiusTop: 0.08,
        radiusBot: 0.1,
        shaftMat: stoneMat,
        capMat: tileMat,
        radialSegments: 24,
      });
      col.position.set(cx, 0.16, cz);
      root.add(col);
    });
    const gateLamp = createPalaceLamp(new THREE.MeshStandardMaterial({ color: 0x222c3c, metalness: 0.6 }), gateLampMat, 0.62);
    gateLamp.position.set(cx, 0.16, 1.05);
    root.add(gateLamp);
  });

  const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.25, 1.4), stoneMat);
  bridgeTop.position.set(0, 3.45, 0);
  bridgeTop.castShadow = true;
  root.add(bridgeTop);

  // Turquoise Tiled Inscription Frieze
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.52, 1.46), tileMat);
  frieze.position.set(0, 3.55, 0);
  root.add(frieze);

  // Arch Crown Ring
  const archRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.2, 16, 44, Math.PI),
    tileMat
  );
  archRing.position.set(0, 2.2, 0.65);
  root.add(archRing);

  const archRingBack = archRing.clone();
  archRingBack.position.z = -0.65;
  root.add(archRingBack);

  // Flanking Stone Stairs & Battlement Crenellations on Quran Gate
  [-2.8, 2.8].forEach((sx) => {
    for (let st = 0; st < 5; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.9), stoneMat);
      step.position.set(sx + (sx > 0 ? st * 0.22 : -st * 0.22), 1.4 - st * 0.26, 0);
      root.add(step);
    }
  });

  for (let bx = -2.2; bx <= 2.2; bx += 0.55) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.24), stoneMat);
    merlon.position.set(bx, 4.18, 0.55);
    root.add(merlon);
  }

  // Side Pedestrian Arches & Upper Quran Chamber Windows
  [-2.0, 2.0].forEach((ax) => {
    const sideArch = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.08, 14, 32, Math.PI),
      tileMat
    );
    sideArch.position.set(ax, 1.55, 0.68);
    root.add(sideArch);
  });

  const quranWinGlass = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.35,
    roughness: 0.22,
  });
  const quranWood = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.72 });
  nightGlowTargets.push({ material: quranWinGlass, dayIntensity: 0.35, nightIntensity: 2.1 });

  [-1.2, 0, 1.2].forEach((wx) => {
    const upperWin = createArchedWindow({
      width: 0.54,
      height: 0.56,
      frameMat: quranWood,
      glassMat: quranWinGlass,
      archMat: tileMat,
      depth: 1.5,
    });
    upperWin.position.set(wx, 3.04, 0);
    root.add(upperWin);
  });

  // Flanking Decorative Cypresses
  [-3.2, 3.2].forEach((cx) => {
    const tree = createCypressTree(3.1, 0.45);
    tree.position.set(cx, 0.1, -1.2);
    root.add(tree);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 2.8, z: 1.0, color: 0x5be3d6, size: 9.5, nightOpacity: 0.45 });

  return { group: root };
}

/**
 * 7. Saadiyeh (آرامگاه سعدی)
 * White travertine colonnade, octagonal turquoise dome, and sunken fish spring pool
 */
function buildSaadiyeh(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const travertineMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoPlaster || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xfbf7ee,
    roughness: 0.45,
  });
  const pavingMat = new THREE.MeshStandardMaterial({
    map: textures.courtyardPaving,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xe4dacc,
    roughness: 0.62,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x35d6c6,
    roughness: 0.3,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.72, roughness: 0.25 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.35, 6.8), pavingMat);
  plinth.position.y = 0.18;
  plinth.receiveShadow = true;
  root.add(plinth);

  // Wide Front Travertine Steps & Stone Balustrades
  for (let st = 0; st < 3; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.34), travertineMat);
    step.position.set(0, 0.36 - st * 0.1, 3.35 + st * 0.32);
    root.add(step);
  }

  // Main Pavilion Body & 8 Fluted Travertine Colonnade Columns
  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.48, 2.45), travertineMat);
  hall.position.set(0, 1.56, -1.35);
  hall.castShadow = true;
  root.add(hall);

  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const col = createClassicColumn({
      height: 2.38,
      radiusTop: 0.105,
      radiusBot: 0.13,
      shaftMat: travertineMat,
      capMat: goldMat,
      radialSegments: 28,
    });
    col.position.set(i * 0.78, 0.36, -0.05);
    root.add(col);
  }

  // Flanking Veranda Stained Windows & Roof Cornice Parapet
  const sWinMat = new THREE.MeshStandardMaterial({
    color: 0xffe5a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.3,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: sWinMat, dayIntensity: 0.3, nightIntensity: 2.0 });
  const sWood = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.72 });
  [-1.95, 1.95].forEach((wx) => {
    const win = createArchedWindow({
      width: 0.62,
      height: 1.35,
      frameMat: sWood,
      glassMat: sWinMat,
      archMat: tileMat,
      depth: 0.1,
    });
    win.position.set(wx, 1.48, -0.14);
    root.add(win);
  });

  // High Central Tiled Portal Archway + Interior Marble Tomb & Hanging Sanctuary Lantern
  [-0.6, 0.6].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.78, 0.48), tileMat);
    pier.position.set(px, 1.72, -0.05);
    pier.castShadow = true;
    root.add(pier);
  });

  const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.88, 0.48), tileMat);
  portalHeader.position.set(0, 2.68, -0.05);
  portalHeader.castShadow = true;
  root.add(portalHeader);

  const archGoldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 12, 32, Math.PI), goldMat);
  archGoldTrim.position.set(0, 1.85, 0.2);
  root.add(archGoldTrim);

  const tombArch = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 1.92, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x152d4f, roughness: 0.5 })
  );
  tombArch.position.set(0, 1.32, -0.23);
  root.add(tombArch);

  // Visible Carved Marble Tombstone & Hanging Poet Lantern inside Open Sanctuary Niche
  const sTomb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 0.38), travertineMat);
  sTomb.position.set(0, 0.46, 0.0);
  const sLanternCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), goldMat);
  sLanternCord.position.set(0, 2.04, 0.0);
  const sLantern = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), sWinMat);
  sLantern.position.set(0, 1.8, 0.0);
  root.add(sTomb, sLanternCord, sLantern);

  // Turquoise Dome with Ribbed Collar & Gold Finial
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.58),
    tileMat
  );
  dome.position.set(0, 2.75, -1.35);
  dome.castShadow = true;
  root.add(dome);

  const domeCollar = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.06, 12, 44), goldMat);
  domeCollar.rotation.x = Math.PI / 2;
  domeCollar.position.set(0, 2.8, -1.35);
  root.add(domeCollar);

  const domeFinial = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.48, 20), goldMat);
  domeFinial.position.set(0, 4.35, -1.35);
  root.add(domeFinial);

  // Sunken Turquoise Fish Pool with Stepped Octagonal Coping & Lamp Posts
  const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.62, 0.26, 8), travertineMat);
  poolRim.position.set(0, 0.38, 1.92);
  root.add(poolRim);

  const poolWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.24, 1.24, 0.28, 8),
    new THREE.MeshStandardMaterial({
      map: textures.riverWater || null,
      color: 0x2ec4b6,
      emissive: 0x0b4b45,
      emissiveIntensity: 0.4,
      roughness: 0.1,
    })
  );
  poolWater.position.set(0, 0.39, 1.92);
  root.add(poolWater);

  const ironPost = new THREE.MeshStandardMaterial({ color: 0x1e2838, metalness: 0.65 });
  [-1.95, 1.95].forEach((lx) => {
    const lmp = createPalaceLamp(ironPost, sWinMat, 0.65);
    lmp.position.set(lx, 0.34, 2.35);
    root.add(lmp);
  });

  [-2.9, 2.9].forEach((cx) => {
    const cy = createCypressTree(3.5, 0.48);
    cy.position.set(cx, 0.2, 1.2);
    root.add(cy);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 3.0, z: 0.4, color: 0x88f5ea, size: 9.0, nightOpacity: 0.44 });

  return { group: root };
}

/**
 * 8. Narenjestan-e Qavam (نارنجستان قوام)
 * Enclosed paved urban Qajar courtyard (no lawn!), 3-sided brick/tile walls, mirror porch & sunken orange beds
 */
function buildNarenjestan(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const plasterMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoPlaster || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xf2dfc2,
    roughness: 0.64,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.qajarBrick || textures.brick,
    bumpMap: textures.brickBump,
    bumpScale: 0.04,
    color: 0xdfb888,
    roughness: 0.76,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x45d4c6,
    roughness: 0.34,
  });
  const lunetteMat = new THREE.MeshStandardMaterial({ map: textures.qajarLunette, roughness: 0.36 });
  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0xdff6ff,
    emissive: 0x3b6f8c,
    emissiveIntensity: 0.35,
    metalness: 0.85,
    roughness: 0.12,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.72 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.35,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: mirrorMat, dayIntensity: 0.35, nightIntensity: 1.5 });
  nightGlowTargets.push({ material: winMat, dayIntensity: 0.35, nightIntensity: 2.1 });

  // Paved Brick & Stone Courtyard
  const courtyard = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.26, 7.8),
    new THREE.MeshStandardMaterial({
      map: textures.courtyardPaving,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.025,
      color: 0xe6cda6,
      roughness: 0.8,
    })
  );
  courtyard.position.y = 0.13;
  courtyard.receiveShadow = true;
  root.add(courtyard);

  const mainHouse = new THREE.Mesh(new THREE.BoxGeometry(6.3, 2.38, 1.95), plasterMat);
  mainHouse.position.set(0, 1.44, -2.58);
  mainHouse.castShadow = true;
  root.add(mainHouse);

  // Enclosed U-Shaped Brick Courtyard Facades with Arched Bay Windows
  [-3.2, 3.2].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.78, 5.4), brickMat);
    wing.position.set(wx, 1.12, 0.85);
    wing.castShadow = true;
    root.add(wing);

    [-0.6, 0.85, 2.3].forEach((wz) => {
      const sideBay = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.95, 0.75),
        new THREE.MeshStandardMaterial({ color: 0x182b4a, roughness: 0.5 })
      );
      sideBay.position.set(wx > 0 ? wx - 0.34 : wx + 0.34, 1.05, wz);
      root.add(sideBay);
    });
  });

  // Sparkling Mirror-Worked Porch + Fluted Columns + Qajar Floral Lunette Crown
  const mirrorPorch = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.02, 0.44), mirrorMat);
  mirrorPorch.position.set(0, 1.35, -1.52);
  root.add(mirrorPorch);

  const porchTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.08, 14, 36, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.7, roughness: 0.25 })
  );
  porchTrim.position.set(0, 1.52, -1.3);
  root.add(porchTrim);

  const porchLunette = createCurvedLunettePanel(0.9, lunetteMat);
  porchLunette.position.set(0, 1.52, -1.29);
  root.add(porchLunette);

  [-0.92, 0.92].forEach((vx) => {
    const col = createClassicColumn({
      height: 2.02,
      radiusTop: 0.08,
      radiusBot: 0.1,
      shaftMat: plasterMat,
      capMat: tileMat,
      radialSegments: 24,
    });
    col.position.set(vx, 0.28, -1.36);
    root.add(col);
  });

  [-2.25, -1.55, 1.55, 2.25].forEach((fx) => {
    const win = createArchedWindow({
      width: 0.48,
      height: 1.15,
      frameMat: woodMat,
      glassMat: winMat,
      archMat: tileMat,
      depth: 0.1,
    });
    win.position.set(fx, 1.38, -1.58);
    root.add(win);
  });

  // Stone-Coped Central Turquoise Howz + Courtyard Lamps + 4 Sunken Sour-Orange Beds
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 4.25), plasterMat);
  poolRim.position.set(0, 0.27, 1.25);
  root.add(poolRim);

  const pool = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.26, 3.98),
    new THREE.MeshStandardMaterial({
      map: textures.riverWater || null,
      color: 0x2ec4b6,
      roughness: 0.1,
    })
  );
  pool.position.set(0, 0.28, 1.25);
  root.add(pool);

  const lampPost = new THREE.MeshStandardMaterial({ color: 0x1f2836, metalness: 0.65 });
  [-0.95, 0.95].forEach((lx) => {
    const lmp = createPalaceLamp(lampPost, winMat, 0.62);
    lmp.position.set(lx, 0.26, 2.95);
    root.add(lmp);
  });

  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3a6e47, roughness: 0.9 });
  [
    [-1.85, 0.15],
    [1.85, 0.15],
    [-1.85, 2.35],
    [1.85, 2.35],
  ].forEach(([ox, oz]) => {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 1.35), soilMat);
    bed.position.set(ox, 0.27, oz);
    root.add(bed);
    const orange = createOrangeTree(0.9);
    orange.position.set(ox, 0.28, oz);
    root.add(orange);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 2.6, z: -0.2, color: 0xffe099, size: 8.5, nightOpacity: 0.42 });

  return { group: root };
}

/**
 * 9. Shapouri Mansion (عمارت شاپوری شیراز) — High-Resolution Architectural Edition
 * Curved two-story Pahlavi villa, ground-floor stone arcade, 12 fluted columns with capitals,
 * wrought-iron balcony, scalloped mosaic pediment, twin rooftop cupolas, and multi-lobed floral fountain pool.
 */
function buildShapouri(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const sceneGroup = new THREE.Group();
  sceneGroup.rotation.y = -0.68; // Face SW camera head-on with subtle 3/4 depth
  root.add(sceneGroup);

  const stoneBaseMat = new THREE.MeshStandardMaterial({
    map: textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.035,
    color: 0xe3cca6,
    roughness: 0.72,
  });
  const plasterMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoPlaster || textures.sandstone,
    color: 0xfaf3e8,
    roughness: 0.52,
  });
  const corniceMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf2,
    roughness: 0.44,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofTile || null,
    color: 0xb84c30,
    roughness: 0.64,
  });
  const woodFrameMat = new THREE.MeshStandardMaterial({
    color: 0x4b2e1b,
    roughness: 0.72,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1c2533,
    metalness: 0.72,
    roughness: 0.35,
  });
  const tileFrameMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x2ec4b6,
    roughness: 0.32,
  });
  const pedimentMat = new THREE.MeshStandardMaterial({
    map: textures.shapouriPediment,
    roughness: 0.36,
  });
  const glassGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.28,
    roughness: 0.22,
    metalness: 0.35,
  });
  nightGlowTargets.push({ material: glassGlowMat, dayIntensity: 0.28, nightIntensity: 1.85 });

  // 1. High-Res Circular Garden Lawn & Sandstone Flagstone Walkway
  const circularLawn = new THREE.Mesh(
    new THREE.CylinderGeometry(4.85, 4.95, 0.24, 64),
    new THREE.MeshStandardMaterial({ color: 0x356947, roughness: 0.88 })
  );
  circularLawn.position.y = 0.12;
  circularLawn.receiveShadow = true;
  sceneGroup.add(circularLawn);

  const stoneWalk = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 4.45, 64),
    new THREE.MeshStandardMaterial({
      map: textures.sandstone,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.025,
      color: 0xdfcba8,
      roughness: 0.8,
    })
  );
  stoneWalk.rotation.x = -Math.PI / 2;
  stoneWalk.position.y = 0.245;
  stoneWalk.receiveShadow = true;
  sceneGroup.add(stoneWalk);

  // 2. Stepped Sandstone Plinth & Ground Floor Stone Arcade (طبقه همکف با طاق‌های سنگی)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.28, 3.05), stoneBaseMat);
  plinth.position.set(0, 0.36, -1.75);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  sceneGroup.add(plinth);

  const groundCore = new THREE.Mesh(new THREE.BoxGeometry(5.65, 1.38, 2.3), stoneBaseMat);
  groundCore.position.set(0, 1.18, -1.92);
  groundCore.castShadow = true;
  groundCore.receiveShadow = true;
  sceneGroup.add(groundCore);

  // 7 Ground-Floor Arched Veranda Bays (8 stone piers + recessed arched French doors)
  for (let i = 0; i < 8; i++) {
    const px = -2.66 + i * 0.76;
    const isCenter = i === 3 || i === 4;
    const pz = isCenter ? -0.32 : -0.58;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.38, 0.28), stoneBaseMat);
    pier.position.set(px, 1.18, pz);
    pier.castShadow = true;
    sceneGroup.add(pier);

    if (i < 7) {
      const bayX = px + 0.38;
      const bayZ = i === 3 ? -0.32 : i === 2 || i === 4 ? -0.45 : -0.58;
      // Arched lintel with tile spandrel
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.22), stoneBaseMat);
      lintel.position.set(bayX, 1.76, bayZ);
      sceneGroup.add(lintel);

      if (i === 2 || i === 4) {
        const tilePanel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.08), tileFrameMat);
        tilePanel.position.set(i === 2 ? bayX - 0.14 : bayX + 0.14, 1.18, bayZ + 0.08);
        sceneGroup.add(tilePanel);
      }

      // Wooden-framed glowing French door inside bay
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.18, 0.1), woodFrameMat);
      doorFrame.position.set(bayX, 1.09, -0.78);
      sceneGroup.add(doorFrame);

      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.02, 0.12), glassGlowMat);
      doorGlass.position.set(bayX, 1.09, -0.77);
      sceneGroup.add(doorGlass);
    }
  }

  // 3. Upper Floor Main Body & Curved Colonnaded Veranda Deck (ایوان ستون‌دار طبقه دوم)
  const upperDeckMain = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.22, 2.75), corniceMat);
  upperDeckMain.position.set(0, 1.96, -1.62);
  upperDeckMain.castShadow = true;
  sceneGroup.add(upperDeckMain);

  // Projecting central semi-circular rotunda deck + side rounded wings
  const centralRotunda = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.42, 0.22, 40, 1, false, -Math.PI / 2, Math.PI),
    corniceMat
  );
  centralRotunda.rotation.y = Math.PI;
  centralRotunda.position.set(0, 1.96, -0.45);
  centralRotunda.castShadow = true;
  sceneGroup.add(centralRotunda);

  [-2.35, 2.35].forEach((wx) => {
    const wingDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 0.22, 28),
      corniceMat
    );
    wingDeck.position.set(wx, 1.96, -0.78);
    wingDeck.castShadow = true;
    sceneGroup.add(wingDeck);
  });

  // Upper Floor Plaster Hall
  const upperHall = new THREE.Mesh(new THREE.BoxGeometry(5.35, 1.56, 2.05), plasterMat);
  upperHall.position.set(0, 2.82, -1.98);
  upperHall.castShadow = true;
  upperHall.receiveShadow = true;
  sceneGroup.add(upperHall);

  // 9 Tall Arched French Windows across upper facade
  for (let w = -4; w <= 4; w++) {
    const wx = w * 0.56;
    const isCenterWindow = w === 0;
    const frameW = isCenterWindow ? 0.54 : 0.4;
    const frameH = isCenterWindow ? 1.24 : 1.08;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(frameW, frameH, 0.1), woodFrameMat);
    frame.position.set(wx, 2.68, -0.94);
    sceneGroup.add(frame);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(frameW - 0.1, frameH - 0.14, 0.12),
      glassGlowMat
    );
    glass.position.set(wx, 2.66, -0.93);
    sceneGroup.add(glass);

    // Stained-glass fanlight arch above each upper window
    const fanlight = new THREE.Mesh(
      new THREE.CylinderGeometry(frameW * 0.48, frameW * 0.48, 0.1, 16, 1, false, 0, Math.PI),
      isCenterWindow ? tileFrameMat : pedimentMat
    );
    fanlight.rotation.z = Math.PI / 2;
    fanlight.rotation.y = Math.PI / 2;
    fanlight.position.set(wx, 2.68 + frameH * 0.5, -0.93);
    sceneGroup.add(fanlight);
  }

  // 12 High-Resolution Fluted Plaster Columns with Stepped Bases & Qajar Capitals
  const columnCoords = [
    [-2.82, -0.68],
    [-2.35, -0.18],
    [-1.88, -0.35],
    [-1.25, -0.25],
    [-0.78, 0.45],
    [-0.28, 0.82],
    [0.28, 0.82],
    [0.78, 0.45],
    [1.25, -0.25],
    [1.88, -0.35],
    [2.35, -0.18],
    [2.82, -0.68],
  ];

  columnCoords.forEach(([cx, cz]) => {
    const colGroup = new THREE.Group();
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), stoneBaseMat);
    basePlinth.position.y = 0.07;

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.095, 1.38, 20),
      corniceMat
    );
    shaft.position.y = 0.82;
    shaft.castShadow = true;

    const capitalNeck = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.025, 10, 20), corniceMat);
    capitalNeck.rotation.x = Math.PI / 2;
    capitalNeck.position.y = 1.48;

    const capitalBell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.085, 0.16, 16),
      corniceMat
    );
    capitalBell.position.y = 1.56;

    const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.28), corniceMat);
    abacus.position.y = 1.66;

    colGroup.add(basePlinth, shaft, capitalNeck, capitalBell, abacus);
    colGroup.position.set(cx, 2.07, cz);
    sceneGroup.add(colGroup);
  });

  // Delicate Wrought-Iron Balcony Railing along Upper Veranda
  for (let i = 0; i < columnCoords.length - 1; i++) {
    const [x1, z1] = columnCoords[i];
    const [x2, z2] = columnCoords[i + 1];
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const angle = Math.atan2(x2 - x1, z2 - z1);
    const midX = (x1 + x2) * 0.5;
    const midZ = (z1 + z2) * 0.5;

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, dist), ironMat);
    topRail.position.set(midX, 2.52, midZ);
    topRail.rotation.y = angle;
    sceneGroup.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, dist), ironMat);
    botRail.position.set(midX, 2.15, midZ);
    botRail.rotation.y = angle;
    sceneGroup.add(botRail);

    const pickets = Math.max(2, Math.floor(dist / 0.18));
    for (let p = 1; p < pickets; p++) {
      const t = p / pickets;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), ironMat);
      post.position.set(
        THREE.MathUtils.lerp(x1, x2, t),
        2.33,
        THREE.MathUtils.lerp(z1, z2, t)
      );
      sceneGroup.add(post);
    }
  }

  // 4. Sculpted Cornice Eaves, Wing Cornices, Scalloped Pediment Crown & Twin Cupolas
  const mainCornice = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.2, 2.75), corniceMat);
  mainCornice.position.set(0, 3.82, -1.62);
  mainCornice.castShadow = true;
  sceneGroup.add(mainCornice);

  const rotundaCornice = new THREE.Mesh(
    new THREE.CylinderGeometry(1.48, 1.48, 0.2, 48, 1, false, -Math.PI / 2, Math.PI),
    corniceMat
  );
  rotundaCornice.rotation.y = Math.PI;
  rotundaCornice.position.set(0, 3.82, -0.45);
  sceneGroup.add(rotundaCornice);

  [-2.35, 2.35].forEach((wx) => {
    const wingCornice = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.2, 36), corniceMat);
    wingCornice.position.set(wx, 3.82, -0.78);
    sceneGroup.add(wingCornice);
  });

  // Scalloped Baroque-Persian Pediment Crown (سنتوری موج‌دار و کاشی‌کاری هفت‌رنگ)
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-1.55, 0);
  pedShape.quadraticCurveTo(-1.05, 0.42, -0.58, 0.62);
  pedShape.quadraticCurveTo(0, 1.15, 0.58, 0.62);
  pedShape.quadraticCurveTo(1.05, 0.42, 1.55, 0);
  pedShape.closePath();

  const pedExtrude = new THREE.ExtrudeGeometry(pedShape, {
    depth: 0.22,
    curveSegments: 24,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
  });
  const pedMesh = new THREE.Mesh(pedExtrude, corniceMat);
  pedMesh.position.set(0, 3.9, -0.42);
  pedMesh.castShadow = true;
  sceneGroup.add(pedMesh);

  // Scalloped Mosaic Face shaped cleanly to match pediment arch (zero rectangular corners!)
  const mosaicGeo = new THREE.ShapeGeometry(pedShape, 24);
  const uvAttr = mosaicGeo.attributes.uv;
  const posAttr = mosaicGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    uvAttr.setXY(i, (vx + 1.55) / 3.1, vy / 1.15);
  }
  uvAttr.needsUpdate = true;
  const mosaicFace = new THREE.Mesh(mosaicGeo, pedimentMat);
  mosaicFace.scale.set(0.92, 0.9, 1);
  mosaicFace.position.set(0, 3.93, -0.155);
  sceneGroup.add(mosaicFace);

  // Contained Terracotta Gabled Roof strictly within upper hall footprint (zero jutting overhangs!)
  const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 1.95), roofMat);
  roofParapet.position.set(0, 4.02, -1.96);
  roofParapet.castShadow = true;
  sceneGroup.add(roofParapet);

  const upperRidge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 1.05, 0.42, 4),
    roofMat
  );
  upperRidge.rotation.y = Math.PI / 4;
  upperRidge.scale.set(3.15, 1, 1.18);
  upperRidge.position.set(0, 4.32, -1.98);
  upperRidge.castShadow = true;
  sceneGroup.add(upperRidge);

  // Twin Ornate Rooftop Cupolas / Wind-Turrets (کلاهفرنگی‌های دوقلو بام)
  [-0.64, 0.64].forEach((cx) => {
    const cupolaBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.56), corniceMat);
    cupolaBase.position.set(cx, 4.25, -1.55);
    const cupolaDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.62, 16), plasterMat);
    cupolaDrum.position.set(cx, 4.65, -1.55);
    const cupolaWin = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.24, 16), glassGlowMat);
    cupolaWin.position.set(cx, 4.68, -1.55);
    const cupolaEave = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.08, 16), corniceMat);
    cupolaEave.position.set(cx, 4.98, -1.55);
    const cupolaCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.36, 16), roofMat);
    cupolaCap.position.set(cx, 5.18, -1.55);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), glassGlowMat);
    finial.position.set(cx, 5.4, -1.55);
    sceneGroup.add(cupolaBase, cupolaDrum, cupolaWin, cupolaEave, cupolaCap, finial);
  });

  // 5. Twin Sweeping Exterior Staircases & Balustrades
  [-1.95, 1.95].forEach((sx) => {
    for (let st = 0; st < 6; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.28), stoneBaseMat);
      step.position.set(sx, 1.78 - st * 0.27, -0.58 + st * 0.24);
      step.castShadow = true;
      step.receiveShadow = true;
      sceneGroup.add(step);
    }
  });

  // 6. Multi-Lobed Floral Fountain Pool (حوض چندپَر باغ شاپوری با باغچه‌های گل)
  const poolBorderMat = new THREE.MeshStandardMaterial({
    map: textures.sandstone,
    color: 0xe6d1b0,
    roughness: 0.65,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.riverWater || null,
    color: 0x26baa9,
    emissive: 0x0a423d,
    emissiveIntensity: 0.32,
    roughness: 0.08,
    metalness: 0.3,
  });

  // Multi-lobed basin built cleanly with central oval + 4 overlapping circular lobes
  const lobeSpecs = [
    [0, 2.05, 1.38],
    [-1.08, 1.92, 0.84],
    [1.08, 1.92, 0.84],
    [0, 3.02, 0.72],
  ];
  lobeSpecs.forEach(([lx, lz, lr]) => {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(lr + 0.16, lr + 0.24, 0.26, 36), poolBorderMat);
    rim.position.set(lx, 0.29, lz);
    rim.receiveShadow = true;
    sceneGroup.add(rim);

    const water = new THREE.Mesh(new THREE.CylinderGeometry(lr, lr, 0.28, 36), waterMat);
    water.position.set(lx, 0.3, lz);
    sceneGroup.add(water);
  });

  // Raised Inner Floral Island Planters inside the Pool (جزیره‌های گل‌کاری وسط حوض)
  const flowerBedMat = new THREE.MeshStandardMaterial({ color: 0x2d6840, roughness: 0.85 });
  const petalColors = [0xf25c7f, 0xffcf5c, 0xff8bb2];
  [-0.85, 0.85].forEach((ix, idx) => {
    const islandRim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.34, 24), poolBorderMat);
    islandRim.position.set(ix, 0.32, 2.05);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.36, 20), flowerBedMat);
    soil.position.set(ix, 0.33, 2.05);
    sceneGroup.add(islandRim, soil);

    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2;
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 7, 7),
        new THREE.MeshStandardMaterial({ color: petalColors[(f + idx) % petalColors.length], roughness: 0.5 })
      );
      bloom.position.set(ix + Math.cos(a) * 0.18, 0.53, 2.05 + Math.sin(a) * 0.18);
      sceneGroup.add(bloom);
    }
  });

  // Central Fountain Nozzle & Antique Turquoise-Glow Garden Lamp Posts
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 12), corniceMat);
  nozzle.position.set(0, 0.52, 2.05);
  const spray = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xe6fffd, transparent: true, opacity: 0.86 })
  );
  spray.position.set(0, 0.8, 2.05);
  sceneGroup.add(nozzle, spray);

  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xbffcf4,
    emissive: 0x3ef0d8,
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });
  nightGlowTargets.push({ material: lampGlowMat, dayIntensity: 0.65, nightIntensity: 2.8 });

  [
    [-1.78, 1.38],
    [1.78, 1.38],
    [-1.45, 2.88],
    [1.45, 2.88],
  ].forEach(([lx, lz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.72, 8), ironMat);
    post.position.set(lx, 0.58, lz);
    const globe = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), lampGlowMat);
    globe.position.set(lx, 0.98, lz);
    sceneGroup.add(post, globe);
  });

  // Terracotta Geranium Pots, Rose Bushes & Signature Tall Shiraz Trees
  [
    [-3.15, 0.55],
    [3.15, 0.55],
    [-2.95, 2.65],
    [2.95, 2.65],
  ].forEach(([rx, rz]) => {
    const bush = createRoseBush(0.95);
    bush.position.set(rx, 0.22, rz);
    sceneGroup.add(bush);
  });

  const leftCypress = createCypressTree(4.3, 0.52);
  leftCypress.position.set(-3.7, 0.24, -1.6);
  const rightOrange = createOrangeTree(1.08);
  rightOrange.position.set(3.65, 0.24, -1.2);
  sceneGroup.add(leftCypress, rightOrange);

  addNightGlowHalo(root, textures, nightSpotlights, {
    x: 0,
    y: 3.1,
    z: 0.2,
    color: 0xffcf88,
    size: 11.0,
    nightOpacity: 0.48,
  });

  return { group: root };
}

/**
 * 10. Shah Cheragh Shrine (حرم مطهر شاهچراغ)
 * Bulbous turquoise-and-gold dome, twin minarets, mirror-worked iwan, arcaded courtyard & pool
 */
function buildShahCheragh(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.48 });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.cobaltTile || textures.turquoiseTile,
    color: 0x2a69b5,
    roughness: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    emissive: 0x6b4700,
    emissiveIntensity: 0.42,
    metalness: 0.82,
    roughness: 0.2,
  });
  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0xdff6ff,
    emissive: 0x4b87a8,
    emissiveIntensity: 0.4,
    metalness: 0.85,
    roughness: 0.12,
  });
  nightGlowTargets.push({ material: mirrorMat, dayIntensity: 0.4, nightIntensity: 1.6 });

  // Courtyard Floor with Shiraz Geometric Paving & 2-Tier Pointed Cloisters
  const courtyard = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.32, 9.0),
    new THREE.MeshStandardMaterial({
      map: textures.courtyardPaving,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.025,
      color: 0xf2e7d3,
      roughness: 0.56,
    })
  );
  courtyard.position.y = 0.16;
  courtyard.receiveShadow = true;
  root.add(courtyard);

  const sLampMat = new THREE.MeshStandardMaterial({
    color: 0xffe6a8,
    emissive: 0xffb74d,
    emissiveIntensity: 0.55,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: sLampMat, dayIntensity: 0.55, nightIntensity: 2.6 });

  [-3.85, 3.85].forEach((cx) => {
    const cloister = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.1, 6.4), tileMat);
    cloister.position.set(cx, 1.25, 0.4);
    cloister.castShadow = true;
    root.add(cloister);

    // Two-Story Pointed Cloister Arcades with Glowing Doors (غرفه‌های دوطبقه صحن شاهچراغ)
    for (let az = -2.0; az <= 2.8; az += 1.2) {
      [0.85, 1.72].forEach((ay, tier) => {
        const bay = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, tier === 0 ? 0.72 : 0.54, 0.72),
          new THREE.MeshStandardMaterial({ color: 0x102242, roughness: 0.5 })
        );
        bay.position.set(cx > 0 ? cx - 0.36 : cx + 0.36, ay, az);
        root.add(bay);
      });
    }
  });

  // Main Sanctuary Structure & Mirror Iwan + Gold Arch Collar
  const sanctuary = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.75, 3.4), tileMat);
  sanctuary.position.set(0, 1.65, -2.0);
  sanctuary.castShadow = true;
  root.add(sanctuary);

  const iwanMirror = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.25, 0.55), mirrorMat);
  iwanMirror.position.set(0, 1.48, -0.2);
  root.add(iwanMirror);

  const iwanArch = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.1, 14, 36, Math.PI), goldMat);
  iwanArch.position.set(0, 1.85, 0.08);
  root.add(iwanArch);

  // Iconic Bulbous Dome + Gold Drum + Tall Finial
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.62, 0.9, 48), goldMat);
  drum.position.set(0, 3.42, -2.0);
  root.add(drum);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.82, 48, 32),
    goldMat
  );
  dome.scale.set(1, 1.18, 1);
  dome.position.set(0, 4.45, -2.0);
  dome.castShadow = true;
  root.add(dome);

  // Golden ribs crowning Shah Cheragh dome
  for (let r = 0; r < 8; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.83, 0.03, 12, 40, Math.PI), goldMat);
    rib.rotation.y = (r / 8) * Math.PI;
    rib.scale.set(1, 1.18, 1);
    rib.position.set(0, 4.45, -2.0);
    root.add(rib);
  }

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.9, 24), goldMat);
  finial.position.set(0, 6.75, -2.0);
  root.add(finial);

  // Twin Tiled Minarets with Double Galleries & Glowing Lamps (گلدسته‌های شاهچراغ)
  [-2.75, 2.75].forEach((mx) => {
    const mBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 0.95), tileMat);
    mBase.position.set(mx, 0.85, -0.35);
    root.add(mBase);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 4.4, 36), tileMat);
    shaft.position.set(mx, 2.5, -0.35);
    shaft.castShadow = true;
    root.add(shaft);

    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.42, 0.34, 32), goldMat);
    gallery.position.set(mx, 4.55, -0.35);
    root.add(gallery);

    const upperLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 24), sLampMat);
    upperLantern.position.set(mx, 4.84, -0.35);
    root.add(upperLantern);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 20), goldMat);
    cap.position.set(mx, 5.15, -0.35);
    root.add(cap);
  });

  // Central Courtyard Stepped Octagonal Pool with Fountain & Lamp Posts
  const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.92, 0.24, 8), marbleMat);
  poolRim.position.set(0, 0.31, 2.15);
  root.add(poolRim);

  const pool = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 0.26, 8),
    new THREE.MeshStandardMaterial({
      map: textures.riverWater || null,
      color: 0x2ec4b6,
      roughness: 0.1,
    })
  );
  pool.position.set(0, 0.32, 2.15);
  root.add(pool);

  const shrineJet = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 16), new THREE.MeshStandardMaterial({ color: 0xe6fffd, transparent: true, opacity: 0.86 }));
  shrineJet.position.set(0, 0.65, 2.15);
  root.add(shrineJet);

  const ironPost = new THREE.MeshStandardMaterial({ color: 0x1e2838, metalness: 0.65 });
  [-2.25, 2.25].forEach((lx) => {
    const lmp = createPalaceLamp(ironPost, sLampMat, 0.68);
    lmp.position.set(lx, 0.32, 2.45);
    root.add(lmp);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 4.5, z: -0.6, color: 0xffdf88, size: 12.5, nightOpacity: 0.52 });

  return { group: root };
}

/**
 * 11. Afif-Abad Garden (باغ عفیف‌آباد / گلشن)
 * Elevated wide stone palace terrace, L-shaped wings, monumental square reservoir pool & cannons
 */
function buildAfifAbad(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const plasterMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoPlaster || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xf8ebda,
    roughness: 0.58,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.ashlarStone || textures.courtyardPaving,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.028,
    color: 0xd0c2aa,
    roughness: 0.78,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.cobaltTile || textures.turquoiseTile,
    color: 0x3469a8,
    roughness: 0.32,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0x8e2438,
    roughness: 0.56,
  });
  const lunetteMat = new THREE.MeshStandardMaterial({ map: textures.qajarLunette, roughness: 0.36 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x356947, roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a2c19, roughness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e2736, metalness: 0.7, roughness: 0.35 });
  const aWinMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.3,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: aWinMat, dayIntensity: 0.3, nightIntensity: 2.1 });

  const lawn = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.24, 10.0), grassMat);
  lawn.position.y = 0.12;
  lawn.receiveShadow = true;
  root.add(lawn);

  // Elevated Stone Palace Terrace + Sweeping Twin Staircases & L-Shaped Side Wings
  const terraceBase = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 3.8), stoneMat);
  terraceBase.position.set(0, 0.42, -2.55);
  terraceBase.receiveShadow = true;
  root.add(terraceBase);

  [-1.95, 1.95].forEach((sx) => {
    for (let st = 0; st < 4; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.28), stoneMat);
      step.position.set(sx, 0.54 - st * 0.11, -0.58 + st * 0.24);
      root.add(step);
    }
  });

  const palace = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.8, 2.45), plasterMat);
  palace.position.set(0, 2.02, -2.85);
  palace.castShadow = true;
  root.add(palace);

  [-3.45, 3.45].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 1.85), plasterMat);
    wing.position.set(wx, 1.44, -1.9);
    wing.castShadow = true;
    root.add(wing);
  });

  // Upper Balcony Railing + Glowing Tall Arched French Windows across Palace Facade
  root.add(
    createBalconyRailing({
      x1: -2.95,
      z1: -1.52,
      x2: 2.95,
      z2: -1.52,
      y: 1.92,
      height: 0.34,
      railMat: ironMat,
      spacing: 0.22,
    })
  );

  [-2.35, -1.55, 0, 1.55, 2.35].forEach((wx) => {
    const win = createArchedWindow({
      width: wx === 0 ? 0.82 : 0.56,
      height: 1.2,
      frameMat: woodMat,
      glassMat: aWinMat,
      archMat: tileMat,
      depth: 0.1,
    });
    win.position.set(wx, 2.45, -1.62);
    root.add(win);
  });

  // 4 Tall Fluted Portico Columns with Gold Capitals & Sculpted Qajar Floral Lunette
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.65, roughness: 0.3 });
  [-1.35, -0.5, 0.5, 1.35].forEach((cx) => {
    const col = createClassicColumn({
      height: 2.68,
      radiusTop: 0.11,
      radiusBot: 0.14,
      shaftMat: plasterMat,
      baseMat: stoneMat,
      capMat: goldMat,
      radialSegments: 28,
    });
    col.position.set(cx, 0.64, -1.42);
    root.add(col);
  });

  const pediment = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.3, 44, 1, false, -Math.PI / 2, Math.PI),
    plasterMat
  );
  pediment.rotation.z = Math.PI / 2;
  pediment.rotation.y = Math.PI / 2;
  pediment.position.set(0, 3.4, -1.54);
  root.add(pediment);

  const lunetteFace = createCurvedLunettePanel(1.38, crimsonMat);
  lunetteFace.position.set(0, 3.42, -1.38);
  root.add(lunetteFace);

  // Historic Wheeled Bronze Cannons flanking front palace terrace
  const brassMat = new THREE.MeshStandardMaterial({ color: 0x70583c, metalness: 0.78, roughness: 0.3 });
  [-2.55, 2.55].forEach((kx) => {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.95, 20), brassMat);
    barrel.rotation.x = Math.PI / 2 - 0.12;
    barrel.position.set(kx, 0.85, -0.95);
    root.add(barrel);
    [-0.18, 0.18].forEach((wo) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 16), woodMat);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(kx + wo, 0.78, -0.98);
      root.add(wheel);
    });
  });

  // Wide Monumental Square Reservoir Pool (استخر بزرگ عفیف‌آباد) + Fountain Jet & Lamps
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 3.9), stoneMat);
  poolRim.position.set(0, 0.3, 1.85);
  root.add(poolRim);

  const pool = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 0.3, 3.4),
    new THREE.MeshStandardMaterial({
      map: textures.riverWater || null,
      color: 0x2ec4b6,
      roughness: 0.08,
    })
  );
  pool.position.set(0, 0.31, 1.85);
  root.add(pool);

  const jet = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.65, 16),
    new THREE.MeshStandardMaterial({ color: 0xe6fffd, transparent: true, opacity: 0.84 })
  );
  jet.position.set(0, 0.72, 1.85);
  root.add(jet);

  [-2.5, 2.5].forEach((lx) => {
    const lmp = createPalaceLamp(ironMat, aWinMat, 0.72);
    lmp.position.set(lx, 0.24, 1.85);
    root.add(lmp);
  });

  [-2.15, 2.15].forEach((ux) => {
    [0.05, 3.65].forEach((uz) => {
      const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.38, 24), goldMat);
      urn.position.set(ux, 0.62, uz);
      root.add(urn);
    });
  });

  [-3.6, 3.6].forEach((cx) => {
    const cy = createCypressTree(3.7, 0.52);
    cy.position.set(cx, 0.2, 2.4);
    root.add(cy);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 3.1, z: -0.2, color: 0xffe099, size: 9.5, nightOpacity: 0.44 });

  return { group: root };
}

/**
 * 12. Delgosha Garden (باغ دلگشا)
 * Three descending terraced stone garden levels, hip-roofed kiosk with wrap-around veranda & stepped waterfalls
 */
function buildDelgosha(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const plasterMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoPlaster || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xf3e4ca,
    roughness: 0.68,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.03,
    color: 0xd1b387,
    roughness: 0.82,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x3ed4c6,
    roughness: 0.36,
  });
  const roofTileMat = new THREE.MeshStandardMaterial({
    map: textures.roofTile || textures.sandstone,
    color: 0xb54b32,
    roughness: 0.66,
  });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x356947, roughness: 0.9 });

  // Three Descending Garden Terraces (باغ طبقاتی پلکانی دلگشا)
  const terraces = [
    { z: -2.4, y: 0.45, h: 0.9, d: 3.6 },
    { z: 0.5, y: 0.28, h: 0.56, d: 2.6 },
    { z: 3.1, y: 0.14, h: 0.28, d: 2.8 },
  ];
  terraces.forEach((t) => {
    const step = new THREE.Mesh(new THREE.BoxGeometry(8.0, t.h, t.d), grassMat);
    step.position.set(0, t.y, t.z);
    step.receiveShadow = true;
    root.add(step);

    const curb = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.14, 0.2), stoneMat);
    curb.position.set(0, t.h + 0.04, t.z + t.d / 2);
    root.add(curb);
  });

  // Three-Tiered Kiosk with Colonnaded Verandas, Arched Windows, Balcony Rail & Sloped Roof
  const dWood = new THREE.MeshStandardMaterial({ color: 0x4b2d1b, roughness: 0.72 });
  const dWin = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.32,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: dWin, dayIntensity: 0.32, nightIntensity: 2.1 });

  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.35, 2.85), plasterMat);
  tier1.position.set(0, 1.56, -2.5);
  tier1.castShadow = true;
  root.add(tier1);

  [-1.85, -0.65, 0.65, 1.85].forEach((vx) => {
    const col = createClassicColumn({
      height: 1.32,
      radiusTop: 0.075,
      radiusBot: 0.095,
      shaftMat: plasterMat,
      capMat: tileMat,
      radialSegments: 24,
    });
    col.position.set(vx, 0.9, -1.04);
    root.add(col);
  });

  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.12, 2.25), plasterMat);
  tier2.position.set(0, 2.74, -2.5);
  tier2.castShadow = true;
  root.add(tier2);

  root.add(
    createBalconyRailing({
      x1: -2.05,
      z1: -1.14,
      x2: 2.05,
      z2: -1.14,
      y: 2.24,
      height: 0.28,
      railMat: dWood,
      spacing: 0.22,
    })
  );

  [-1.1, 0, 1.1].forEach((wx) => {
    const w = createArchedWindow({
      width: 0.54,
      height: 0.84,
      frameMat: dWood,
      glassMat: dWin,
      archMat: tileMat,
      depth: 0.1,
    });
    w.position.set(wx, 2.68, -1.38);
    root.add(w);
  });

  const hipRoof = new THREE.Mesh(new THREE.ConeGeometry(2.38, 0.96, 4), roofTileMat);
  hipRoof.rotation.y = Math.PI / 4;
  hipRoof.position.set(0, 3.74, -2.5);
  hipRoof.castShadow = true;
  root.add(hipRoof);

  const roofCupola = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.36, 8), plasterMat);
  roofCupola.position.set(0, 4.18, -2.5);
  const roofCap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 8), roofTileMat);
  roofCap.position.set(0, 4.5, -2.5);
  root.add(roofCupola, roofCap);

  // Cascading Turquoise Waterfall Steps + Flanking Stone Stairs (آبنمای پلکانی و پله‌های سنگی)
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.riverWater || null,
    color: 0x2ec4b6,
    roughness: 0.1,
  });
  [
    { y: 0.92, z: -0.95, h: 0.16, d: 0.9 },
    { y: 0.6, z: 0.55, h: 0.16, d: 2.4 },
    { y: 0.31, z: 3.0, h: 0.16, d: 2.6 },
  ].forEach((w) => {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(1.15, w.h, w.d), waterMat);
    ch.position.set(0, w.y, w.z);
    root.add(ch);
  });

  const dLampPost = new THREE.MeshStandardMaterial({ color: 0x1f2836, metalness: 0.65 });
  [-1.25, 1.25].forEach((lx) => {
    const lmp = createPalaceLamp(dLampPost, dWin, 0.64);
    lmp.position.set(lx, 0.28, 3.55);
    root.add(lmp);
  });

  // Dense Sour-Orange Grove flanking the terraced waterfalls
  [-2.6, 2.6].forEach((ox) => {
    [0.5, 2.8].forEach((oz, idx) => {
      const orange = createOrangeTree(0.95);
      orange.position.set(ox, idx === 0 ? 0.56 : 0.28, oz);
      root.add(orange);
    });
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 3.3, z: -1.4, color: 0xffcf88, size: 9.0, nightOpacity: 0.44 });

  return { group: root };
}

/**
 * 13. Vakil Mosque & Bathhouse (مسجد و حمام وکیل)
 * Detailed twin-minaret Zand portal, courtyard arcades, cutaway 48-column spiral Shabestan + vaulted bays, octagonal fountain & multi-domed Vakil Bathhouse
 */
function buildVakilComplex(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.qajarBrick || textures.brick,
    bumpMap: textures.brickBump,
    bumpScale: 0.045,
    color: 0xe3be8f,
    roughness: 0.76,
  });
  const bathPlasterMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoPlaster || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xf1e4cd,
    roughness: 0.7,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x3ed4c6,
    roughness: 0.3,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.03,
    color: 0xe6cda6,
    roughness: 0.72,
  });
  const pavingMat = new THREE.MeshStandardMaterial({
    map: textures.courtyardPaving,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xe6d2b0,
    roughness: 0.7,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf0c45d,
    metalness: 0.74,
    roughness: 0.24,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.72 });
  const lunetteMat = new THREE.MeshStandardMaterial({ map: textures.qajarLunette, roughness: 0.36 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e2838, metalness: 0.65 });

  const skyMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffaa33,
    emissiveIntensity: 0.45,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: skyMat, dayIntensity: 0.45, nightIntensity: 2.5 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.32, 8.0), pavingMat);
  plinth.position.y = 0.16;
  plinth.receiveShadow = true;
  root.add(plinth);

  // Front Courtyard Travertine Steps
  for (let st = 0; st < 3; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.3), stoneMat);
    step.position.set(-1.75, 0.28 - st * 0.08, 3.6 + st * 0.28);
    root.add(step);
  }

  // =========================================================================
  // Wing A: Vakil Mosque Courtyard, Arcade Bays, Twin-Minaret Portal & Shabestan
  // =========================================================================
  // Perimeter Courtyard Arcade Walls & Pointed Hujreh Bays
  const westArcade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.88, 6.2), brickMat);
  westArcade.position.set(-4.35, 1.24, -0.1);
  westArcade.castShadow = true;
  root.add(westArcade);

  const westTileDado = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 6.25), tileMat);
  westTileDado.position.set(-4.35, 2.24, -0.1);
  root.add(westTileDado);

  const dividerArcade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.82, 5.4), brickMat);
  dividerArcade.position.set(0.62, 1.2, -0.35);
  dividerArcade.castShadow = true;
  root.add(dividerArcade);

  [-2.2, -0.75, 0.7, 2.1].forEach((az) => {
    const westBay = createArchedWindow({
      width: 0.56,
      height: 0.88,
      frameMat: woodMat,
      glassMat: skyMat,
      archMat: tileMat,
      depth: 0.08,
    });
    westBay.rotation.y = Math.PI / 2;
    westBay.position.set(-4.1, 1.08, az);
    root.add(westBay);
  });

  [-1.95, -0.5, 0.95].forEach((az) => {
    const divBay = createArchedWindow({
      width: 0.52,
      height: 0.82,
      frameMat: woodMat,
      glassMat: skyMat,
      archMat: tileMat,
      depth: 0.08,
    });
    divBay.rotation.y = -Math.PI / 2;
    divBay.position.set(0.4, 1.06, az);
    root.add(divBay);
  });

  // Back Qibla Sanctuary Wall + Tall Tiled Mihrab Iwan
  const qiblaWall = new THREE.Mesh(new THREE.BoxGeometry(5.35, 2.55, 0.45), brickMat);
  qiblaWall.position.set(-1.85, 1.56, -3.15);
  qiblaWall.castShadow = true;
  root.add(qiblaWall);

  const qiblaIwan = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.9, 0.58), tileMat);
  qiblaIwan.position.set(-1.75, 1.74, -3.05);
  qiblaIwan.castShadow = true;
  root.add(qiblaIwan);

  const mihrabNiche = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.95, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x102242, roughness: 0.48 })
  );
  mihrabNiche.position.set(-1.75, 1.28, -2.74);
  root.add(mihrabNiche);

  const mihrabArch = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 12, 28, Math.PI), goldMat);
  mihrabArch.position.set(-1.75, 1.92, -2.72);
  root.add(mihrabArch);

  // Ornate Framed Entrance Portal + Recessed Doorway + Pearl Minarets (سردر و گلدسته‌های مروارید)
  [-2.68, -0.82].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.76, 3.28, 0.68), tileMat);
    pier.position.set(px, 1.92, 3.05);
    pier.castShadow = true;
    root.add(pier);
  });

  const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.05, 0.68), tileMat);
  portalHeader.position.set(-1.75, 3.04, 3.05);
  portalHeader.castShadow = true;
  root.add(portalHeader);

  const portalLunette = createCurvedLunettePanel(0.76, lunetteMat);
  portalLunette.position.set(-1.75, 2.28, 3.4);
  root.add(portalLunette);

  const portalGoldTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.06, 12, 32, Math.PI),
    goldMat
  );
  portalGoldTrim.position.set(-1.75, 2.28, 3.4);
  root.add(portalGoldTrim);

  const portalBacking = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 2.1, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x122240, roughness: 0.55 })
  );
  portalBacking.position.set(-1.75, 1.35, 2.78);
  root.add(portalBacking);

  const portalDoor = createArchedWindow({
    width: 0.86,
    height: 1.42,
    frameMat: woodMat,
    glassMat: skyMat,
    archMat: tileMat,
    depth: 0.1,
  });
  portalDoor.position.set(-1.75, 1.12, 2.86);
  root.add(portalDoor);

  [-2.68, -0.82].forEach((mx) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 1.35, 28), tileMat);
    shaft.position.set(mx, 4.12, 3.05);
    root.add(shaft);

    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.2, 24), goldMat);
    gallery.position.set(mx, 4.62, 3.05);
    root.add(gallery);

    const lampCh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 16), skyMat);
    lampCh.position.set(mx, 4.82, 3.05);
    root.add(lampCh);

    const minCap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), goldMat);
    minCap.position.set(mx, 5.04, 3.05);
    root.add(minCap);

    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 12), goldMat);
    finial.position.set(mx, 5.3, 3.05);
    root.add(finial);
  });

  // Cutaway 48-Column Shabestan Floor + Helical Spiral Carved Stone Columns + Vaulted Bays
  const shabestanFloor = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.12, 3.25), stoneMat);
  shabestanFloor.position.set(-1.82, 0.34, -1.35);
  shabestanFloor.receiveShadow = true;
  root.add(shabestanFloor);

  for (let gx = -3.55; gx <= -0.15; gx += 0.85) {
    for (let gz = -2.55; gz <= -0.05; gz += 0.82) {
      const col = createClassicColumn({
        height: 2.12,
        radiusTop: 0.115,
        radiusBot: 0.145,
        shaftMat: stoneMat,
        capMat: stoneMat,
        radialSegments: 24,
      });
      col.position.set(gx, 0.4, gz);
      root.add(col);

      for (let r = 0; r < 4; r++) {
        const spiralRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 18), stoneMat);
        spiralRing.rotation.x = Math.PI / 2 + 0.28;
        spiralRing.position.set(gx, 0.72 + r * 0.42, gz);
        root.add(spiralRing);
      }
    }
  }

  // Rear Cutaway Brick Vault Canopy & Hanging Sanctuary Lamps (طاق‌نماهای شبستان)
  const rearVaultRoof = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.18, 1.55), brickMat);
  rearVaultRoof.position.set(-1.82, 2.58, -2.15);
  rearVaultRoof.castShadow = true;
  root.add(rearVaultRoof);

  [-3.1, -1.8, -0.55].forEach((vx) => {
    const vaultDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
      brickMat
    );
    vaultDome.scale.set(1, 0.55, 1);
    vaultDome.position.set(vx, 2.64, -2.15);
    root.add(vaultDome);

    const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), goldMat);
    lampCord.position.set(vx, 2.3, -1.75);
    const sLamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), skyMat);
    sLamp.position.set(vx, 2.04, -1.75);
    root.add(lampCord, sLamp);
  });

  // Octagonal Carved Courtyard Howz + Fountain Spouter
  const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.12, 0.24, 8), stoneMat);
  poolRim.position.set(-1.75, 0.38, 1.56);
  root.add(poolRim);
  const pool = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 0.26, 8),
    new THREE.MeshStandardMaterial({ map: textures.riverWater || null, color: 0x2ec4b6, roughness: 0.08 })
  );
  pool.position.set(-1.75, 0.39, 1.56);
  root.add(pool);

  const fountainSpout = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 8), goldMat);
  fountainSpout.position.set(-1.75, 0.62, 1.56);
  root.add(fountainSpout);

  // =========================================================================
  // Wing B: Historic Vakil Bathhouse (حمام وکیل — سربینه هشت‌ضلعی و گنبدهای نورگیر)
  // =========================================================================
  const bathBase = new THREE.Mesh(new THREE.BoxGeometry(3.45, 1.46, 5.2), bathPlasterMat);
  bathBase.position.set(2.62, 1.02, -0.25);
  bathBase.castShadow = true;
  root.add(bathBase);

  const bathCornice = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 5.34), tileMat);
  bathCornice.position.set(2.62, 1.76, -0.25);
  root.add(bathCornice);

  // East Bathhouse Blind Pointed Brick Niches
  [-1.9, -0.5, 0.9].forEach((nz) => {
    const niche = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.88, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x9b5739, roughness: 0.85 })
    );
    niche.position.set(4.32, 1.05, nz);
    root.add(niche);
  });

  // Stepped Bathhouse Entrance Portal (سردر ورودی حمام وکیل)
  const bathPortal = new THREE.Mesh(new THREE.BoxGeometry(1.58, 2.05, 0.46), tileMat);
  bathPortal.position.set(2.62, 1.32, 2.48);
  bathPortal.castShadow = true;
  root.add(bathPortal);

  const bathDoor = createArchedWindow({
    width: 0.68,
    height: 1.08,
    frameMat: woodMat,
    glassMat: skyMat,
    archMat: lunetteMat,
    depth: 0.1,
  });
  bathDoor.position.set(2.62, 1.05, 2.68);
  root.add(bathDoor);

  for (let st = 0; st < 3; st++) {
    const bStep = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.28), stoneMat);
    bStep.position.set(2.62, 0.28 - st * 0.08, 2.86 + st * 0.26);
    root.add(bStep);
  }

  // Grand Central Octagonal Sarbineh Drum + Turquoise-Ribbed Dome
  const sarbinehDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.42, 8), tileMat);
  sarbinehDrum.position.set(2.62, 1.98, 0.15);
  root.add(sarbinehDrum);

  const mainBathDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.98, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    bathPlasterMat
  );
  mainBathDome.position.set(2.62, 2.15, 0.15);
  mainBathDome.castShadow = true;
  root.add(mainBathDome);

  const mainOculusCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 10, 24), stoneMat);
  mainOculusCollar.rotation.x = Math.PI / 2;
  mainOculusCollar.position.set(2.62, 3.06, 0.15);
  const mainOculus = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.18, 16), skyMat);
  mainOculus.position.set(2.62, 3.12, 0.15);
  root.add(mainOculusCollar, mainOculus);

  // 6 Flanking Garmkhaneh Domes with Glowing Alabaster Jam-Khaneh Skylights
  [
    [1.76, -1.88, 0.68],
    [3.48, -1.88, 0.68],
    [1.68, -0.62, 0.58],
    [3.56, -0.62, 0.58],
    [1.78, 1.48, 0.62],
    [3.46, 1.48, 0.62],
  ].forEach(([dx, dz, dr]) => {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(dr, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56),
      bathPlasterMat
    );
    dome.position.set(dx, 1.76, dz);
    root.add(dome);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(dr * 0.26, 0.032, 8, 18), stoneMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(dx, 1.76 + dr * 0.88, dz);
    const oculus = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 14), skyMat);
    oculus.position.set(dx, 1.76 + dr * 0.94, dz);
    root.add(collar, oculus);
  });

  // Courtyard Cypresses, Orange Trees & Palace Lamps
  const cLeft = createCypressTree(3.5, 0.42);
  cLeft.position.set(-3.75, 0.24, 2.35);
  const oRight = createOrangeTree(0.88);
  oRight.position.set(0.12, 0.24, 2.15);
  root.add(cLeft, oRight);

  [
    [-3.1, 2.75],
    [-0.4, 2.75],
  ].forEach(([lx, lz]) => {
    const lmp = createPalaceLamp(ironMat, skyMat, 0.68);
    lmp.position.set(lx, 0.32, lz);
    root.add(lmp);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 3.5, z: 1.0, color: 0xffcf88, size: 10.5, nightOpacity: 0.45 });

  return { group: root };
}

/**
 * 14. Zinat-ol-Molk House (خانه زینت‌الملک قوامی)
 * Ornate Qajar mansion with crescent tiled tympanum, colorful Orsi windows & octagonal pool
 */
function buildZinatOlMolk(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.qajarBrick || textures.brick,
    bumpMap: textures.brickBump,
    bumpScale: 0.04,
    color: 0xd98067,
    roughness: 0.78,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.cobaltTile || textures.turquoiseTile,
    color: 0x356cb3,
    roughness: 0.3,
  });
  const orsiMat = new THREE.MeshStandardMaterial({
    map: textures.orsiGlass,
    emissiveMap: textures.orsiGlass,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
  });
  nightGlowTargets.push({ material: orsiMat, dayIntensity: 0.85, nightIntensity: 1.9 });

  const lunetteMat = new THREE.MeshStandardMaterial({ map: textures.qajarLunette, roughness: 0.36 });
  const zWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.72 });
  const zPlaster = new THREE.MeshStandardMaterial({ color: 0xf4e4cb, roughness: 0.65 });

  const courtyard = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 0.28, 7.4),
    new THREE.MeshStandardMaterial({
      map: textures.courtyardPaving,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.025,
      color: 0xebd4ae,
      roughness: 0.78,
    })
  );
  courtyard.position.y = 0.14;
  courtyard.receiveShadow = true;
  root.add(courtyard);

  const mansion = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.32, 2.25), brickMat);
  mansion.position.set(0, 1.42, -2.0);
  mansion.castShadow = true;
  root.add(mansion);

  // U-shaped Courtyard Arcades with Museum Arched Windows
  [-2.95, 2.95].forEach((wx) => {
    const arcade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.75, 4.4), brickMat);
    arcade.position.set(wx, 1.1, 0.85);
    arcade.castShadow = true;
    root.add(arcade);

    [-0.4, 0.9, 2.2].forEach((wz) => {
      const bay = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.85, 0.68),
        new THREE.MeshStandardMaterial({ color: 0x182b4a, roughness: 0.5 })
      );
      bay.position.set(wx > 0 ? wx - 0.36 : wx + 0.36, 1.0, wz);
      root.add(bay);
    });
  });

  // Fluted Porch Columns + Balcony Rail + Qajar Floral Tympanum
  [-1.95, -0.78, 0.78, 1.95].forEach((cx) => {
    const col = createClassicColumn({
      height: 2.15,
      radiusTop: 0.08,
      radiusBot: 0.1,
      shaftMat: zPlaster,
      capMat: tileMat,
      radialSegments: 24,
    });
    col.position.set(cx, 0.28, -0.82);
    root.add(col);
  });

  const tympanum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 0.26, 40, 1, false, -Math.PI / 2, Math.PI),
    zPlaster
  );
  tympanum.rotation.z = Math.PI / 2;
  tympanum.rotation.y = Math.PI / 2;
  tympanum.position.set(0, 2.52, -0.95);
  root.add(tympanum);

  const lunette = createCurvedLunettePanel(1.08, lunetteMat);
  lunette.position.set(0, 2.54, -0.81);
  root.add(lunette);

  [-1.35, 0, 1.35].forEach((wx) => {
    const win = createArchedWindow({
      width: 0.72,
      height: 1.15,
      frameMat: zWoodMat,
      glassMat: orsiMat,
      archMat: tileMat,
      depth: 0.1,
    });
    win.position.set(wx, 1.35, -0.88);
    root.add(win);
  });

  const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.62, 0.24, 8), zPlaster);
  poolRim.position.set(0, 0.29, 1.45);
  root.add(poolRim);
  const pool = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.32, 0.26, 8),
    new THREE.MeshStandardMaterial({ map: textures.riverWater || null, color: 0x2ec4b6, roughness: 0.1 })
  );
  pool.position.set(0, 0.3, 1.45);
  root.add(pool);

  [-2.2, 2.2].forEach((ox) => {
    const orange = createOrangeTree(0.88);
    orange.position.set(ox, 0.22, 1.6);
    root.add(orange);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 2.6, z: 0.2, color: 0xffb6d2, size: 8.5, nightOpacity: 0.42 });

  return { group: root };
}

/**
 * 15. Jahan Nama Garden (باغ جهان‌نما)
 * Classic Persian Chahar-Bagh layout with 4 intersecting water channels & octagonal kiosk
 */
function buildJahanNama(textures, nightGlowTargets, nightSpotlights) {
  const root = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.qajarBrick || textures.brick,
    bumpMap: textures.brickBump,
    bumpScale: 0.04,
    color: 0xe6c18c,
    roughness: 0.76,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: textures.roofTile || textures.turquoiseTile,
    color: 0x1b7a5e,
    roughness: 0.36,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstone,
    color: 0xe6cda6,
    roughness: 0.72,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.72, roughness: 0.25 });
  const jWinMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.38,
    roughness: 0.22,
  });
  nightGlowTargets.push({ material: jWinMat, dayIntensity: 0.38, nightIntensity: 2.2 });

  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(7.9, 0.24, 7.9),
    new THREE.MeshStandardMaterial({ color: 0x356947, roughness: 0.9 })
  );
  lawn.position.y = 0.12;
  lawn.receiveShadow = true;
  root.add(lawn);

  // Walled Square Chahar-Bagh Garden Enclosure with 4 Ornate Corner Brick Turrets (حصار و برج‌های چهارباغ)
  [
    [-3.75, -3.75],
    [3.75, -3.75],
    [-3.75, 3.75],
    [3.75, 3.75],
  ].forEach(([tx, tz]) => {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.4, 24), brickMat);
    turret.position.set(tx, 0.74, tz);
    turret.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.33, 0.16, 24), stoneMat);
    crown.position.set(tx, 1.48, tz);
    root.add(turret, crown);
  });

  // Complete 4-Sided Walled Perimeter Segments with Entry Gaps (North, South, East, West)
  [
    { x: -2.15, z: -3.75, w: 2.8, d: 0.24 },
    { x: 2.15, z: -3.75, w: 2.8, d: 0.24 },
    { x: -2.15, z: 3.75, w: 2.8, d: 0.24 },
    { x: 2.15, z: 3.75, w: 2.8, d: 0.24 },
    { x: -3.75, z: -2.15, w: 0.24, d: 2.8 },
    { x: -3.75, z: 2.15, w: 0.24, d: 2.8 },
    { x: 3.75, z: -2.15, w: 0.24, d: 2.8 },
    { x: 3.75, z: 2.15, w: 0.24, d: 2.8 },
  ].forEach((seg) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(seg.w, 0.88, seg.d), brickMat);
    wall.position.set(seg.x, 0.56, seg.z);
    wall.castShadow = true;
    root.add(wall);
  });

  // Stone-Coped Chahar-Bagh Four Intersecting Water Channels
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.riverWater || null,
    color: 0x2ec4b6,
    roughness: 0.1,
  });
  const chXRim = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.16, 1.05), stoneMat);
  chXRim.position.y = 0.21;
  const chZRim = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 7.35), stoneMat);
  chZRim.position.y = 0.21;
  const chX = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 0.82), waterMat);
  chX.position.y = 0.23;
  const chZ = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.18, 7.2), waterMat);
  chZ.position.y = 0.23;
  root.add(chXRim, chZRim, chX, chZ);

  // Central Octagonal Kiosk with Stone Plinth, Glowing Arched Recesses, Cornice Eaves & Ribbed Dome
  const kioskBase = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 2.02, 0.26, 8), stoneMat);
  kioskBase.position.y = 0.31;
  root.add(kioskBase);

  const kiosk = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.68, 2.2, 8), brickMat);
  kiosk.position.y = 1.48;
  kiosk.castShadow = true;
  root.add(kiosk);

  const kioskEaves = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.65, 0.16, 8), stoneMat);
  kioskEaves.position.y = 2.6;
  root.add(kioskEaves);

  const jWood = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.72 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const archWin = createArchedWindow({
      width: 0.56,
      height: 1.25,
      frameMat: jWood,
      glassMat: jWinMat,
      archMat: tileMat,
      depth: 0.16,
    });
    archWin.position.set(Math.cos(ang) * 1.54, 1.32, Math.sin(ang) * 1.54);
    archWin.rotation.y = -ang + Math.PI / 2;
    root.add(archWin);
  }

  const dome = new THREE.Mesh(new THREE.ConeGeometry(1.72, 1.02, 8), tileMat);
  dome.position.y = 3.12;
  dome.castShadow = true;
  root.add(dome);

  // Golden ribs along the 8 emerald pavilion roof ridges
  for (let i = 0; i < 8; i++) {
    const rAng = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.48, 0.05), goldMat);
    rib.position.set(Math.cos(rAng) * 0.85, 3.1, Math.sin(rAng) * 0.85);
    rib.lookAt(0, 3.63, 0);
    root.add(rib);
  }

  // 4 Cardinally Projecting Stone Entrance Portals framing Jahan-Nama Kiosk
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rot) => {
    const pGroup = new THREE.Group();
    pGroup.rotation.y = rot;
    const gatePediment = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 0.34), stoneMat);
    gatePediment.position.set(0, 2.38, 1.66);
    pGroup.add(gatePediment);
    root.add(pGroup);
  });

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), goldMat);
  finial.position.y = 3.68;
  root.add(finial);

  [
    [-2.5, -2.5],
    [2.5, -2.5],
    [-2.5, 2.5],
    [2.5, 2.5],
  ].forEach(([cx, cz]) => {
    const cy = createCypressTree(3.2, 0.45);
    cy.position.set(cx, 0.2, cz);
    root.add(cy);
  });

  addNightGlowHalo(root, textures, nightSpotlights, { x: 0, y: 2.9, z: 0, color: 0x88f5ea, size: 9.0, nightOpacity: 0.45 });

  return { group: root };
}

/**
 * Builds all 15 landmarks, positions them on the expanded island, and registers interactive pins.
 */
export function buildAllLandmarks(textures, nightGlowTargets, nightSpotlights) {
  const builders = {
    persepolis: buildPersepolis,
    'quran-gate': buildQuranGate,
    saadiyeh: buildSaadiyeh,
    'delgosha-garden': buildDelgosha,
    'jahan-nama-garden': buildJahanNama,
    'nasir-al-mulk': buildNasirAlMulk,
    narenjestan: buildNarenjestan,
    'zinat-ol-molk': buildZinatOlMolk,
    hafezieh: buildHafezieh,
    'shah-cheragh': buildShahCheragh,
    'afif-abad-garden': buildAfifAbad,
    'eram-garden': buildEramGarden,
    'shapouri-mansion': buildShapouri,
    'vakil-mosque': buildVakilComplex,
    'arg-karim-khan': buildArgAndBazaar,
  };

  const container = new THREE.Group();
  container.name = 'ShirazLandmarks';

  const landmarkMap = new Map();
  const clickablePins = [];
  const animatedRefs = {
    pins: [],
    nasirRays: [],
    persepolisFlames: [],
    eramFountain: null,
    waterRipples: [],
  };

  function attachPoolRipples(parent, x, y, z, radius, phaseOffset = 0) {
    for (let r = 0; r < 2; r++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.72, radius, 24),
        new THREE.MeshBasicMaterial({
          color: 0xdffcf9,
          transparent: true,
          opacity: 0.48,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, y, z);
      ring.userData = { phase: phaseOffset + r * 1.65, baseOpacity: 0.48 };
      parent.add(ring);
      animatedRefs.waterRipples.push(ring);
    }
  }

  LANDMARKS.forEach((lm) => {
    const built = builders[lm.id](textures, nightGlowTargets, nightSpotlights);
    built.group.position.set(...lm.position);
    built.group.rotation.y = lm.rotationY || 0;
    built.group.name = lm.id;

    // Enable crisp physical shadows on major structures & glazed ceramic sheen
    built.group.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const hasTransparent = mats.some((m) => m.transparent);
      if (!hasTransparent) {
        if (!obj.geometry.boundingSphere) {
          obj.geometry.computeBoundingSphere();
        }
        const radius = obj.geometry.boundingSphere?.radius ?? 1;
        // Skip expensive shadow-pass depth rendering for tiny ornamental trims & pickets
        obj.castShadow = radius >= 0.22;
        obj.receiveShadow = true;
      }
      mats.forEach((m) => {
        if (m.map === textures.turquoiseTile || m.map === textures.pinkTile || m.map === textures.cobaltTile) {
          m.roughness = Math.min(m.roughness ?? 0.35, 0.24);
          m.envMapIntensity = 1.4;
        } else if (m.map === textures.roofTile) {
          m.roughness = 0.45;
          m.envMapIntensity = 1.1;
        } else if (m.map === textures.riverWater) {
          m.roughness = 0.08;
          m.metalness = 0.12;
          m.envMapIntensity = 1.65;
        }
      });
    });

    const pin = createPinMarker(lm, lm.swatch);
    built.group.add(pin.group);
    clickablePins.push(pin.crystal);
    animatedRefs.pins.push(pin);

    if (built.rayMeshes) {
      animatedRefs.nasirRays.push(...built.rayMeshes);
    }
    if (built.flames) {
      animatedRefs.persepolisFlames.push(...built.flames);
    }
    if (built.fountainJet) {
      animatedRefs.eramFountain = built.fountainJet;
    }
    if (lm.id === 'eram-garden') {
      attachPoolRipples(built.group, 0, 0.51, 1.52, 0.78, 0.4);
    } else if (lm.id === 'saadiyeh') {
      attachPoolRipples(built.group, 0, 0.55, 1.92, 0.85, 1.1);
    } else if (lm.id === 'nasir-al-mulk') {
      attachPoolRipples(built.group, 0.65, 0.59, 2.2, 0.56, 1.9);
    }

    const worldPinAnchor = new THREE.Vector3(
      lm.position[0] + lm.pinOffset[0],
      lm.position[1] + lm.pinOffset[1] + 0.65,
      lm.position[2] + lm.pinOffset[2]
    );

    landmarkMap.set(lm.id, {
      data: lm,
      group: built.group,
      pin,
      worldPinAnchor,
    });

    container.add(built.group);
  });

  return { container, landmarkMap, clickablePins, animatedRefs };
}
