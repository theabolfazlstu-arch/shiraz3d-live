import * as THREE from 'three';

/**
 * Living Miniature Details for Shiraz:
 * 1. Gliding Swallows / Bulbuls above gardens
 * 2. Swimming Goldfish in Saadiyeh's Fish Pool & Central Shiraz Fountain
 * 3. Rising Glowing Sky Lanterns at Night
 * 4. Fluttering Garden Butterflies (Eram, Delgosha, Narenjestan, Hafezieh)
 * 5. Graceful White Swans gliding along the Central River
 * 6. Traditional Horse-Drawn Shiraz Carriage & Strolling Promenade Visitors
 */
export function buildLivingWorld(textures) {
  const group = new THREE.Group();
  group.name = 'ShirazLivingWorld';

  // 1. Stylized Gliding Birds (پرستو و بلبل شیراز)
  const birds = [];
  const birdMat = new THREE.MeshStandardMaterial({
    color: 0x243044,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  const birdCenters = [
    [-6.2, 6.8, 26.0],   // Hafezieh
    [-24.8, 7.2, 10.4],  // Eram Garden
    [0, 8.2, 0],         // Central Plaza
    [24.6, 6.8, -10.8],  // Saadiyeh
    [-9.6, 8.5, 9.6],    // Shah Cheragh
  ];

  for (let i = 0; i < 10; i++) {
    const bird = new THREE.Group();
    const wingGeo = new THREE.PlaneGeometry(0.28, 0.12);
    wingGeo.translate(0.14, 0, 0);

    const wingR = new THREE.Mesh(wingGeo, birdMat);
    const wingL = new THREE.Mesh(wingGeo, birdMat);
    wingL.scale.x = -1;

    bird.add(wingR, wingL);
    const center = birdCenters[i % birdCenters.length];
    bird.userData = {
      cx: center[0],
      cy: center[1] + (i % 3) * 0.6,
      cz: center[2],
      radius: 3.5 + (i % 3) * 1.6,
      speed: 0.42 + (i % 4) * 0.08,
      phase: i * 1.35,
      wingL,
      wingR,
    };
    group.add(bird);
    birds.push(bird);
  }

  // 2. Swimming Goldfish in Saadiyeh's Fish Pool & Central Shiraz Fountain
  const fishList = [];
  const fishMat = new THREE.MeshStandardMaterial({
    color: 0xff6b2b,
    emissive: 0x702200,
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });

  const pools = [
    { x: 22.84, y: 0.56, z: -10.03, r: 0.92, count: 5 }, // Saadiyeh Fish Pool
    { x: 0, y: 0.61, z: 0, r: 1.45, count: 4 },          // Central Shiraz Fountain
  ];

  pools.forEach((pool) => {
    for (let i = 0; i < pool.count; i++) {
      const fish = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), fishMat);
      fish.rotation.x = Math.PI / 2;
      fish.userData = {
        cx: pool.x,
        cy: pool.y,
        cz: pool.z,
        radius: pool.r * (0.55 + (i % 3) * 0.18),
        speed: (0.75 + (i % 3) * 0.22) * (i % 2 === 0 ? 1 : -1),
        phase: (i / pool.count) * Math.PI * 2,
      };
      group.add(fish);
      fishList.push(fish);
    }
  });

  // 3. Rising Night Sky Lanterns (فانوس‌های آسمان شب)
  const lanterns = [];
  const lanternMat = new THREE.MeshBasicMaterial({
    color: 0xffc966,
    transparent: true,
    opacity: 0,
  });
  const haloMat = new THREE.SpriteMaterial({
    map: textures.glowSprite,
    color: 0xffa84c,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  for (let i = 0; i < 12; i++) {
    const lanternGroup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.28, 8), lanternMat);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(1.4, 1.4, 1);
    lanternGroup.add(body, halo);

    const ang = (i / 12) * Math.PI * 2;
    const dist = 6 + (i % 4) * 6.5;
    lanternGroup.position.set(
      Math.cos(ang) * dist,
      2.5 + (i % 5) * 3.0,
      Math.sin(ang) * dist
    );
    lanternGroup.userData = {
      baseX: lanternGroup.position.x,
      baseZ: lanternGroup.position.z,
      speedY: 0.35 + (i % 3) * 0.14,
      phase: i * 1.1,
    };
    group.add(lanternGroup);
    lanterns.push(lanternGroup);
  }

  // 4. Fluttering Garden Butterflies (پروانه‌های باغ ارم، دلگشا، نارنجستان و حافظیه)
  const butterflies = [];
  const butterflyColors = [0xf5b841, 0xf26b96, 0x4ee6d6, 0xff9a52];
  const butterflyMats = butterflyColors.map(
    (col) =>
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.25,
        roughness: 0.45,
        side: THREE.DoubleSide,
      })
  );
  const butterflyAnchors = [
    [-24.8, 10.4], // Eram Garden
    [24.8, 10.4],  // Delgosha Garden
    [17.2, 20.5],  // Narenjestan
    [-6.2, 26.0],  // Hafezieh
  ];
  const bWingGeo = new THREE.CircleGeometry(0.11, 5);
  bWingGeo.scale(1.25, 0.85, 1);
  bWingGeo.translate(0.11, 0, 0);

  for (let i = 0; i < 16; i++) {
    const bGroup = new THREE.Group();
    const mat = butterflyMats[i % butterflyMats.length];
    const wingR = new THREE.Mesh(bWingGeo, mat);
    const wingL = new THREE.Mesh(bWingGeo, mat);
    wingL.scale.x = -1;
    bGroup.add(wingR, wingL);

    const anchor = butterflyAnchors[i % butterflyAnchors.length];
    bGroup.userData = {
      cx: anchor[0],
      cz: anchor[1],
      cy: 1.15 + (i % 4) * 0.38,
      radius: 1.6 + (i % 3) * 0.9,
      speed: 0.95 + (i % 4) * 0.22,
      phase: i * 1.7,
      wingL,
      wingR,
    };
    group.add(bGroup);
    butterflies.push(bGroup);
  }

  // 5. Graceful White Swans Gliding on the Central River (قوهای سفید روی رودخانه)
  const swans = [];
  const swanWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfdfcf9, roughness: 0.42 });
  const swanBeakMat = new THREE.MeshStandardMaterial({ color: 0xf08c2b, roughness: 0.5 });
  const swanSpots = [
    { x: -13.5, z: -0.4, dirX: 1.0, dirZ: 0.03, phase: 0 },
    { x: 12.5, z: 0.35, dirX: 1.0, dirZ: 0.03, phase: 2.2 },
    { x: 26.5, z: 0.65, dirX: 1.0, dirZ: 0.03, phase: 4.1 },
  ];
  swanSpots.forEach((sp) => {
    const swan = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), swanWhiteMat);
    body.scale.set(1.55, 0.8, 0.92);
    body.position.y = 0.08;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.24, 10), swanWhiteMat);
    neck.position.set(0.18, 0.21, 0);
    neck.rotation.z = -0.35;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), swanWhiteMat);
    head.position.set(0.24, 0.33, 0);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), swanBeakMat);
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.31, 0.32, 0);
    swan.add(body, neck, head, beak);
    swan.userData = { ...sp, baseY: 0.34 };
    group.add(swan);
    swans.push(swan);
  });

  // 6. Traditional Horse-Drawn Shiraz Carriage & Strolling Promenade Visitors
  const carriageGroup = new THREE.Group();
  const carriageWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c331c, roughness: 0.72 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x8a1c38, roughness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.65, roughness: 0.35 });
  const horseMat = new THREE.MeshStandardMaterial({ color: 0x7d4c2d, roughness: 0.78 });

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.78), carriageWoodMat);
  cabin.position.set(0, 0.42, -0.15);
  cabin.castShadow = true;
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.76, 14, 1, false, 0, Math.PI), canopyMat);
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.position.set(0, 0.64, -0.15);
  carriageGroup.add(cabin, canopy);

  const carriageWheels = [];
  [-0.31, 0.31].forEach((wx) => {
    [-0.38, 0.1].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 16), wheelMat);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(wx, 0.17, wz);
      carriageGroup.add(wheel);
      carriageWheels.push(wheel);
    });
  });

  // Stylized Horse ahead of carriage
  const horseBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.54), horseMat);
  horseBody.position.set(0, 0.34, 0.78);
  horseBody.castShadow = true;
  const horseNeck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.16), horseMat);
  horseNeck.position.set(0, 0.52, 1.0);
  horseNeck.rotation.x = 0.45;
  carriageGroup.add(horseBody, horseNeck);
  group.add(carriageGroup);

  // Strolling Shiraz Visitors along circular walkways
  const strollers = [];
  const cloakPalette = [0x2ec4b6, 0xf0c45d, 0xeb93a9, 0x457b9d, 0xd9732b, 0x9b5de5];
  for (let s = 0; s < 6; s++) {
    const walker = new THREE.Group();
    const cloak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.13, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: cloakPalette[s], roughness: 0.75 })
    );
    cloak.position.y = 0.22;
    cloak.castShadow = true;
    const wHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xf1d1b5, roughness: 0.7 })
    );
    wHead.position.y = 0.49;
    walker.add(cloak, wHead);
    walker.userData = {
      radius: s % 2 === 0 ? 5.4 : 8.6,
      speed: (s % 2 === 0 ? 0.18 : -0.1) + s * 0.015,
      phase: s * 1.05,
    };
    group.add(walker);
    strollers.push(walker);
  }

  function update(elapsed, delta, nightFactor, seasonKey = 'spring') {
    // Update flying birds
    birds.forEach((b) => {
      const u = b.userData;
      const t = elapsed * u.speed + u.phase;
      const nx = u.cx + Math.cos(t) * u.radius;
      const nz = u.cz + Math.sin(t * 2) * (u.radius * 0.55);
      const ny = u.cy + Math.sin(t * 1.5) * 0.45;

      const dx = -Math.sin(t) * u.speed * u.radius;
      const dz = Math.cos(t * 2) * 2 * u.speed * (u.radius * 0.55);
      b.position.set(nx, ny, nz);
      b.rotation.y = Math.atan2(dx, dz);

      const flap = Math.sin(elapsed * 9.5 + u.phase) * 0.52;
      u.wingR.rotation.z = flap;
      u.wingL.rotation.z = -flap;
    });

    // Update garden butterflies (warm daytime only)
    const showButterflies = seasonKey !== 'winter' && nightFactor < 0.65;
    butterflies.forEach((b) => {
      b.visible = showButterflies;
      if (!showButterflies) return;
      const u = b.userData;
      const t = elapsed * u.speed + u.phase;
      const nx = u.cx + Math.sin(t) * u.radius;
      const nz = u.cz + Math.sin(t * 1.7) * u.radius * 0.75;
      const ny = u.cy + Math.sin(t * 3.1) * 0.35;
      b.position.set(nx, ny, nz);
      b.rotation.y = t;
      const flap = Math.sin(elapsed * 16 + u.phase) * 0.65;
      u.wingR.rotation.z = flap;
      u.wingL.rotation.z = -flap;
    });

    // Update gliding white river swans
    swans.forEach((sw) => {
      const u = sw.userData;
      const drift = Math.sin(elapsed * 0.45 + u.phase) * 1.65;
      const dirSign = Math.cos(elapsed * 0.45 + u.phase) >= 0 ? 1 : -1;
      sw.position.set(
        u.x + u.dirX * drift,
        u.baseY + Math.sin(elapsed * 2.2 + u.phase) * 0.025,
        u.z + u.dirZ * drift
      );
      sw.rotation.y = Math.atan2(-u.dirZ * dirSign, u.dirX * dirSign);
    });

    // Update horse-drawn Shiraz carriage circling unobstructed promenade ring (r = 7.4), climbing smoothly over inner bridges
    const cAngle = elapsed * 0.11;
    const cRad = 7.4;
    const cx = Math.cos(cAngle) * cRad;
    const cz = Math.sin(cAngle) * cRad;
    const cBridgeLift = Math.exp(-Math.pow(cz / 1.48, 2)) * 0.48;
    carriageGroup.position.set(cx, 0.3 + cBridgeLift, cz);
    carriageGroup.rotation.y = -cAngle;
    carriageWheels.forEach((w) => {
      w.rotation.x += delta * 4.5;
    });

    // Update strolling visitors
    strollers.forEach((st) => {
      const u = st.userData;
      const ang = elapsed * u.speed + u.phase;
      const sx = Math.cos(ang) * u.radius;
      const sz = Math.sin(ang) * u.radius;
      const bridgeLift = u.radius > 6.5 ? Math.exp(-Math.pow(sz / 1.52, 2)) * 0.48 : 0;
      st.position.set(
        sx,
        0.3 + bridgeLift + Math.abs(Math.sin(elapsed * 5.5 + u.phase)) * 0.03,
        sz
      );
      st.rotation.y = u.speed >= 0 ? -ang : -ang + Math.PI;
    });

    // Update swimming goldfish
    fishList.forEach((f) => {
      const u = f.userData;
      const t = elapsed * u.speed + u.phase;
      f.position.set(
        u.cx + Math.cos(t) * u.radius,
        u.cy + Math.sin(elapsed * 2.5 + u.phase) * 0.02,
        u.cz + Math.sin(t) * u.radius
      );
      f.rotation.z = -t + (u.speed > 0 ? Math.PI : 0);
    });

    // Update night sky lanterns
    const showNight = nightFactor > 0.08;
    lanternMat.opacity = nightFactor * 0.9;
    haloMat.opacity = nightFactor * 0.58;
    lanterns.forEach((l) => {
      l.visible = showNight;
      if (!showNight) return;
      const u = l.userData;
      l.position.y += u.speedY * delta;
      l.position.x = u.baseX + Math.sin(elapsed * 0.5 + u.phase) * 0.8;
      if (l.position.y > 22) {
        l.position.y = 2.0;
      }
    });
  }

  return { group, update };
}
