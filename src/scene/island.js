import * as THREE from 'three';
import { LANDMARKS } from '../data/landmarks.js';

export const seasonalFoliageMaterials = {
  cypress: [],
  cypressSnowCaps: [],
  deciduous: [],
  roseLeaves: [],
  reeds: [],
  oranges: [],
  blossoms: [],
  roses: [],
  water: [],
  meadow: null,
  plaza: null,
  mountain: null,
  snowCaps: [],
  springPetalsMesh: null,
  summerFlowersMesh: null,
  autumnLeavesMesh: null,
  winterSnowDriftsMesh: null,
};

/**
 * Reusable stylized Shiraz Cypress Tree (سرو شیراز)
 */
export function createCypressTree(height = 3.2, radius = 0.52) {
  const group = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c24,
    roughness: 0.9,
  });
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.14, radius * 0.22, height * 0.25, 7),
    trunkMat
  );
  trunk.position.y = height * 0.12;
  trunk.castShadow = true;
  group.add(trunk);

  const foliageColors = [0x134a40, 0x185c4f, 0x1e6e5d, 0x247f6b];
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: foliageColors[i],
      roughness: 0.8,
      flatShading: true,
    });
    seasonalFoliageMaterials.cypress.push(mat);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(radius * (1.02 - i * 0.2), height * (0.42 - i * 0.05), 9),
      mat
    );
    cone.position.y = height * (0.34 + i * 0.17);
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
  }

  // Winter snow crown on cypress top (hidden in warm seasons)
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xf4f9ff,
    roughness: 0.72,
    transparent: true,
    opacity: 0,
    flatShading: true,
  });
  seasonalFoliageMaterials.cypressSnowCaps.push(capMat);
  const snowTip = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.44, height * 0.25, 8), capMat);
  snowTip.position.y = height * 0.92;
  group.add(snowTip);

  return group;
}

/**
 * Reusable Sour Orange Tree (درخت نارنج شیراز) with glowing fruit & white blossoms
 */
export function createOrangeTree(scale = 1) {
  const group = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * scale, 0.16 * scale, 0.95 * scale, 7),
    new THREE.MeshStandardMaterial({ color: 0x624129, roughness: 0.9 })
  );
  trunk.position.y = 0.45 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x246b4b,
    roughness: 0.78,
    flatShading: true,
  });
  seasonalFoliageMaterials.deciduous.push(crownMat);
  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68 * scale, 1), crownMat);
  crown.position.y = 1.25 * scale;
  crown.castShadow = true;
  crown.receiveShadow = true;
  group.add(crown);

  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xf48c25,
    emissive: 0x451d00,
    roughness: 0.4,
  });
  const blossomMat = new THREE.MeshStandardMaterial({
    color: 0xfff5f8,
    emissive: 0x3a2029,
    roughness: 0.45,
  });

  const offsets = [
    [0.42, 1.15, 0.25],
    [-0.38, 1.38, 0.3],
    [0.12, 1.56, -0.4],
    [-0.25, 1.05, -0.35],
    [0.34, 1.32, -0.22],
    [-0.12, 1.48, 0.36],
  ];

  offsets.forEach(([x, y, z], idx) => {
    const isFruit = idx % 2 === 0;
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(isFruit ? 0.085 * scale : 0.072 * scale, 8, 8),
      isFruit ? orangeMat : blossomMat
    );
    dot.position.set(x * scale, y * scale, z * scale);
    if (isFruit) seasonalFoliageMaterials.oranges.push(dot);
    else seasonalFoliageMaterials.blossoms.push(dot);
    group.add(dot);
  });

  return group;
}

/**
 * Reusable Rose Bush (بوته گل محمدی شیراز)
 */
export function createRoseBush(scale = 1) {
  const group = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x265e44,
    roughness: 0.85,
    flatShading: true,
  });
  seasonalFoliageMaterials.roseLeaves.push(leafMat);
  const leaf = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.42 * scale, 0),
    leafMat
  );
  leaf.scale.set(1.3, 0.65, 1.15);
  leaf.position.y = 0.2 * scale;
  group.add(leaf);

  const roseMat = new THREE.MeshStandardMaterial({
    color: 0xf06d93,
    emissive: 0x3b0e1e,
    roughness: 0.5,
  });
  [
    [-0.18, 0.38, 0.14],
    [0.16, 0.42, -0.12],
    [0.02, 0.46, 0.2],
  ].forEach(([rx, ry, rz]) => {
    const rose = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 7, 7), roseMat);
    rose.position.set(rx * scale, ry * scale, rz * scale);
    seasonalFoliageMaterials.roses.push(rose);
    group.add(rose);
  });

  return group;
}

/**
 * Reusable Garden Lantern (چراغ باغی) whose emissive bulb glows warmly at night
 */
export function createLantern(nightGlowTargets) {
  const group = new THREE.Group();

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.06, 0.95, 6),
    new THREE.MeshStandardMaterial({ color: 0x2a3345, metalness: 0.45, roughness: 0.5 })
  );
  pole.position.y = 0.47;
  pole.castShadow = true;
  group.add(pole);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffb347,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), bulbMat);
  bulb.position.y = 1.02;
  group.add(bulb);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.14, 6),
    new THREE.MeshStandardMaterial({ color: 0x1e2c44, metalness: 0.4, roughness: 0.5 })
  );
  cap.position.y = 1.16;
  group.add(cap);

  if (nightGlowTargets) {
    nightGlowTargets.push({
      material: bulbMat,
      dayIntensity: 0.35,
      nightIntensity: 2.5,
      flickerSeed: Math.random() * Math.PI * 2,
    });
  }

  return group;
}

/**
 * Ornate Persian Arched Stone Bridge with Parapets & Corner Lanterns (پل سنگی طاق‌دار و چراغ‌دار)
 */
function createArchedBridge(stoneMat, nightGlowTargets) {
  const bridge = new THREE.Group();
  const segments = 9;
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1) - 0.5;
    const archY = 0.34 + Math.cos(t * Math.PI) * 0.34;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.14, 0.44), stoneMat);
    step.position.set(0, archY, t * 3.18);
    step.rotation.x = Math.sin(t * Math.PI) * 0.22;
    step.castShadow = true;
    step.receiveShadow = true;
    bridge.add(step);
  }

  [-0.68, 0.68].forEach((rx) => {
    for (let p = -1; p <= 1; p++) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.16), stoneMat);
      const archY = 0.48 + (p === 0 ? 0.32 : 0.06);
      pillar.position.set(rx, archY, p * 1.32);
      pillar.castShadow = true;
      bridge.add(pillar);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 3.06), stoneMat);
    rail.position.set(rx, 0.78, 0);
    rail.castShadow = true;
    bridge.add(rail);
  });

  if (nightGlowTargets) {
    const postBulbMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a0,
      emissive: 0xffb347,
      emissiveIntensity: 0.4,
      roughness: 0.2,
    });
    nightGlowTargets.push({
      material: postBulbMat,
      dayIntensity: 0.4,
      nightIntensity: 2.6,
      flickerSeed: Math.random() * Math.PI * 2,
    });
    [
      [0.68, 0.92, 1.32],
      [-0.68, 0.92, 1.32],
      [0.68, 0.92, -1.32],
      [-0.68, 0.92, -1.32],
    ].forEach(([lx, ly, lz]) => {
      const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), postBulbMat);
      lantern.position.set(lx, ly, lz);
      bridge.add(lantern);
    });
  }

  return bridge;
}

/**
 * Miniature Carved Wooden River Pier / Dock with Corner Lantern (اسکله چوبی ساحل رودخانه)
 */
function createWoodenPier(nightGlowTargets) {
  const pier = new THREE.Group();
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.84 });
  const plankMat = new THREE.MeshStandardMaterial({ color: 0x875632, roughness: 0.78 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.95), plankMat);
  deck.position.set(0, 0.26, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  pier.add(deck);

  for (let s = -2; s <= 2; s++) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.96), timberMat);
    seam.position.set(s * 0.34, 0.262, 0);
    pier.add(seam);
  }

  [-0.72, 0.72].forEach((px) => {
    [-0.36, 0.36].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.56, 8), timberMat);
      post.position.set(px, 0.22, pz);
      post.castShadow = true;
      pier.add(post);
    });
  });

  const ropeRail = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.05), timberMat);
  ropeRail.position.set(0, 0.48, -0.36);
  pier.add(ropeRail);

  const lantern = createLantern(nightGlowTargets);
  lantern.scale.setScalar(0.68);
  lantern.position.set(-0.72, 0.3, 0.36);
  pier.add(lantern);

  return pier;
}

/**
 * Miniature Traditional Persian Wooden River Boat (قایق چوبی جویبار)
 */
function createRiverBoat(nightGlowTargets) {
  const boat = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x6f4324, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd9a85b, roughness: 0.6 });

  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.05, 8), hullMat);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(0.65, 1, 1.35);
  boat.add(hull);

  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.22), trimMat);
  bench.position.y = 0.09;
  boat.add(bench);

  const prowBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe5a8,
    emissive: 0xffb74d,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  if (nightGlowTargets) {
    nightGlowTargets.push({
      material: prowBulbMat,
      dayIntensity: 0.45,
      nightIntensity: 2.4,
      flickerSeed: Math.random() * Math.PI * 2,
    });
  }
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), prowBulbMat);
  lantern.position.set(0.45, 0.16, 0);
  boat.add(lantern);

  return boat;
}

/**
 * Builds the Floating Miniature Island of Shiraz
 */
export function buildShirazIsland(textures, nightGlowTargets) {
  const islandGroup = new THREE.Group();
  islandGroup.name = 'ShirazFloatingIsland';

  // 1. Top lush & sandy Shiraz plateau (High-Res 128-segment hemisphere with 2K Meadow & Bump)
  const topGeo = new THREE.CylinderGeometry(38.0, 36.8, 1.55, 128);
  const topMat = new THREE.MeshStandardMaterial({
    map: textures.meadow,
    bumpMap: textures.meadowBump || textures.sandstoneBump,
    bumpScale: 0.035,
    color: 0x89ab81,
    roughness: 0.88,
  });
  seasonalFoliageMaterials.meadow = topMat;
  const topPlateau = new THREE.Mesh(topGeo, topMat);
  topPlateau.position.y = -0.55;
  topPlateau.receiveShadow = true;
  islandGroup.add(topPlateau);

  // Inner warm symmetrical Persian Shamsa mosaic plaza disc (128-segment)
  const plazaGeo = new THREE.CylinderGeometry(28.5, 28.8, 0.14, 128);
  const plazaMat = new THREE.MeshStandardMaterial({
    map: textures.shamsaPlaza,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.035,
    color: 0xf4e6cc,
    roughness: 0.72,
    metalness: 0.04,
  });
  seasonalFoliageMaterials.plaza = plazaMat;
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.position.y = 0.22;
  plaza.receiveShadow = true;
  islandGroup.add(plaza);

  // Symmetrical 16-fold ornamental Turquoise & Brass Plaza Coping Rings + Rim Medallions
  const plazaTrimMat = new THREE.MeshStandardMaterial({
    map: textures.turquoiseTile,
    color: 0x3bd4c4,
    roughness: 0.42,
    metalness: 0.14,
  });
  const brassTrimMat = new THREE.MeshStandardMaterial({
    color: 0xeec467,
    roughness: 0.36,
    metalness: 0.58,
  });
  const innerSymRing = new THREE.Mesh(new THREE.TorusGeometry(13.8, 0.11, 8, 96), plazaTrimMat);
  innerSymRing.rotation.x = Math.PI / 2;
  innerSymRing.position.y = 0.285;
  islandGroup.add(innerSymRing);

  const outerPlazaTrim = new THREE.Mesh(new THREE.TorusGeometry(28.75, 0.16, 8, 128), brassTrimMat);
  outerPlazaTrim.rotation.x = Math.PI / 2;
  outerPlazaTrim.position.y = 0.26;
  islandGroup.add(outerPlazaTrim);

  const rimBand = new THREE.Mesh(new THREE.TorusGeometry(37.95, 0.24, 10, 128), plazaTrimMat);
  rimBand.rotation.x = Math.PI / 2;
  rimBand.position.y = 0.18;
  islandGroup.add(rimBand);

  const buttressStoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstone,
    color: 0xe3c89c,
    roughness: 0.78,
  });
  for (let b = 0; b < 16; b++) {
    const ang = (b * Math.PI * 2) / 16;
    const mz = Math.sin(ang) * 37.9;
    // Keep East waterfall spillway & West Zagros springhead open
    if (Math.abs(mz) < 2.2) continue;
    const mx = Math.cos(ang) * 37.9;
    const pilaster = new THREE.Group();
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.78), buttressStoneMat);
    block.castShadow = true;
    block.receiveShadow = true;
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), brassTrimMat);
    jewel.position.y = 0.46;
    pilaster.add(block, jewel);
    pilaster.position.set(mx, 0.08, mz);
    pilaster.rotation.y = -ang;
    islandGroup.add(pilaster);
  }

  // 2. Harmonious Symmetrically Fluted Rocky Floating Hemisphere Underside
  const strataSpecs = [
    { rTop: 36.6, rBot: 30.8, h: 4.2, y: -3.35, color: 0xb98a5c, flutes: 16 },
    { rTop: 30.2, rBot: 21.0, h: 5.8, y: -8.1, color: 0x8e6443, flutes: 16 },
    { rTop: 20.4, rBot: 7.5, h: 7.4, y: -14.4, color: 0x624436, flutes: 8 },
  ];

  strataSpecs.forEach((s) => {
    const geo = new THREE.CylinderGeometry(s.rTop, s.rBot, s.h, 64);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const angle = Math.atan2(vz, vx);
      const wobble = 1 + 0.036 * Math.cos(angle * s.flutes);
      pos.setX(i, vx * wobble);
      pos.setZ(i, vz * wobble);
    }
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: textures.sandstone,
        bumpMap: textures.sandstoneBump,
        bumpScale: 0.055,
        color: s.color,
        roughness: 0.88,
        flatShading: true,
      })
    );
    mesh.position.y = s.y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    islandGroup.add(mesh);
  });

  // Symmetrical Floating Astrolabe Halo & 16 Radial Crystal Shards Under the Hemisphere
  const lowerHalo = new THREE.Mesh(new THREE.TorusGeometry(24.8, 0.22, 8, 96), brassTrimMat);
  lowerHalo.rotation.x = Math.PI / 2;
  lowerHalo.position.y = -6.8;
  islandGroup.add(lowerHalo);

  const floatingShards = [];
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x99704e,
    roughness: 0.86,
    flatShading: true,
  });
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const dist = i % 2 === 0 ? 31.2 : 26.8;
    const yPos = i % 2 === 0 ? -6.2 : -9.4;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(i % 2 === 0 ? 1.15 : 0.9, 0), shardMat);
    shard.position.set(Math.cos(angle) * dist, yPos, Math.sin(angle) * dist);
    shard.scale.set(1.15, 0.85, 1.0);
    shard.rotation.y = -angle;
    shard.userData = { baseY: yPos, phase: (i % 2) * Math.PI };
    islandGroup.add(shard);
    floatingShards.push(shard);
  }

  // Soft Stylized Floating Clouds around the lower cliffs
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xfff5ec,
    transparent: true,
    opacity: 0.72,
    roughness: 0.95,
    flatShading: true,
  });
  for (let c = 0; c < 12; c++) {
    const cloudGroup = new THREE.Group();
    const angle = (c / 12) * Math.PI * 2 + 0.3;
    const dist = 40.5 + (c % 2) * 5.2;
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 - p * 0.25, 1), cloudMat);
      puff.position.set((p - 1) * 1.15, (p % 2) * 0.3, 0);
      puff.scale.set(1.3, 0.55, 0.95);
      cloudGroup.add(puff);
    }
    cloudGroup.position.set(Math.cos(angle) * dist, -2.6 - (c % 3) * 1.4, Math.sin(angle) * dist);
    cloudGroup.rotation.y = -angle;
    cloudGroup.userData = { baseAngle: angle, dist, baseY: cloudGroup.position.y, speed: 0.015 + c * 0.003 };
    islandGroup.add(cloudGroup);
    clouds.push(cloudGroup);
  }

  // 3. Zagros Mountains silhouette behind Persepolis & Quran Gate (north rim)
  const mountainMat = new THREE.MeshStandardMaterial({
    color: 0xa67c5b,
    roughness: 0.95,
    flatShading: true,
  });
  seasonalFoliageMaterials.mountain = mountainMat;
  const peaks = [
    { x: -18.5, z: -30.5, r: 4.0, h: 5.5 },
    { x: -13.0, z: -32.2, r: 4.4, h: 6.4 },
    { x: -7.5, z: -33.5, r: 4.8, h: 7.4 },
    { x: -1.8, z: -34.2, r: 5.2, h: 8.2 },
    { x: 4.2, z: -33.8, r: 4.8, h: 7.2 },
    { x: 10.2, z: -32.2, r: 4.2, h: 6.0 },
    { x: 15.8, z: -30.0, r: 3.9, h: 5.6 },
    { x: 22.2, z: -28.2, r: 3.8, h: 5.5 },
    { x: 27.8, z: -22.5, r: 3.4, h: 4.8 },
  ];
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    roughness: 0.75,
    transparent: true,
    opacity: 0,
    flatShading: true,
  });
  seasonalFoliageMaterials.snowCaps.push(snowMat);

  peaks.forEach((p) => {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(p.r, p.h, 7), mountainMat);
    peak.position.set(p.x, p.h * 0.5 + 0.1, p.z);
    peak.rotation.y = p.x * 0.4;
    peak.castShadow = true;
    peak.receiveShadow = true;
    islandGroup.add(peak);

    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(p.r * 0.36, p.h * 0.36, 7), snowMat);
    snowCap.position.set(p.x, p.h * 0.83 + 0.1, p.z);
    snowCap.rotation.y = p.x * 0.4;
    islandGroup.add(snowCap);
  });

  // 4. Central Shiraz Turquoise Fountain Plaza (حوض میانی شیراز)
  const tileRing = new THREE.Mesh(
    new THREE.CylinderGeometry(3.35, 3.45, 0.12, 8),
    new THREE.MeshStandardMaterial({
      map: textures.turquoiseTile,
      color: 0x4ad8c9,
      roughness: 0.45,
    })
  );
  tileRing.position.y = 0.28;
  tileRing.receiveShadow = true;
  islandGroup.add(tileRing);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.75, 0.35, 8),
    new THREE.MeshStandardMaterial({ color: 0xe6cda5, roughness: 0.75 })
  );
  rim.position.y = 0.38;
  rim.receiveShadow = true;
  islandGroup.add(rim);

  const waterMat = new THREE.MeshPhysicalMaterial({
    map: textures.riverWater || null,
    color: 0x2ec4b6,
    emissive: 0x0b4b45,
    emissiveIntensity: 0.26,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.95,
    envMapIntensity: 1.65,
  });
  seasonalFoliageMaterials.water.push(waterMat);
  const centerWater = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.38, 8), waterMat);
  centerWater.position.y = 0.4;
  islandGroup.add(centerWater);

  const fountainSpire = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xf0c45d, roughness: 0.3, metalness: 0.7 })
  );
  fountainSpire.position.y = 0.98;
  islandGroup.add(fountainSpire);

  const fountainCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xdffcf9, transparent: true, opacity: 0.85 })
  );
  fountainCrown.position.y = 1.72;
  islandGroup.add(fountainCrown);

  // Concentric Animated Water Ripples on Shamsa Fountain, Zagros Spring & Waterfall Crest
  const waterRipples = [];
  function addWaterRipple(parent, x, y, z, baseRadius, phase) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(baseRadius * 0.78, baseRadius, 28),
      new THREE.MeshBasicMaterial({
        color: 0xdffcf9,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    ring.userData = { phase, baseOpacity: 0.55 };
    parent.add(ring);
    waterRipples.push(ring);
  }
  addWaterRipple(islandGroup, 0, 0.605, 0, 0.95, 0);
  addWaterRipple(islandGroup, 0, 0.605, 0, 1.35, 1.6);

  // Stone Promenade Curb Ring around Central Square
  const promenadeCurb = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.14, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0xd9be93, roughness: 0.8 })
  );
  promenadeCurb.rotation.x = Math.PI / 2;
  promenadeCurb.position.y = 0.31;
  islandGroup.add(promenadeCurb);

  // 5. Meandering Turquoise Shiraz River, Stone Embankments, Reeds, Boats, Arched Bridges & Waterfall
  const riverWaterTex = textures.riverWater || null;
  const canalMat = new THREE.MeshPhysicalMaterial({
    map: riverWaterTex,
    color: 0x35d6c5,
    emissive: 0x0b4a44,
    emissiveIntensity: 0.24,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.95,
    envMapIntensity: 1.65,
    transparent: true,
    opacity: 0.9,
  });
  seasonalFoliageMaterials.water.push(canalMat);

  const canalPoints = [
    new THREE.Vector3(-35.4, 0.28, -0.78),
    new THREE.Vector3(-23.0, 0.28, -0.58),
    new THREE.Vector3(-12.0, 0.28, -0.34),
    new THREE.Vector3(0, 0.28, 0),
    new THREE.Vector3(12.0, 0.28, 0.34),
    new THREE.Vector3(23.5, 0.28, 0.58),
    new THREE.Vector3(38.18, 0.28, 0.8),
  ];
  const canalCurve = new THREE.CatmullRomCurve3(canalPoints);

  // Darker stone riverbed channel underneath the translucent water
  const bedGeo = new THREE.TubeGeometry(canalCurve, 96, 1.56, 8, false);
  bedGeo.scale(1, 0.12, 1);
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x263b42, roughness: 0.92 });
  const bedMesh = new THREE.Mesh(bedGeo, bedMat);
  bedMesh.position.y = 0.23;
  bedMesh.receiveShadow = true;
  islandGroup.add(bedMesh);

  // Flowing wider turquoise water ribbon (high-res 144x18 smooth curve)
  const canalGeo = new THREE.TubeGeometry(canalCurve, 144, 1.34, 18, false);
  canalGeo.scale(1, 0.16, 1);
  const canalMesh = new THREE.Mesh(canalGeo, canalMat);
  canalMesh.position.y = 0.27;
  canalMesh.receiveShadow = true;
  islandGroup.add(canalMesh);

  // Left & right carved Shiraz sandstone riverbanks + riverside flagstone quay curbing
  const leftBankPts = [];
  const rightBankPts = [];
  const leftWalkPts = [];
  const rightWalkPts = [];
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const pt = canalCurve.getPointAt(u);
    const tan = canalCurve.getTangentAt(u);
    const nx = -tan.z;
    const nz = tan.x;
    const len = Math.hypot(nx, nz) || 1;
    const ox = (nx / len) * 1.48;
    const oz = (nz / len) * 1.48;
    leftBankPts.push(new THREE.Vector3(pt.x + ox, 0.36, pt.z + oz));
    rightBankPts.push(new THREE.Vector3(pt.x - ox, 0.36, pt.z - oz));
    const wx = (nx / len) * 1.84;
    const wz = (nz / len) * 1.84;
    leftWalkPts.push(new THREE.Vector3(pt.x + wx, 0.295, pt.z + wz));
    rightWalkPts.push(new THREE.Vector3(pt.x - wx, 0.295, pt.z - wz));
  }
  const bankStoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    color: 0xdcc29a,
    roughness: 0.8,
  });
  [leftBankPts, rightBankPts].forEach((pts) => {
    const bankCurve = new THREE.CatmullRomCurve3(pts);
    const bankGeo = new THREE.TubeGeometry(bankCurve, 72, 0.22, 7, false);
    const bankMesh = new THREE.Mesh(bankGeo, bankStoneMat);
    bankMesh.castShadow = true;
    bankMesh.receiveShadow = true;
    islandGroup.add(bankMesh);
  });
  const walkBankMat = new THREE.MeshStandardMaterial({
    map: textures.courtyardPaving || textures.sandstone,
    color: 0xd9bf96,
    roughness: 0.84,
  });
  [leftWalkPts, rightWalkPts].forEach((pts) => {
    const wCurve = new THREE.CatmullRomCurve3(pts);
    const wGeo = new THREE.TubeGeometry(wCurve, 64, 0.2, 6, false);
    wGeo.scale(1, 0.25, 1);
    const wMesh = new THREE.Mesh(wGeo, walkBankMat);
    wMesh.receiveShadow = true;
    islandGroup.add(wMesh);
  });

  // River pebbles, lakeside reeds & wooden boats
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x9b8e7e, roughness: 0.88, flatShading: true });
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x3b7a4f, roughness: 0.82 });
  seasonalFoliageMaterials.reeds.push(reedMat);
  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x2e8253, roughness: 0.72 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf6a9c0, emissive: 0x3d1022, roughness: 0.5 });

  // West Zagros Springhead Grotto & Rocky Cascade (سرچشمه کوهستانی غرب رودخانه)
  const springGroup = new THREE.Group();
  const springCliffMat = new THREE.MeshStandardMaterial({
    map: textures.cliff,
    color: 0x9b795a,
    roughness: 0.92,
    flatShading: true,
  });
  const springPool = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.25, 0.22, 18), canalMat);
  springPool.position.set(-34.9, 0.31, -0.78);
  springGroup.add(springPool);
  addWaterRipple(springGroup, -34.9, 0.435, -0.78, 1.15, 0.8);
  addWaterRipple(springGroup, -34.9, 0.435, -0.78, 1.55, 2.4);

  [
    [-36.5, 0.85, -0.78, 1.35, 1.05],
    [-35.9, 0.72, -1.95, 0.95, 0.85],
    [-35.9, 0.72, 0.42, 0.95, 0.85],
    [-36.2, 1.35, -1.25, 0.85, 1.15],
    [-36.1, 1.28, -0.25, 0.82, 1.1],
    [-35.1, 0.52, -2.35, 0.62, 0.6],
    [-35.1, 0.52, 0.82, 0.62, 0.6],
  ].forEach(([bx, by, bz, br, bh], idx) => {
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 0), springCliffMat);
    boulder.position.set(bx, by, bz);
    boulder.scale.set(1.05, bh, 1.1);
    boulder.rotation.y = idx * 0.9;
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    springGroup.add(boulder);
  });

  [-1.12, -0.45].forEach((sz, idx) => {
    const springJet = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.15, 0.36),
      new THREE.MeshStandardMaterial({
        map: riverWaterTex,
        color: 0x62ede0,
        emissive: 0x1aa194,
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0.84,
        roughness: 0.12,
      })
    );
    springJet.position.set(-35.65, 0.74 - idx * 0.05, sz);
    springJet.rotation.z = -0.48;
    springGroup.add(springJet);
  });
  islandGroup.add(springGroup);

  for (let i = 0; i < 42; i++) {
    const u = 0.05 + (i / 42) * 0.9;
    const pt = canalCurve.getPointAt(u);
    if (Math.hypot(pt.x, pt.z) < 4.5) continue; // Keep central plaza clean
    const tan = canalCurve.getTangentAt(u);
    const side = i % 2 === 0 ? 1 : -1;
    const nx = -tan.z * side;
    const nz = tan.x * side;
    const len = Math.hypot(nx, nz) || 1;
    const bankDist = 1.66 + (i % 3) * 0.16;
    const px = pt.x + (nx / len) * bankDist;
    const pz = pt.z + (nz / len) * bankDist;

    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.15 + (i % 4) * 0.045, 0),
      pebbleMat
    );
    rock.position.set(px, 0.34, pz);
    rock.scale.set(1.25, 0.68, 0.98);
    rock.rotation.y = i * 0.8;
    islandGroup.add(rock);

    if (i % 3 === 0) {
      const reedCluster = new THREE.Group();
      for (let r = 0; r < 5; r++) {
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.58 + (r % 2) * 0.24, 5), reedMat);
        blade.position.set((r - 2) * 0.055, 0.29, ((r % 2) - 0.5) * 0.08);
        blade.rotation.z = (r - 2) * 0.1;
        reedCluster.add(blade);
      }
      reedCluster.position.set(px, 0.26, pz);
      islandGroup.add(reedCluster);
    }
  }

  // Two Wooden Riverside Boat Piers / Docks (اسکله قایقرانی)
  [
    { x: -13.8, z: -1.78, ry: 0.02 },
    { x: 13.8, z: 1.78, ry: Math.PI - 0.02 },
  ].forEach((p) => {
    const pier = createWoodenPier(nightGlowTargets);
    pier.position.set(p.x, 0.18, p.z);
    pier.rotation.y = p.ry;
    islandGroup.add(pier);
  });

  // Animated River Boats & Floating Lotus Pads
  const riverFloats = [];
  const boatPositions = [0.14, 0.34, 0.68, 0.88];
  boatPositions.forEach((u, idx) => {
    const pt = canalCurve.getPointAt(u);
    const tan = canalCurve.getTangentAt(u);
    const boat = createRiverBoat(nightGlowTargets);
    boat.position.set(pt.x, 0.36, pt.z);
    boat.rotation.y = Math.atan2(-tan.z, tan.x);
    boat.userData = { baseY: 0.36, phase: idx * 1.9, curveU: u };
    islandGroup.add(boat);
    riverFloats.push(boat);
  });

  [0.1, 0.19, 0.28, 0.39, 0.61, 0.72, 0.8, 0.91].forEach((u, idx) => {
    const pt = canalCurve.getPointAt(u);
    const padGroup = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 9), lilyMat);
    const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), lotusMat);
    flower.position.y = 0.055;
    padGroup.add(pad, flower);
    padGroup.position.set(pt.x + (idx % 2 === 0 ? 0.36 : -0.36), 0.34, pt.z + (idx % 3 === 0 ? 0.42 : -0.42));
    padGroup.userData = { baseY: 0.34, phase: idx * 1.25 };
    islandGroup.add(padGroup);
    riverFloats.push(padGroup);
  });

  // Expanded Cascading Waterfall spilling cleanly OVER the outer East cliff rim (x = 38.0 -> 38.65)
  const waterfallMat = new THREE.MeshStandardMaterial({
    map: riverWaterTex,
    color: 0x5be3d6,
    emissive: 0x158f83,
    emissiveIntensity: 0.48,
    transparent: true,
    opacity: 0.84,
    roughness: 0.12,
  });

  // Curved convex spill lip carrying water smoothly from river mouth (x=38.10, y=0.30) over the cliff edge (x=38.62, y=-0.22)
  const waterfallCrest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 2.58, 20, 1, false, Math.PI * 0.5, Math.PI * 0.5),
    waterfallMat
  );
  waterfallCrest.rotation.x = Math.PI / 2;
  waterfallCrest.rotation.z = -0.02;
  waterfallCrest.position.set(38.1, -0.22, 0.8);
  islandGroup.add(waterfallCrest);

  // Main vertical waterfall curtain outside the cliff strata (width 2.58 along Z, depth 0.44 along X)
  const waterfall = new THREE.Mesh(new THREE.BoxGeometry(0.44, 9.6, 2.58), waterfallMat);
  waterfall.position.set(38.62, -5.0, 0.8);
  waterfall.rotation.y = -0.02;
  islandGroup.add(waterfall);

  // Rocky cliff boulders framing the East spillway edge (outside bank width, never blocking water)
  [
    [37.55, 0.46, -0.88, 0.78],
    [37.55, 0.46, 2.48, 0.78],
    [38.05, -0.55, -0.96, 0.72],
    [38.05, -0.55, 2.56, 0.72],
  ].forEach(([rx, ry, rz, rr], idx) => {
    const lipRock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), springCliffMat);
    lipRock.position.set(rx, ry, rz);
    lipRock.scale.set(1.1, 0.9, 1.0);
    lipRock.rotation.y = idx * 0.7;
    islandGroup.add(lipRock);
  });

  const waterfallFoam = new THREE.Group();
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xebfffd,
    emissive: 0x7ef5e8,
    emissiveIntensity: 0.38,
    transparent: true,
    opacity: 0.86,
    roughness: 0.36,
  });
  for (let f = 0; f < 10; f++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24 + (f % 3) * 0.08, 8, 8), foamMat);
    puff.position.set(
      38.18 + Math.sin(f * 1.1) * 0.36,
      0.24 - (f % 2) * 0.14,
      -0.32 + (f / 9) * 2.24
    );
    waterfallFoam.add(puff);
  }
  for (let m = 0; m < 6; m++) {
    const mistPuff = new THREE.Mesh(new THREE.SphereGeometry(0.38 + (m % 2) * 0.14, 8, 8), foamMat);
    mistPuff.position.set(
      38.62 + (m % 2 === 0 ? -0.15 : 0.18),
      -9.65 + (m % 2) * 0.18,
      -0.2 + (m / 5) * 2.0
    );
    waterfallFoam.add(mistPuff);
  }
  islandGroup.add(waterfallFoam);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.courtyardPaving || textures.sandstone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.03,
    color: 0xdcc399,
    roughness: 0.78,
  });

  // Carved Stone Garden Benches overlooking Central Fountain & Riverbanks
  [
    { x: 4.9, z: -2.45, r: -0.45 },
    { x: -4.9, z: 2.45, r: 2.68 },
    { x: -12.6, z: -2.45, r: 0.04 },
    { x: 12.6, z: 2.45, r: Math.PI - 0.04 },
    { x: -24.2, z: 2.38, r: Math.PI - 0.03 },
    { x: 24.2, z: -2.38, r: 0.03 },
  ].forEach((b) => {
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.42), stoneMat);
    seat.position.y = 0.34;
    seat.castShadow = true;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.36), stoneMat);
    legL.position.set(-0.42, 0.15, 0);
    const legR = legL.clone();
    legR.position.x = 0.42;
    bench.add(seat, legL, legR);
    bench.position.set(b.x, 0.26, b.z);
    bench.rotation.y = b.r;
    islandGroup.add(bench);
  });

  // Four symmetrical arched stone bridges crossing the East-West river at inner (r=7.4) & outer (r=19.5) boulevards
  [
    { x: -19.5, z: -0.5, ry: -0.025 },
    { x: -7.4, z: -0.21, ry: -0.028 },
    { x: 7.4, z: 0.21, ry: 0.028 },
    { x: 19.5, z: 0.5, ry: 0.025 },
  ].forEach(({ x, z, ry }) => {
    const bridge = createArchedBridge(stoneMat, nightGlowTargets);
    bridge.position.set(x, 0.12, z);
    bridge.rotation.y = ry;
    islandGroup.add(bridge);
  });

  // Two concentric ring promenade avenues + clean radial stone pathways leading to every monument entrance
  [
    { radius: 7.4, count: 44, size: 0.42 },
    { radius: 19.5, count: 92, size: 0.48 },
  ].forEach(({ radius, count, size }) => {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const sx = Math.cos(ang) * radius;
      const sz = Math.sin(ang) * radius;
      if (Math.abs(sz) < 1.9) continue;
      const paver = new THREE.Mesh(new THREE.CylinderGeometry(size, size + 0.05, 0.08, 8), stoneMat);
      paver.position.set(sx, 0.28, sz);
      paver.receiveShadow = true;
      islandGroup.add(paver);
    }
  });

  LANDMARKS.forEach((lm) => {
    const px = lm.position[0];
    const pz = lm.position[2];
    const dist = Math.hypot(px, pz);
    const startDist = 4.4;
    const endDist = Math.max(startDist + 1.5, dist - 4.1);
    const steps = Math.max(4, Math.round((endDist - startDist) / 1.15));
    for (let s = 0; s <= steps; s++) {
      const d = THREE.MathUtils.lerp(startDist, endDist, s / steps);
      const sx = (px / dist) * d;
      const sz = (pz / dist) * d;
      if (Math.abs(sz) < 1.9) continue;
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.08, 8), stoneMat);
      stone.position.set(sx, 0.28, sz);
      stone.receiveShadow = true;
      islandGroup.add(stone);
    }
  });

  // 6. Symmetrically Organized Shiraz Flora, Rose Bushes & Avenue Lanterns
  const floraSpots = [
    { type: 'cypress', x: -13.5, z: -2.95, h: 3.5 },
    { type: 'cypress', x: 13.5, z: -2.85, h: 3.5 },
    { type: 'cypress', x: -13.5, z: 2.85, h: 3.5 },
    { type: 'cypress', x: 13.5, z: 2.95, h: 3.5 },
    { type: 'cypress', x: -27.5, z: -3.15, h: 3.7 },
    { type: 'cypress', x: 27.5, z: -2.85, h: 3.7 },
    { type: 'cypress', x: -27.5, z: 2.85, h: 3.7 },
    { type: 'cypress', x: 27.5, z: 3.15, h: 3.7 },
    { type: 'cypress', x: -6.8, z: -18.5, h: 3.4 },
    { type: 'cypress', x: 6.8, z: -18.5, h: 3.4 },
    { type: 'orange', x: -3.8, z: -4.2, s: 1.0 },
    { type: 'orange', x: 3.8, z: -4.2, s: 1.0 },
    { type: 'orange', x: -3.8, z: 4.2, s: 1.0 },
    { type: 'orange', x: 3.8, z: 4.2, s: 1.0 },
    { type: 'orange', x: 0, z: 16.5, s: 1.08 },
    { type: 'orange', x: -15.2, z: -14.8, s: 1.02 },
    { type: 'orange', x: 15.2, z: -14.8, s: 1.02 },
    { type: 'rose', x: 0, z: -5.4, s: 1.05 },
    { type: 'rose', x: -5.1, z: 2.55, s: 1.0 },
    { type: 'rose', x: 5.1, z: -2.55, s: 1.0 },
    { type: 'rose', x: -11.5, z: 16.5, s: 1.05 },
    { type: 'rose', x: 11.5, z: 16.5, s: 1.05 },
    { type: 'rose', x: 0, z: 23.5, s: 1.05 },
  ];

  floraSpots.forEach((f) => {
    let obj;
    if (f.type === 'cypress') obj = createCypressTree(f.h, 0.48);
    else if (f.type === 'orange') obj = createOrangeTree(f.s);
    else obj = createRoseBush(f.s);
    obj.position.set(f.x, 0.26, f.z);
    islandGroup.add(obj);
  });

  const lanternPositions = [
    [3.8, 0.26, 3.6],
    [-3.8, 0.26, 3.6],
    [3.8, 0.26, -3.6],
    [-3.8, 0.26, -3.6],
    [-9.2, 0.26, -2.45],
    [9.2, 0.26, 2.45],
    [-17.8, 0.26, -2.5],
    [17.8, 0.26, 2.5],
    [-25.8, 0.26, -2.55],
    [25.8, 0.26, 2.55],
    [0, 0.26, 14.5],
    [0, 0.26, -15.5],
    [-14.2, 0.26, 13.8],
    [14.2, 0.26, 13.8],
    [-14.2, 0.26, -13.8],
    [14.2, 0.26, -13.8],
  ];
  lanternPositions.forEach(([lx, ly, lz]) => {
    const lantern = createLantern(nightGlowTargets);
    lantern.position.set(lx, ly, lz);
    islandGroup.add(lantern);
  });

  // 7. Instanced 3D Seasonal Ground Details (3 draw calls total for 550+ details!)
  const dummy = new THREE.Object3D();

  // 7a. Spring Fallen Blossom Carpet (گلبرگ‌های ریخته بهار نارنج)
  const springCount = 220;
  const springGeo = new THREE.CircleGeometry(0.18, 6);
  springGeo.rotateX(-Math.PI / 2);
  const springMat = new THREE.MeshBasicMaterial({
    color: 0xffeef4,
    transparent: true,
    opacity: 0.85,
  });
  const springPetalsMesh = new THREE.InstancedMesh(springGeo, springMat, springCount);
  for (let i = 0; i < springCount; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = 4.5 + ((i * 37) % 30);
    dummy.position.set(Math.cos(ang) * rad, 0.315, Math.sin(ang) * rad);
    dummy.rotation.y = ang;
    const sc = 0.7 + (i % 4) * 0.25;
    dummy.scale.set(sc, 1, sc * 0.7);
    dummy.updateMatrix();
    springPetalsMesh.setMatrixAt(i, dummy.matrix);
  }
  springPetalsMesh.instanceMatrix.needsUpdate = true;
  islandGroup.add(springPetalsMesh);
  seasonalFoliageMaterials.springPetalsMesh = springPetalsMesh;

  // 7a-2. Summer Vibrant Wildflower Blooms (گلزار تابستانی سبز و رنگارنگ)
  const summerCount = 210;
  const summerGeo = new THREE.CircleGeometry(0.16, 5);
  summerGeo.rotateX(-Math.PI / 2);
  const summerMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
  });
  const summerFlowersMesh = new THREE.InstancedMesh(summerGeo, summerMat, summerCount);
  const summerFlowerColors = [
    new THREE.Color(0xff9f1c), // vibrant marigold orange
    new THREE.Color(0xff4d88), // deep Shiraz rose magenta
    new THREE.Color(0xffd23f), // bright sunflower gold
    new THREE.Color(0xb565f7), // summer lavender violet
  ];
  for (let i = 0; i < summerCount; i++) {
    const ang = (i * 2.39996 + 0.35) % (Math.PI * 2);
    const rad = 5.2 + ((i * 41) % 30);
    dummy.position.set(Math.cos(ang) * rad, 0.32, Math.sin(ang) * rad);
    dummy.rotation.y = ang * 1.3;
    const sc = 0.8 + (i % 4) * 0.22;
    dummy.scale.set(sc, 1, sc);
    dummy.updateMatrix();
    summerFlowersMesh.setMatrixAt(i, dummy.matrix);
    summerFlowersMesh.setColorAt(i, summerFlowerColors[i % summerFlowerColors.length]);
  }
  summerFlowersMesh.instanceMatrix.needsUpdate = true;
  if (summerFlowersMesh.instanceColor) summerFlowersMesh.instanceColor.needsUpdate = true;
  summerFlowersMesh.visible = false;
  islandGroup.add(summerFlowersMesh);
  seasonalFoliageMaterials.summerFlowersMesh = summerFlowersMesh;

  // 7b. Autumn Fallen Leaves Carpet (برگ‌های ریخته پاییزی)
  const autumnCount = 240;
  const autumnGeo = new THREE.CircleGeometry(0.24, 5);
  autumnGeo.rotateX(-Math.PI / 2);
  const autumnMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
  });
  const autumnLeavesMesh = new THREE.InstancedMesh(autumnGeo, autumnMat, autumnCount);
  const leafColors = [new THREE.Color(0xe69f3a), new THREE.Color(0xc44b31), new THREE.Color(0xd9732b)];
  for (let i = 0; i < autumnCount; i++) {
    const ang = (i * 2.39996 + 0.7) % (Math.PI * 2);
    const rad = 4.2 + ((i * 43) % 31);
    dummy.position.set(Math.cos(ang) * rad, 0.318, Math.sin(ang) * rad);
    dummy.rotation.y = i * 0.9;
    const sc = 0.75 + (i % 4) * 0.28;
    dummy.scale.set(sc, 1, sc * 0.65);
    dummy.updateMatrix();
    autumnLeavesMesh.setMatrixAt(i, dummy.matrix);
    autumnLeavesMesh.setColorAt(i, leafColors[i % leafColors.length]);
  }
  autumnLeavesMesh.instanceMatrix.needsUpdate = true;
  if (autumnLeavesMesh.instanceColor) autumnLeavesMesh.instanceColor.needsUpdate = true;
  autumnLeavesMesh.visible = false;
  islandGroup.add(autumnLeavesMesh);
  seasonalFoliageMaterials.autumnLeavesMesh = autumnLeavesMesh;

  // 7c. Winter Sculpted 3D Snow Drifts (توده‌های برف زمستانی)
  const snowCount = 130;
  const snowDriftGeo = new THREE.DodecahedronGeometry(1.0, 1);
  const snowDriftMat = new THREE.MeshStandardMaterial({
    color: 0xf4f9ff,
    roughness: 0.72,
    transparent: true,
    opacity: 0.0,
    flatShading: true,
  });
  const winterSnowDriftsMesh = new THREE.InstancedMesh(snowDriftGeo, snowDriftMat, snowCount);
  for (let i = 0; i < snowCount; i++) {
    const ang = (i * 2.39996 + 1.1) % (Math.PI * 2);
    const rad = 7.0 + ((i * 53) % 29);
    dummy.position.set(Math.cos(ang) * rad, 0.25, Math.sin(ang) * rad);
    dummy.rotation.y = i * 0.7;
    const rx = 1.2 + (i % 4) * 0.55;
    const rz = 0.9 + (i % 3) * 0.45;
    dummy.scale.set(rx, 0.24 + (i % 3) * 0.08, rz);
    dummy.updateMatrix();
    winterSnowDriftsMesh.setMatrixAt(i, dummy.matrix);
  }
  winterSnowDriftsMesh.instanceMatrix.needsUpdate = true;
  winterSnowDriftsMesh.visible = false;
  islandGroup.add(winterSnowDriftsMesh);
  seasonalFoliageMaterials.winterSnowDriftsMesh = winterSnowDriftsMesh;

  addWaterRipple(islandGroup, 37.35, 0.44, 0.8, 0.9, 1.2);

  return {
    islandGroup,
    floatingShards,
    clouds,
    waterfall,
    waterfallFoam,
    fountainCrown,
    riverFloats,
    riverWaterTex,
    waterRipples,
  };
}
