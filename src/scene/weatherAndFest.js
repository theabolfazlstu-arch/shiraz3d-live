import * as THREE from 'three';
import gsap from 'gsap';
import { seasonalFoliageMaterials } from './island.js';

/**
 * Spring Rain Streaks + Wet Reflective Ground + Persian Celebration Fireworks
 * Built for locked 60fps using a single LineSegments draw call and pooled Points bursts.
 */
export function createWeatherAndFestSystem(scene, textures, nightGlowTargets) {
  const group = new THREE.Group();
  group.name = 'ShirazWeatherAndFest';

  // =========================================================================
  // 1. 3D Spring Rain Streaks (باران بهاری شیراز)
  // =========================================================================
  const rainCount = 650;
  const rainPositions = new Float32Array(rainCount * 6);
  const rainSpeeds = new Float32Array(rainCount);

  for (let i = 0; i < rainCount; i++) {
    const x = (Math.random() - 0.5) * 76;
    const y = 1 + Math.random() * 28;
    const z = (Math.random() - 0.5) * 76;
    const idx = i * 6;
    rainPositions[idx] = x;
    rainPositions[idx + 1] = y;
    rainPositions[idx + 2] = z;
    rainPositions[idx + 3] = x - 0.14;
    rainPositions[idx + 4] = y - 1.15;
    rainPositions[idx + 5] = z - 0.08;
    rainSpeeds[i] = 22 + Math.random() * 10;
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xcbe8f7,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.visible = false;
  group.add(rainLines);

  let isRaining = false;

  function setRain(enabled) {
    isRaining = Boolean(enabled);
    if (isRaining) {
      rainLines.visible = true;
    }
    gsap.to(rainMat, {
      opacity: isRaining ? 0.44 : 0.0,
      duration: 0.85,
      onComplete: () => {
        if (!isRaining) rainLines.visible = false;
      },
    });

    // Wet reflective sheen on central Shiraz Shamsa plaza & meadow
    if (seasonalFoliageMaterials.plaza) {
      gsap.to(seasonalFoliageMaterials.plaza, {
        roughness: isRaining ? 0.24 : 0.8,
        duration: 1.0,
      });
    }
    if (seasonalFoliageMaterials.meadow) {
      gsap.to(seasonalFoliageMaterials.meadow, {
        roughness: isRaining ? 0.35 : 0.9,
        duration: 1.0,
      });
    }

    return isRaining;
  }

  // =========================================================================
  // 2. Celebration Fireworks & Festival Illumination (جشن و چراغانی شیراز)
  // =========================================================================
  const bursts = [];
  const launchSites = [
    new THREE.Vector3(0, 15.5, -25.8),    // Above Persepolis
    new THREE.Vector3(-6.2, 13.5, 26.0),  // Above Hafezieh
    new THREE.Vector3(0, 16.5, 0),        // Above Central Plaza
    new THREE.Vector3(-9.6, 14.5, 9.6),   // Above Shah Cheragh
  ];
  const festColors = [0xf4c95d, 0x2ec4b6, 0xeb93a9, 0xffe49e];

  // Pool 4 reusable firework particle bursts (48 sparks each = 4 draw calls max)
  const sparksPerBurst = 48;
  for (let b = 0; b < 4; b++) {
    const pos = new Float32Array(sparksPerBurst * 3);
    const vel = [];
    for (let s = 0; s < sparksPerBurst; s++) {
      vel.push(new THREE.Vector3());
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.PointsMaterial({
      map: textures.glowSprite,
      color: festColors[b % festColors.length],
      size: 0.78,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    points.visible = false;
    group.add(points);

    bursts.push({
      points,
      geo,
      mat,
      vel,
      age: 99,
      life: 2.2,
      nextDelay: b * 0.65,
    });
  }

  function triggerBurst(burst, siteIdx) {
    const origin = launchSites[siteIdx % launchSites.length];
    const posAttr = burst.geo.attributes.position;
    const jitterX = (Math.random() - 0.5) * 4;
    const jitterY = (Math.random() - 0.5) * 3;
    const jitterZ = (Math.random() - 0.5) * 4;

    for (let s = 0; s < sparksPerBurst; s++) {
      posAttr.setXYZ(s, origin.x + jitterX, origin.y + jitterY, origin.z + jitterZ);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 3.2 + Math.random() * 3.8;
      burst.vel[s].set(
        speed * Math.sin(phi) * Math.cos(theta),
        speed * Math.cos(phi) + 1.4,
        speed * Math.sin(phi) * Math.sin(theta)
      );
    }
    posAttr.needsUpdate = true;
    burst.age = 0;
    burst.life = 1.9 + Math.random() * 0.5;
    burst.points.visible = true;
    burst.mat.opacity = 1.0;
  }

  let isCelebrating = false;
  let burstCounter = 0;
  let eventMode = 'none'; // 'none' | 'nowruz' | 'poetry'
  let getNightFactor = () => 0;

  function isFestiveActive() {
    return isCelebrating || eventMode === 'nowruz' || eventMode === 'poetry';
  }

  function syncFestiveWindowGlow(duration = 0.85) {
    const nightFactor = Math.max(0, Math.min(1, Number(getNightFactor()) || 0));
    const minFestive = isCelebrating ? 2.2 : 2.0;
    const festive = isFestiveActive();
    nightGlowTargets.forEach((item) => {
      gsap.killTweensOf(item.material);
      const baseIntensity = THREE.MathUtils.lerp(
        item.dayIntensity,
        item.nightIntensity,
        nightFactor
      );
      gsap.to(item.material, {
        emissiveIntensity: festive ? Math.max(item.nightIntensity, minFestive) : baseIntensity,
        duration,
      });
    });
  }

  function setCelebration(enabled) {
    isCelebrating = Boolean(enabled);
    if (isCelebrating) {
      bursts.forEach((b, i) => {
        b.nextDelay = i * 0.45;
        b.age = 99;
      });
    } else {
      bursts.forEach((b) => {
        b.points.visible = false;
      });
    }

    syncFestiveWindowGlow(0.9);
    return isCelebrating;
  }

  // =========================================================================
  // 3. Special Cultural Events: Nowruz Haft-Sin & Hafezieh Poetry Night
  // =========================================================================

  // 3a. Nowruz Haft-Sin Ceremonial Spread (سفره هفت‌سین میدان مرکزی شیراز)
  const nowruzGroup = new THREE.Group();
  nowruzGroup.position.set(0, 0.29, 4.95);
  nowruzGroup.visible = false;

  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.48, 0.04, 32),
    new THREE.MeshStandardMaterial({ map: textures.shamsaPlaza, color: 0xf4e3c0, roughness: 0.8 })
  );
  nowruzGroup.add(rug);

  const table = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.16, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x5c3720, roughness: 0.72 })
  );
  table.position.y = 0.12;
  table.castShadow = true;
  nowruzGroup.add(table);

  // Mirror (آینه نوروزی)
  const mirrorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.56, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xe6ecf5, metalness: 0.85, roughness: 0.18 })
  );
  mirrorFrame.position.set(0, 0.48, -0.32);
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xbff5ff, emissive: 0x2ec4b6, emissiveIntensity: 0.45, metalness: 0.9, roughness: 0.08 })
  );
  mirrorGlass.position.set(0, 0.48, -0.28);
  nowruzGroup.add(mirrorFrame, mirrorGlass);

  // Twin Glowing Candlesticks (شمعدان)
  const candleFlameMat = new THREE.MeshStandardMaterial({
    color: 0xffeb99,
    emissive: 0xff9d2e,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  [-0.45, 0.45].forEach((cx) => {
    const holder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.08, 0.28, 12),
      new THREE.MeshStandardMaterial({ color: 0xf0c45d, metalness: 0.8, roughness: 0.25 })
    );
    holder.position.set(cx, 0.34, -0.24);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), candleFlameMat);
    flame.position.set(cx, 0.52, -0.24);
    nowruzGroup.add(holder, flame);
  });

  // Sabzeh (سبزه), Goldfish Bowl (تنگ ماهی), Red Apples (سیب), Samanu, Hyacinth (سنبل)
  const sabzeh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.2, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0x3ec45d, roughness: 0.78 })
  );
  sabzeh.position.set(-0.42, 0.28, 0.14);
  const fishBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xb3f4ff, transparent: true, opacity: 0.85, roughness: 0.1 })
  );
  fishBowl.position.set(0, 0.32, 0.16);
  const redApple = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xd93044, roughness: 0.35 })
  );
  redApple.position.set(0.38, 0.26, 0.18);
  const samanu = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.09, 0.1, 12),
    new THREE.MeshStandardMaterial({ color: 0xd99b38, roughness: 0.45 })
  );
  samanu.position.set(-0.18, 0.24, 0.32);
  const hyacinth = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.26, 10),
    new THREE.MeshStandardMaterial({ color: 0x9b5de5, roughness: 0.65 })
  );
  hyacinth.position.set(0.22, 0.32, 0.32);
  nowruzGroup.add(sabzeh, fishBowl, redApple, samanu, hyacinth);
  group.add(nowruzGroup);

  // 3b. Hafezieh Poetry Night Candle Ring & Warm Poetic Aura (شب شعر حافظیه)
  const poetryGroup = new THREE.Group();
  poetryGroup.position.set(-6.2, 0.28, 26.0);
  poetryGroup.visible = false;

  const poetryFlames = [];
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    const rad = i % 2 === 0 ? 4.05 : 5.05;
    const candleWax = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.6 })
    );
    candleWax.position.set(Math.cos(ang) * rad, 0.12, Math.sin(ang) * rad);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), candleFlameMat);
    flame.position.set(Math.cos(ang) * rad, 0.25, Math.sin(ang) * rad);
    flame.userData = { phase: i * 0.7 };
    poetryGroup.add(candleWax, flame);
    poetryFlames.push(flame);
  }

  const poetryHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color: 0xffcf70,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  poetryHalo.scale.set(11.5, 11.5, 1);
  poetryHalo.position.set(0, 2.8, 0);
  poetryGroup.add(poetryHalo);
  group.add(poetryGroup);

  function setEventMode(mode) {
    eventMode = mode;
    nowruzGroup.visible = mode === 'nowruz';
    poetryGroup.visible = mode === 'poetry';

    syncFestiveWindowGlow(0.85);
    return eventMode;
  }

  function update(delta, elapsed = 0) {
    if (poetryGroup.visible) {
      poetryFlames.forEach((f) => {
        const s = 0.85 + Math.sin(elapsed * 8.5 + f.userData.phase) * 0.24;
        f.scale.setScalar(s);
      });
      poetryHalo.material.opacity = 0.58 + Math.sin(elapsed * 2.4) * 0.1;
    }
    if (isRaining && rainLines.visible) {
      const posAttr = rainGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < rainCount; i++) {
        const idx = i * 6;
        const dy = rainSpeeds[i] * delta;
        const dx = dy * 0.12;
        arr[idx] -= dx;
        arr[idx + 1] -= dy;
        arr[idx + 3] -= dx;
        arr[idx + 4] -= dy;

        if (arr[idx + 1] < 0.2) {
          const rx = (Math.random() - 0.5) * 76;
          const ry = 24 + Math.random() * 8;
          const rz = (Math.random() - 0.5) * 76;
          arr[idx] = rx;
          arr[idx + 1] = ry;
          arr[idx + 2] = rz;
          arr[idx + 3] = rx - 0.14;
          arr[idx + 4] = ry - 1.15;
          arr[idx + 5] = rz - 0.08;
        }
      }
      posAttr.needsUpdate = true;
    }

    if (isCelebrating) {
      bursts.forEach((b) => {
        if (b.age >= b.life) {
          b.nextDelay -= delta;
          if (b.nextDelay <= 0) {
            triggerBurst(b, burstCounter++);
            b.nextDelay = 1.6 + Math.random() * 1.4;
          } else {
            b.points.visible = false;
          }
          return;
        }

        b.age += delta;
        const progress = b.age / b.life;
        b.mat.opacity = Math.max(0, 1 - progress * progress);

        const posAttr = b.geo.attributes.position;
        for (let s = 0; s < sparksPerBurst; s++) {
          b.vel[s].y -= 3.6 * delta; // gentle gravity
          b.vel[s].multiplyScalar(0.985);
          posAttr.setXYZ(
            s,
            posAttr.getX(s) + b.vel[s].x * delta,
            posAttr.getY(s) + b.vel[s].y * delta,
            posAttr.getZ(s) + b.vel[s].z * delta
          );
        }
        posAttr.needsUpdate = true;
      });
    }
  }

  return {
    group,
    setRain,
    setCelebration,
    setEventMode,
    setNightFactorProvider: (fn) => {
      if (typeof fn === 'function') getNightFactor = fn;
    },
    isFestiveGlowActive: () => isFestiveActive(),
    update,
    isRaining: () => isRaining,
    isCelebrating: () => isCelebrating,
    getEventMode: () => eventMode,
  };
}
