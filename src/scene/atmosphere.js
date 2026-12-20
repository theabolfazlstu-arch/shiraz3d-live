import * as THREE from 'three';
import gsap from 'gsap';
import { seasonalFoliageMaterials } from './island.js';

/**
 * Sky Dome Shader + Continuous Time-of-Day Sun Slider + 3-Season Shiraz Atmosphere + Particles
 */
export function createAtmosphereSystem(scene, textures, nightGlowTargets, nightSpotlights) {
  // 1. Custom Gradient Sky Dome
  const skyUniforms = {
    uTopColor: { value: new THREE.Color(0x3e6288) },
    uMidColor: { value: new THREE.Color(0x7fa3be) },
    uHorizonColor: { value: new THREE.Color(0xd9e2dc) },
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y * 1.15 + 0.12, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.42, h));
        col = mix(col, uTopColor, smoothstep(0.35, 0.95, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(240, 48, 32), skyMat);
  scene.add(skyDome);

  const fog = new THREE.FogExp2(0xcad6d5, 0.0036);
  scene.fog = fog;

  // 2. Main Physically-Based Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0xeaf2f8, 0x4b5d56, 0.64);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1db, 2.35);
  sunLight.position.set(34, 30, 24);
  sunLight.castShadow = true;
  const isMobileShadow = window.innerWidth <= 720;
  const shadowRes = isMobileShadow ? 1024 : 4096;
  sunLight.shadow.mapSize.set(shadowRes, shadowRes);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 130;
  const d = 40;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.00025;
  sunLight.shadow.normalBias = 0.02;
  sunLight.shadow.radius = isMobileShadow ? 2.0 : 2.4;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xa3ccd6, 0.45);
  rimLight.position.set(-22, 14, -18);
  scene.add(rimLight);

  // Single warm central night-courtyard accent light
  const nightCityGlow = new THREE.PointLight(0xffcb77, 0, 58, 1.2);
  nightCityGlow.position.set(0, 12, 0);
  scene.add(nightCityGlow);

  // 3. Celestial Discs & Halos
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff5dc, transparent: true, opacity: 0.78 })
  );
  sunDisc.position.set(44, 24, -32);
  scene.add(sunDisc);

  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color: 0xffe8c2,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunHalo.scale.set(16, 16, 1);
  sunHalo.position.copy(sunDisc.position);
  scene.add(sunHalo);

  const moonGroup = new THREE.Group();
  moonGroup.position.set(-38, 32, -36);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xf9e6b3, transparent: true, opacity: 0 })
  );
  moonGroup.add(moonMesh);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color: 0x99c2ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.scale.set(16, 16, 1);
  moonGroup.add(moonHalo);
  scene.add(moonGroup);

  // 4. Starfield
  const starCount = 480;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.15 + Math.random() * 0.85);
    const radius = 155 + Math.random() * 35;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi);
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    map: textures.glowSprite,
    color: 0xfff5dc,
    size: 1.35,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 5. Seasonal Particles (Orange Blossom Petals / Autumn Leaves / Winter Snowflakes)
  const petalCount = 340;
  const petalPositions = new Float32Array(petalCount * 3);
  const petalSeeds = [];
  for (let i = 0; i < petalCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * 36;
    petalPositions[i * 3] = Math.cos(angle) * dist;
    petalPositions[i * 3 + 1] = 0.6 + Math.random() * 12.5;
    petalPositions[i * 3 + 2] = Math.sin(angle) * dist;
    petalSeeds.push({
      speedY: 0.22 + Math.random() * 0.26,
      swayAmp: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.18,
    });
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
  const petalMat = new THREE.PointsMaterial({
    map: textures.blossomPetal,
    color: 0xfff3f6,
    size: 0.44,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const petals = new THREE.Points(petalGeo, petalMat);
  scene.add(petals);

  // Fireflies
  const fireflyCount = 130;
  const fireflyPositions = new Float32Array(fireflyCount * 3);
  for (let i = 0; i < fireflyCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 2 + Math.random() * 33;
    fireflyPositions[i * 3] = Math.cos(angle) * dist;
    fireflyPositions[i * 3 + 1] = 0.8 + Math.random() * 4.5;
    fireflyPositions[i * 3 + 2] = Math.sin(angle) * dist;
  }
  const fireflyGeo = new THREE.BufferGeometry();
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPositions, 3));
  const fireflyMat = new THREE.PointsMaterial({
    map: textures.glowSprite,
    color: 0xffd578,
    size: 0.54,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
  scene.add(fireflies);

  // Time-of-Day Keyframes (Full 24h Cycle: Night -> Dawn -> Morning -> Noon -> Dusk -> Night)
  const PALETTES = {
    dawn: {
      top: new THREE.Color(0x28416e),
      mid: new THREE.Color(0x887f9f),
      horizon: new THREE.Color(0xf0c2a8),
      fog: new THREE.Color(0xd7c1ba),
      sun: new THREE.Color(0xffcfa6),
      hemiSky: new THREE.Color(0xf5dcd2),
      hemiGround: new THREE.Color(0x4a4959),
      sunIntensity: 1.85,
      hemiIntensity: 0.56,
    },
    morning: {
      top: new THREE.Color(0x3e6288),
      mid: new THREE.Color(0x7fa3be),
      horizon: new THREE.Color(0xd9e2dc),
      fog: new THREE.Color(0xcad6d5),
      sun: new THREE.Color(0xfff1db),
      hemiSky: new THREE.Color(0xeaf2f8),
      hemiGround: new THREE.Color(0x4b5d56),
      sunIntensity: 2.35,
      hemiIntensity: 0.64,
    },
    noon: {
      top: new THREE.Color(0x2b5d94),
      mid: new THREE.Color(0x6ea4cf),
      horizon: new THREE.Color(0xd5e4e8),
      fog: new THREE.Color(0xc7dae0),
      sun: new THREE.Color(0xfffcf2),
      hemiSky: new THREE.Color(0xf4f9fc),
      hemiGround: new THREE.Color(0x52695e),
      sunIntensity: 2.85,
      hemiIntensity: 0.72,
    },
    dusk: {
      top: new THREE.Color(0x27406b),
      mid: new THREE.Color(0x8c7a91),
      horizon: new THREE.Color(0xd9b39c),
      fog: new THREE.Color(0xb8a39c),
      sun: new THREE.Color(0xffc792),
      hemiSky: new THREE.Color(0xe6cfc2),
      hemiGround: new THREE.Color(0x424457),
      sunIntensity: 2.05,
      hemiIntensity: 0.54,
    },
    night: {
      top: new THREE.Color(0x050b1a),
      mid: new THREE.Color(0x0d2147),
      horizon: new THREE.Color(0x1f3a68),
      fog: new THREE.Color(0x112242),
      sun: new THREE.Color(0x88b0f0),
      hemiSky: new THREE.Color(0x4b6ca6),
      hemiGround: new THREE.Color(0x13192b),
      sunIntensity: 0.9,
      hemiIntensity: 0.52,
    },
  };

  const SEASONS = {
    spring: {
      label: 'بهار نارنج',
      petalColor: new THREE.Color(0xfff0f6),
      petalSize: 0.52,
      petalOpacity: 0.92,
      petalSpeedMul: 1.0,
      meadowColor: new THREE.Color(0x52c46a),
      meadowEmissive: new THREE.Color(0x06210c),
      plazaColor: new THREE.Color(0xf2ead9),
      deciduousPalette: [new THREE.Color(0x2fb864), new THREE.Color(0x44cc77)],
      cypressColor: new THREE.Color(0x18805e),
      roseLeafColor: new THREE.Color(0x2d9458),
      reedColor: new THREE.Color(0x36ab65),
      mountainColor: new THREE.Color(0x7c9674),
      waterColor: new THREE.Color(0x24c9ba),
      waterRoughness: 0.13,
      orangeScale: 0.25,
      blossomScale: 1.9,
      roseScale: 1.45,
      snowOpacity: 0.0,
      cypressSnowOpacity: 0.0,
      springGround: 0.96,
      summerGround: 0.0,
      autumnGround: 0.0,
      winterGround: 0.0,
      fogDensity: 0.0038,
      sunTint: new THREE.Color(0xffffff),
      sunIntensityMul: 0.98,
    },
    summer: {
      label: 'تابستانِ زرین',
      petalColor: new THREE.Color(0xffe484),
      petalSize: 0.24,
      petalOpacity: 0.34,
      petalSpeedMul: 0.5,
      meadowColor: new THREE.Color(0x168042),
      meadowEmissive: new THREE.Color(0x031a0b),
      plazaColor: new THREE.Color(0xffe6b8),
      deciduousPalette: [new THREE.Color(0x0e5e2e), new THREE.Color(0x16733b)],
      cypressColor: new THREE.Color(0x0a4836),
      roseLeafColor: new THREE.Color(0x145732),
      reedColor: new THREE.Color(0x1a784b),
      mountainColor: new THREE.Color(0xba8d5c),
      waterColor: new THREE.Color(0x10f2df),
      waterRoughness: 0.05,
      orangeScale: 2.35,
      blossomScale: 0.0,
      roseScale: 1.95,
      snowOpacity: 0.0,
      cypressSnowOpacity: 0.0,
      springGround: 0.0,
      summerGround: 0.95,
      autumnGround: 0.0,
      winterGround: 0.0,
      fogDensity: 0.0018,
      sunTint: new THREE.Color(0xfff1d6),
      sunIntensityMul: 1.24,
    },
    autumn: {
      label: 'پاییز زرین',
      petalColor: new THREE.Color(0xf28735),
      petalSize: 0.64,
      petalOpacity: 0.94,
      petalSpeedMul: 1.28,
      meadowColor: new THREE.Color(0xd98234),
      meadowEmissive: new THREE.Color(0x241102),
      plazaColor: new THREE.Color(0xebc694),
      deciduousPalette: [
        new THREE.Color(0xf29324),
        new THREE.Color(0xc93624),
        new THREE.Color(0xe3b42a),
      ],
      cypressColor: new THREE.Color(0x526334),
      roseLeafColor: new THREE.Color(0x99582a),
      reedColor: new THREE.Color(0xb88235),
      mountainColor: new THREE.Color(0x9c6241),
      waterColor: new THREE.Color(0x258c86),
      waterRoughness: 0.18,
      orangeScale: 1.12,
      blossomScale: 0.04,
      roseScale: 0.55,
      snowOpacity: 0.22,
      cypressSnowOpacity: 0.0,
      springGround: 0.0,
      summerGround: 0.0,
      autumnGround: 0.96,
      winterGround: 0.0,
      fogDensity: 0.0042,
      sunTint: new THREE.Color(0xffd29c),
      sunIntensityMul: 0.92,
    },
    winter: {
      label: 'زمستان برفی',
      petalColor: new THREE.Color(0xf7fbff),
      petalSize: 0.58,
      petalOpacity: 0.96,
      petalSpeedMul: 1.42,
      meadowColor: new THREE.Color(0xf5faff),
      meadowEmissive: new THREE.Color(0x2a3c4d),
      plazaColor: new THREE.Color(0xdbeaf7),
      deciduousPalette: [new THREE.Color(0x95adb8), new THREE.Color(0xb0c2cc)],
      cypressColor: new THREE.Color(0x3f6470),
      roseLeafColor: new THREE.Color(0x7c97a3),
      reedColor: new THREE.Color(0x889da6),
      mountainColor: new THREE.Color(0x768599),
      waterColor: new THREE.Color(0xb8eef7),
      waterRoughness: 0.34,
      orangeScale: 0.35,
      blossomScale: 0.04,
      roseScale: 0.28,
      snowOpacity: 1.0,
      cypressSnowOpacity: 0.94,
      springGround: 0.0,
      summerGround: 0.0,
      autumnGround: 0.0,
      winterGround: 0.98,
      fogDensity: 0.0052,
      sunTint: new THREE.Color(0xdbeeff),
      sunIntensityMul: 0.85,
    },
  };

  let currentHour = 8.5;
  let currentNightFactor = 0.0;
  let currentSeason = 'spring';
  let currentSpeedMul = 1.0;
  let currentFogMultiplier = 1.0;
  let currentSeasonSunTint = new THREE.Color(0xffffff);
  let currentSeasonSunMul = 1.0;
  let atmosphereTween = null;
  let isFestiveGlowCheck = () => false;

  function getWeatherProfileForTime(hour, season = currentSeason) {
    const h = ((Number(hour) % 24) + 24) % 24;
    if (h >= 4.5 && h < 7.5) {
      return { code: 'mist', label: 'مه سحرگاهی', icon: '🌫️', autoRain: false, fogMultiplier: 1.55 };
    }
    if (h >= 7.5 && h < 11.5) {
      if (season === 'winter') {
        return { code: 'snow', label: 'هوای سرد برفی', icon: '❄️', autoRain: false, fogMultiplier: 1.15 };
      }
      return { code: 'breeze', label: 'نسیم دل‌انگیز', icon: '🍃', autoRain: false, fogMultiplier: 1.0 };
    }
    if (h >= 11.5 && h < 16.0) {
      if (season === 'winter') {
        return { code: 'snow', label: 'آفتاب زمستانی', icon: '❄️', autoRain: false, fogMultiplier: 1.0 };
      }
      return { code: 'sunny', label: 'آفتابی و صاف', icon: '☀️', autoRain: false, fogMultiplier: 0.88 };
    }
    if (h >= 16.0 && h < 19.0) {
      if (season === 'spring' || season === 'autumn') {
        return {
          code: 'rain',
          label: season === 'spring' ? 'باران بهاری' : 'باران پاییزی',
          icon: '🌧️',
          autoRain: true,
          fogMultiplier: 1.38,
        };
      }
      if (season === 'winter') {
        return { code: 'snow', label: 'سرمای عصر زمستان', icon: '❄️', autoRain: false, fogMultiplier: 1.45 };
      }
      return { code: 'sunset', label: 'نسیم طلایی عصر', icon: '🌤️', autoRain: false, fogMultiplier: 1.05 };
    }
    if (h >= 1.0 && h < 4.5) {
      return { code: 'night-mist', label: 'شبنم و مه شبانه', icon: '🌙', autoRain: false, fogMultiplier: 1.42 };
    }
    return {
      code: 'starry',
      label: season === 'winter' ? 'شب برفی پرستاره' : 'شب پرستاره',
      icon: '✨',
      autoRain: false,
      fogMultiplier: 1.05,
    };
  }

  function applyBlendedPalette(pA, pB, t, nightFactor) {
    skyUniforms.uTopColor.value.copy(pA.top).lerp(pB.top, t);
    skyUniforms.uMidColor.value.copy(pA.mid).lerp(pB.mid, t);
    skyUniforms.uHorizonColor.value.copy(pA.horizon).lerp(pB.horizon, t);
    fog.color.copy(pA.fog).lerp(pB.fog, t);
    sunLight.color.copy(pA.sun).lerp(pB.sun, t).multiply(currentSeasonSunTint);
    sunLight.intensity =
      THREE.MathUtils.lerp(pA.sunIntensity, pB.sunIntensity, t) *
      THREE.MathUtils.lerp(currentSeasonSunMul, 1.0, nightFactor);
    hemiLight.color.copy(pA.hemiSky).lerp(pB.hemiSky, t);
    hemiLight.groundColor.copy(pA.hemiGround).lerp(pB.hemiGround, t);
    hemiLight.intensity = THREE.MathUtils.lerp(pA.hemiIntensity, pB.hemiIntensity, t);
    rimLight.color.copy(skyUniforms.uHorizonColor.value);
    rimLight.intensity = THREE.MathUtils.lerp(0.45, 0.24, nightFactor);
    if (scene.environment) {
      scene.environmentIntensity = THREE.MathUtils.lerp(0.74, 0.28, nightFactor);
    }

    currentNightFactor = nightFactor;
    nightCityGlow.intensity = nightFactor * 2.8;
    sunDisc.material.opacity = Math.max(0, (1 - nightFactor * 1.4) * 0.78);
    sunHalo.material.opacity = Math.max(0, (1 - nightFactor * 1.4) * 0.24);
    moonMesh.material.opacity = Math.max(0, (nightFactor - 0.25) / 0.75) * 0.95;
    moonHalo.material.opacity = Math.max(0, (nightFactor - 0.25) / 0.75) * 0.45;
    starMat.opacity = Math.max(0, (nightFactor - 0.2) / 0.8) * 0.92;
    fireflyMat.opacity = Math.max(0, (nightFactor - 0.3) / 0.7) * 0.88;

    const festiveGlow = isFestiveGlowCheck();
    nightGlowTargets.forEach((item) => {
      const baseIntensity = THREE.MathUtils.lerp(
        item.dayIntensity,
        item.nightIntensity,
        nightFactor
      );
      const effectiveBase = festiveGlow
        ? Math.max(item.nightIntensity, 2.0)
        : baseIntensity;
      item.currentBaseIntensity = effectiveBase;
      item.material.emissiveIntensity = effectiveBase;
    });

    nightSpotlights.forEach((item) => {
      if (item.sprite) {
        item.sprite.material.opacity = THREE.MathUtils.lerp(
          item.dayOpacity,
          item.nightOpacity,
          nightFactor
        );
      }
    });
  }

  /**
   * Sets continuous hour of day (0.0 to 24.0), updating sky, sun/moon arc, fog & weather profile
   */
  function setTimeOfDay(hour) {
    const raw = Number(hour);
    currentHour = ((Number.isFinite(raw) ? raw : 8.5) % 24 + 24) % 24;

    let pA = PALETTES.night;
    let pB = PALETTES.night;
    let t = 1;
    let nightFactor = 1;

    if (currentHour < 4.75) {
      pA = PALETTES.night;
      pB = PALETTES.night;
      t = 1;
      nightFactor = 1;
    } else if (currentHour < 6.25) {
      pA = PALETTES.night;
      pB = PALETTES.dawn;
      t = (currentHour - 4.75) / 1.5;
      nightFactor = 1 - t * 0.65;
    } else if (currentHour < 8.0) {
      pA = PALETTES.dawn;
      pB = PALETTES.morning;
      t = (currentHour - 6.25) / 1.75;
      nightFactor = (1 - t) * 0.35;
    } else if (currentHour <= 13.0) {
      pA = PALETTES.morning;
      pB = PALETTES.noon;
      t = (currentHour - 8.0) / 5.0;
      nightFactor = 0;
    } else if (currentHour <= 17.5) {
      pA = PALETTES.noon;
      pB = PALETTES.dusk;
      t = (currentHour - 13.0) / 4.5;
      nightFactor = t * 0.25;
    } else if (currentHour <= 20.0) {
      pA = PALETTES.dusk;
      pB = PALETTES.night;
      t = (currentHour - 17.5) / 2.5;
      nightFactor = 0.25 + t * 0.75;
    } else {
      pA = PALETTES.night;
      pB = PALETTES.night;
      t = 1;
      nightFactor = 1;
    }

    applyBlendedPalette(pA, pB, t, nightFactor);

    const weather = getWeatherProfileForTime(currentHour, currentSeason);
    currentFogMultiplier = weather.fogMultiplier;
    fog.density = (SEASONS[currentSeason]?.fogDensity || 0.0036) * currentFogMultiplier;

    // Move visible sun disc AND physical shadow-casting directional sunLight along sky arc
    const sunArc = ((currentHour - 6) / 13) * Math.PI;
    const sunY =
      currentHour >= 5.5 && currentHour <= 19.5
        ? Math.max(-8, Math.sin(sunArc) * 34 + 4)
        : -18;
    sunDisc.position.set(Math.cos(sunArc) * 52, sunY, -34);
    sunHalo.position.copy(sunDisc.position);

    if (nightFactor < 0.75 && currentHour >= 5.5 && currentHour <= 19.2) {
      const lx = Math.cos(sunArc) * 44;
      const ly = Math.max(11, Math.sin(sunArc) * 42 + 6);
      const lz = 22 - Math.sin(sunArc) * 8;
      sunLight.position.set(lx, ly, lz);
    } else {
      // Crisp silver moonlight direction at night
      sunLight.position.set(-32, 36, -26);
    }

    return {
      hour: currentHour,
      nightFactor,
      weather,
    };
  }

  /**
   * Smoothly transitions between Spring, Summer, Autumn, and Winter with rich 3D details
   */
  function setSeason(seasonKey) {
    const target = SEASONS[seasonKey];
    if (!target) return SEASONS[currentSeason];
    currentSeason = seasonKey;
    currentSpeedMul = target.petalSpeedMul;

    const dur = 1.2;
    gsap.to(currentSeasonSunTint, {
      r: target.sunTint.r,
      g: target.sunTint.g,
      b: target.sunTint.b,
      duration: dur,
      onUpdate: () => setTimeOfDay(currentHour),
    });
    const sunProxy = { mul: currentSeasonSunMul };
    gsap.to(sunProxy, {
      mul: target.sunIntensityMul,
      duration: dur,
      onUpdate: () => {
        currentSeasonSunMul = sunProxy.mul;
      },
    });
    gsap.to(petalMat.color, {
      r: target.petalColor.r,
      g: target.petalColor.g,
      b: target.petalColor.b,
      duration: dur,
    });
    gsap.to(petalMat, {
      size: target.petalSize,
      opacity: target.petalOpacity,
      duration: dur,
    });
    gsap.to(fog, { density: target.fogDensity * currentFogMultiplier, duration: dur });

    if (seasonalFoliageMaterials.meadow) {
      gsap.to(seasonalFoliageMaterials.meadow.color, {
        r: target.meadowColor.r,
        g: target.meadowColor.g,
        b: target.meadowColor.b,
        duration: dur,
      });
      gsap.to(seasonalFoliageMaterials.meadow.emissive, {
        r: target.meadowEmissive.r,
        g: target.meadowEmissive.g,
        b: target.meadowEmissive.b,
        duration: dur,
      });
    }
    if (seasonalFoliageMaterials.mountain) {
      gsap.to(seasonalFoliageMaterials.mountain.color, {
        r: target.mountainColor.r,
        g: target.mountainColor.g,
        b: target.mountainColor.b,
        duration: dur,
      });
    }
    seasonalFoliageMaterials.roseLeaves.forEach((mat) => {
      gsap.to(mat.color, {
        r: target.roseLeafColor.r,
        g: target.roseLeafColor.g,
        b: target.roseLeafColor.b,
        duration: dur,
      });
    });
    seasonalFoliageMaterials.reeds.forEach((mat) => {
      gsap.to(mat.color, {
        r: target.reedColor.r,
        g: target.reedColor.g,
        b: target.reedColor.b,
        duration: dur,
      });
    });
    seasonalFoliageMaterials.cypressSnowCaps.forEach((mat) => {
      gsap.to(mat, { opacity: target.cypressSnowOpacity, duration: dur });
    });
    if (seasonalFoliageMaterials.plaza) {
      gsap.to(seasonalFoliageMaterials.plaza.color, {
        r: target.plazaColor.r,
        g: target.plazaColor.g,
        b: target.plazaColor.b,
        duration: dur,
      });
    }

    seasonalFoliageMaterials.deciduous.forEach((mat, idx) => {
      const col = target.deciduousPalette[idx % target.deciduousPalette.length];
      gsap.to(mat.color, { r: col.r, g: col.g, b: col.b, duration: dur });
    });

    seasonalFoliageMaterials.cypress.forEach((mat) => {
      gsap.to(mat.color, {
        r: target.cypressColor.r,
        g: target.cypressColor.g,
        b: target.cypressColor.b,
        duration: dur,
      });
    });

    seasonalFoliageMaterials.water.forEach((mat) => {
      gsap.to(mat.color, {
        r: target.waterColor.r,
        g: target.waterColor.g,
        b: target.waterColor.b,
        duration: dur,
      });
      gsap.to(mat, { roughness: target.waterRoughness, duration: dur });
    });

    seasonalFoliageMaterials.oranges.forEach((mesh) => {
      gsap.to(mesh.scale, {
        x: target.orangeScale,
        y: target.orangeScale,
        z: target.orangeScale,
        duration: dur,
      });
    });

    seasonalFoliageMaterials.blossoms.forEach((mesh) => {
      gsap.to(mesh.scale, {
        x: target.blossomScale,
        y: target.blossomScale,
        z: target.blossomScale,
        duration: dur,
      });
    });

    seasonalFoliageMaterials.roses.forEach((mesh) => {
      gsap.to(mesh.scale, {
        x: target.roseScale,
        y: target.roseScale,
        z: target.roseScale,
        duration: dur,
      });
    });

    seasonalFoliageMaterials.snowCaps.forEach((mat) => {
      gsap.to(mat, { opacity: target.snowOpacity, duration: dur });
    });

    const toggleLayer = (instMesh, targetOpacity) => {
      if (!instMesh) return;
      if (targetOpacity > 0) instMesh.visible = true;
      gsap.to(instMesh.material, {
        opacity: targetOpacity,
        duration: dur,
        onComplete: () => {
          if (targetOpacity === 0) instMesh.visible = false;
        },
      });
    };

    toggleLayer(seasonalFoliageMaterials.springPetalsMesh, target.springGround);
    toggleLayer(seasonalFoliageMaterials.summerFlowersMesh, target.summerGround);
    toggleLayer(seasonalFoliageMaterials.autumnLeavesMesh, target.autumnGround);
    toggleLayer(seasonalFoliageMaterials.winterSnowDriftsMesh, target.winterGround);

    return target;
  }

  function cancelAtmosphereTransition() {
    if (atmosphereTween) {
      atmosphereTween.kill();
      atmosphereTween = null;
    }
  }

  /**
   * Smoothly animates between Morning Day (8.5) and Starry Night (21.5)
   */
  function setAtmosphere(nightMode, immediate = false, onStep = null, onComplete = null) {
    cancelAtmosphereTransition();
    const targetHour = nightMode ? 21.5 : 8.5;
    if (immediate) {
      const res = setTimeOfDay(targetHour);
      onStep?.(res);
      onComplete?.(res);
      return;
    }
    const proxy = { h: currentHour };
    atmosphereTween = gsap.to(proxy, {
      h: targetHour,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => {
        const res = setTimeOfDay(proxy.h);
        onStep?.(res);
      },
      onComplete: () => {
        atmosphereTween = null;
        const res = setTimeOfDay(targetHour);
        onStep?.(res);
        onComplete?.(res);
      },
    });
  }

  function update(elapsed, delta) {
    const posAttr = petalGeo.attributes.position;
    for (let i = 0; i < petalCount; i++) {
      const seed = petalSeeds[i];
      let x = posAttr.getX(i) + (Math.sin(elapsed * 0.8 + seed.phase) * seed.swayAmp + seed.driftX) * delta;
      let y = posAttr.getY(i) - seed.speedY * currentSpeedMul * delta;
      let z = posAttr.getZ(i) + Math.cos(elapsed * 0.65 + seed.phase) * seed.swayAmp * 0.7 * delta;

      if (y < 0.3) {
        y = 12.5 + Math.random() * 2.5;
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 36;
        x = Math.cos(angle) * dist;
        z = Math.sin(angle) * dist;
      }
      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;

    if (currentNightFactor > 0.12 || isFestiveGlowCheck()) {
      for (let i = 0; i < nightGlowTargets.length; i++) {
        const item = nightGlowTargets[i];
        if (item.flickerSeed === undefined || item.currentBaseIntensity === undefined) continue;
        const flicker =
          1 +
          Math.sin(elapsed * 4.4 + item.flickerSeed) * 0.08 +
          Math.sin(elapsed * 7.3 + item.flickerSeed * 1.9) * 0.04;
        item.material.emissiveIntensity = item.currentBaseIntensity * flicker;
      }
    }

    if (currentNightFactor > 0.15) {
      stars.rotation.y = elapsed * 0.006;
      const ffAttr = fireflyGeo.attributes.position;
      for (let i = 0; i < fireflyCount; i++) {
        const py = ffAttr.getY(i) + Math.sin(elapsed * 2.1 + i) * 0.004;
        ffAttr.setY(i, py);
      }
      ffAttr.needsUpdate = true;
    }
  }

  // Initialize at calm Shiraz Spring Morning
  setTimeOfDay(8.5);

  return {
    setAtmosphere,
    cancelAtmosphereTransition,
    setTimeOfDay,
    setSeason,
    setFestiveGlowCheck: (fn) => {
      if (typeof fn === 'function') isFestiveGlowCheck = fn;
    },
    getWeatherProfileForTime,
    update,
    isNight: () => currentNightFactor >= 0.5,
    getHour: () => currentHour,
    getNightFactor: () => currentNightFactor,
    getSeason: () => currentSeason,
  };
}
