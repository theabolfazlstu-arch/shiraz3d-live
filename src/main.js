import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LANDMARKS, OVERVIEW_VIEW } from './data/landmarks.js';
import {
  createPersianCarpetTexture,
  createZandBrickTexture,
  createBrickBumpTexture,
  createPersianTileTexture,
  createOrsiGlassTexture,
  createSandstoneTexture,
  createSandstoneBumpTexture,
  createBlossomPetalTexture,
  createGlowSpriteTexture,
  createMeadowTexture,
  createMeadowBumpTexture,
  createShamsaPlazaTexture,
  createRiverWaterTexture,
  createShapouriPedimentTexture,
  createQajarLunetteTexture,
  createCourtyardPavingTexture,
  createLapisCobaltTileTexture,
  createPersepolisStoneTexture,
  createStuccoPlasterTexture,
  createTerracottaRoofTexture,
  createQajarMosaicBrickTexture,
  applyMaxAnisotropy,
} from './scene/textures.js';
import { buildShirazIsland } from './scene/island.js';
import { buildAllLandmarks } from './scene/landmarksBuilder.js';
import { buildLivingWorld } from './scene/livingWorld.js';
import { createWeatherAndFestSystem } from './scene/weatherAndFest.js';
import { createAtmosphereSystem } from './scene/atmosphere.js';
import { createCameraController } from './scene/cameraController.js';
import { PersianAmbience } from './audio/persianAmbience.js';
import { createHudController } from './ui/hud.js';

function initShirazExperience() {
  const canvas = document.getElementById('shiraz-canvas');
  const stage = document.getElementById('scene-stage');
  const tourScrollContainer = document.getElementById('tour-scroll-container');
  const introVeil = document.getElementById('intro-veil');
  const introProgress = document.getElementById('intro-progress');

  const setProgress = (pct) => {
    if (introProgress) {
      introProgress.style.inlineSize = `${pct}%`;
    }
  };

  setProgress(30);

  // 1. Scene, Camera & Renderer
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.5,
    600
  );
  camera.position.set(...OVERVIEW_VIEW.cameraPos);

  let graphicsQuality = 'high'; // 'high' | 'balanced'
  let customReducedMotion = false;

  function computePixelRatio() {
    if (graphicsQuality === 'balanced') {
      return Math.min(window.devicePixelRatio, 1.35);
    }
    return Math.min(window.devicePixelRatio, window.innerWidth <= 768 ? 2 : 2.5);
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(computePixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  // PBR Environment reflections (safe fallback if WebGL context limits PMREM)
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.65;
  } catch (err) {
    console.warn('PMREM environment skipped:', err);
  }

  setProgress(52);

  // 2. Procedural 1K/2K Textures & Bump Relief Maps
  const textures = {
    carpet: createPersianCarpetTexture(),
    brick: createZandBrickTexture(),
    brickBump: createBrickBumpTexture(),
    pinkTile: createPersianTileTexture('#eb93a9'),
    turquoiseTile: createPersianTileTexture('#f0c45d'),
    orsiGlass: createOrsiGlassTexture(),
    sandstone: createSandstoneTexture(),
    sandstoneBump: createSandstoneBumpTexture(),
    blossomPetal: createBlossomPetalTexture(),
    glowSprite: createGlowSpriteTexture(),
    meadow: createMeadowTexture(),
    meadowBump: createMeadowBumpTexture(),
    shamsaPlaza: createShamsaPlazaTexture(),
    riverWater: createRiverWaterTexture(),
    shapouriPediment: createShapouriPedimentTexture(),
    qajarLunette: createQajarLunetteTexture(),
    courtyardPaving: createCourtyardPavingTexture(),
    cobaltTile: createLapisCobaltTileTexture(),
    ashlarStone: createPersepolisStoneTexture(),
    stuccoPlaster: createStuccoPlasterTexture(),
    roofTile: createTerracottaRoofTexture(),
    qajarBrick: createQajarMosaicBrickTexture(),
  };
  applyMaxAnisotropy(textures, renderer.capabilities.getMaxAnisotropy());

  setProgress(70);

  // 3. Build Shiraz Floating Island & Five Landmarks
  const nightGlowTargets = [];
  const nightSpotlights = [];

  const {
    islandGroup,
    floatingShards,
    clouds,
    waterfall,
    waterfallFoam,
    fountainCrown,
    riverFloats,
    riverWaterTex,
  } = buildShirazIsland(textures, nightGlowTargets);
  scene.add(islandGroup);

  const {
    container: landmarksGroup,
    landmarkMap,
    clickablePins,
    animatedRefs,
  } = buildAllLandmarks(textures, nightGlowTargets, nightSpotlights);
  scene.add(landmarksGroup);

  const livingWorld = buildLivingWorld(textures);
  scene.add(livingWorld.group);

  const weatherAndFest = createWeatherAndFestSystem(scene, textures, nightGlowTargets);
  scene.add(weatherAndFest.group);

  setProgress(86);

  // 4. Atmosphere (Spring Morning vs. Starry Night, Seasons & Sun Slider) & Audio
  const atmosphere = createAtmosphereSystem(
    scene,
    textures,
    nightGlowTargets,
    nightSpotlights
  );
  weatherAndFest.setNightFactorProvider(() => atmosphere.getNightFactor());
  atmosphere.setFestiveGlowCheck(() => weatherAndFest.isFestiveGlowActive());
  const audio = new PersianAmbience();

  const seasonOrder = [
    { key: 'spring', label: 'بهار نارنج', shortLabel: 'بهار' },
    { key: 'summer', label: 'تابستانِ زرین', shortLabel: 'تابستان' },
    { key: 'autumn', label: 'پاییز زرین', shortLabel: 'پاییز' },
    { key: 'winter', label: 'زمستان برفی', shortLabel: 'زمستان' },
  ];
  let seasonIdx = 0;

  const eventOrder = [
    { key: 'none', shortLabel: 'عادی', announcement: 'حالت مناسبتی به نمای عادی بازگشت' },
    {
      key: 'nowruz',
      shortLabel: 'نوروز',
      announcement: 'آیین عید نوروز با سفره هفت‌سین در میدان مرکزی شیراز برپا شد',
    },
    {
      key: 'poetry',
      shortLabel: 'شب شعر',
      announcement: 'آیین شب شعر حافظیه با شمع‌آرایی پیرامون آرامگاه حافظ روشن شد',
    },
  ];
  let eventIdx = 0;

  // 5. Camera Controller (OrbitControls + GSAP + ScrollTrigger Tour)
  let hud = null;

  const cameraController = createCameraController(
    camera,
    canvas,
    tourScrollContainer,
    (stop) => {
      if (!hud) return;
      if (stop.id === OVERVIEW_VIEW.id) {
        hud.setActiveStop(OVERVIEW_VIEW.id, { openCard: false });
      } else {
        hud.setActiveStop(stop.id, { openCard: true });
      }
    },
    scene,
    () => audio.playFootstep()
  );

  // 6. HUD Controller
  cameraController.controls.autoRotate = true;
  cameraController.controls.autoRotateSpeed = document.body.dataset.menuOpen === 'true' ? 0.68 : 0.42;

  function selectLandmark(landmarkId) {
    const landmark = LANDMARKS.find((l) => l.id === landmarkId);
    if (!landmark) return;

    cameraController.controls.autoRotate = false;
    if (cameraController.isTourMode()) {
      cameraController.scrollTourToStop(landmarkId);
    } else {
      cameraController.flyToView(landmark);
    }
    hud.syncInteractionModeUI({ walk: false, tour: cameraController.isTourMode() });
    hud.setActiveStop(landmarkId, { openCard: true });
  }

  function selectOverview() {
    cameraController.controls.autoRotate = true;
    if (cameraController.isTourMode()) {
      cameraController.scrollTourToStop(OVERVIEW_VIEW.id);
    } else {
      cameraController.flyToView(OVERVIEW_VIEW);
    }
    hud.syncInteractionModeUI({ walk: false, tour: cameraController.isTourMode() });
    hud.setActiveStop(OVERVIEW_VIEW.id, { openCard: false });
  }

  let isLiveTime = true;
  let manualRainOverride = null;

  function applyTimeAndWeather(hour, liveDate = null) {
    const res = atmosphere.setTimeOfDay(hour);
    const shouldRain = manualRainOverride !== null ? manualRainOverride : res.weather.autoRain;
    if (weatherAndFest.isRaining() !== shouldRain) {
      weatherAndFest.setRain(shouldRain);
    }
    return {
      ...res,
      effectiveRain: shouldRain,
      now: liveDate,
    };
  }

  function syncToLiveClock() {
    const now = new Date();
    const hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    const state = applyTimeAndWeather(hour, now);
    if (hud) {
      hud.syncLiveToggleUI(isLiveTime);
      hud.syncAtmosphereUI(
        state.nightFactor >= 0.5,
        state.hour,
        state.weather,
        state.effectiveRain,
        now
      );
    }
    return state;
  }

  hud = createHudController({
    landmarkMap,
    camera,
    renderer,
    onSelectLandmark: selectLandmark,
    onSelectOverview: selectOverview,
    onToggleAtmosphere: () => {
      isLiveTime = false;
      const nextNight = !atmosphere.isNight();
      const targetHour = nextNight ? 21.5 : 8.5;
      const targetWeather = atmosphere.getWeatherProfileForTime(targetHour, atmosphere.getSeason());
      const targetRain = manualRainOverride !== null ? manualRainOverride : targetWeather.autoRain;
      if (weatherAndFest.isRaining() !== targetRain) {
        weatherAndFest.setRain(targetRain);
      }

      atmosphere.setAtmosphere(
        nextNight,
        false,
        (stepState) => {
          if (hud && stepState) {
            hud.syncAtmosphereUI(
              stepState.nightFactor >= 0.5,
              stepState.hour,
              stepState.weather,
              manualRainOverride !== null ? manualRainOverride : stepState.weather.autoRain
            );
          }
        },
        (finalState) => {
          if (hud && finalState) {
            const finalRain = manualRainOverride !== null ? manualRainOverride : finalState.weather.autoRain;
            if (weatherAndFest.isRaining() !== finalRain) {
              weatherAndFest.setRain(finalRain);
            }
            hud.syncAtmosphereUI(finalState.nightFactor >= 0.5, finalState.hour, finalState.weather, finalRain);
          }
        }
      );

      return { night: nextNight, weather: targetWeather, effectiveRain: targetRain };
    },
    onTimeChange: (hour) => {
      isLiveTime = false;
      atmosphere.cancelAtmosphereTransition();
      return applyTimeAndWeather(hour);
    },
    onToggleLiveTime: () => {
      isLiveTime = !isLiveTime;
      if (isLiveTime) {
        atmosphere.cancelAtmosphereTransition();
        manualRainOverride = null;
        return { live: true, timeState: syncToLiveClock() };
      }
      return { live: false };
    },
    onCycleSeason: () => {
      seasonIdx = (seasonIdx + 1) % seasonOrder.length;
      const next = seasonOrder[seasonIdx];
      atmosphere.setSeason(next.key);
      const state = applyTimeAndWeather(atmosphere.getHour());
      return { ...next, weather: state.weather, effectiveRain: state.effectiveRain };
    },
    onToggleRain: async () => {
      const nextRain = !weatherAndFest.isRaining();
      manualRainOverride = nextRain;
      weatherAndFest.setRain(nextRain);
      await audio.setRain(nextRain);
      const weather = atmosphere.getWeatherProfileForTime(atmosphere.getHour(), atmosphere.getSeason());
      return { raining: nextRain, weather };
    },
    onToggleCelebration: () => {
      const nextFest = !weatherAndFest.isCelebrating();
      weatherAndFest.setCelebration(nextFest);
      return nextFest;
    },
    onCycleEventMode: () => {
      eventIdx = (eventIdx + 1) % eventOrder.length;
      const next = eventOrder[eventIdx];
      weatherAndFest.setEventMode(next.key);
      return next;
    },
    onToggleWalkMode: () => cameraController.setWalkMode(!cameraController.isWalkMode()),
    onToggleSound: () => audio.cycleMode(),
    onToggleTourMode: () => {
      const next = !cameraController.isTourMode();
      cameraController.setTourMode(next);
      return next;
    },
    onOpenMainMenu: () => openMainMenu('home'),
  });

  // Main Menu & Special Settings Controller
  const mainMenuEl = document.getElementById('main-menu');
  const mainMenuCardEl = document.getElementById('main-menu-card');
  const menuPanels = {
    home: document.getElementById('menu-panel-home'),
    about: document.getElementById('menu-panel-about'),
    settings: document.getElementById('menu-panel-settings'),
    exit: document.getElementById('menu-panel-exit'),
  };
  const settingTimeEl = document.getElementById('setting-time');
  const settingSeasonEl = document.getElementById('setting-season');
  const settingQualityEl = document.getElementById('setting-quality');
  const settingAudioEl = document.getElementById('setting-audio');
  const settingReducedMotionEl = document.getElementById('setting-reduced-motion');
  let activeMenuPanel = 'home';

  // Interactive 3D Pointer Tilt & Specular Spotlight for the Main Menu Card
  const menuTiltTarget = { rx: 0, ry: 0, mx: 50, my: 35 };
  const menuTiltCurrent = { rx: 0, ry: 0, mx: 50, my: 35 };
  const menuReducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (mainMenuEl && mainMenuCardEl) {
    mainMenuEl.addEventListener('pointermove', (e) => {
      if (menuReducedQuery.matches || customReducedMotion || document.body.dataset.menuOpen !== 'true') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = (e.clientX / w - 0.5) * 2;
      const ny = (e.clientY / h - 0.5) * 2;
      menuTiltTarget.ry = nx * 7.5;
      menuTiltTarget.rx = -ny * 6.5;

      const rect = mainMenuCardEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        menuTiltTarget.mx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        menuTiltTarget.my = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      }
    });

    mainMenuEl.addEventListener('pointerleave', () => {
      menuTiltTarget.rx = 0;
      menuTiltTarget.ry = 0;
      menuTiltTarget.mx = 50;
      menuTiltTarget.my = 35;
    });
  }

  function showMenuPanel(panelKey = 'home') {
    activeMenuPanel = panelKey;
    Object.entries(menuPanels).forEach(([k, el]) => {
      if (el) el.hidden = k !== panelKey;
    });
  }

  function syncSettingsInputsFromState() {
    if (settingTimeEl) {
      if (isLiveTime) {
        settingTimeEl.value = 'live';
      } else {
        const h = atmosphere.getHour();
        settingTimeEl.value = h >= 19 || h < 5 ? 'night' : h >= 15.5 ? 'sunset' : 'day';
      }
    }
    if (settingSeasonEl) settingSeasonEl.value = seasonOrder[seasonIdx]?.key || 'spring';
    if (settingQualityEl) settingQualityEl.value = graphicsQuality;
    if (settingAudioEl) settingAudioEl.value = audio.mode || 'off';
    if (settingReducedMotionEl) settingReducedMotionEl.checked = customReducedMotion;
  }

  async function applySpecialSettings() {
    if (settingQualityEl) {
      graphicsQuality = settingQualityEl.value === 'balanced' ? 'balanced' : 'high';
      renderer.setPixelRatio(computePixelRatio());
      renderer.shadowMap.enabled = graphicsQuality === 'high';
      if (renderer.shadowMap.enabled) {
        renderer.shadowMap.needsUpdate = true;
      }
    }

    if (settingReducedMotionEl) {
      customReducedMotion = Boolean(settingReducedMotionEl.checked);
    }

    if (settingSeasonEl) {
      const nextIdx = seasonOrder.findIndex((s) => s.key === settingSeasonEl.value);
      if (nextIdx !== -1) {
        seasonIdx = nextIdx;
        const nextSeason = seasonOrder[seasonIdx];
        atmosphere.setSeason(nextSeason.key);
        const state = applyTimeAndWeather(atmosphere.getHour());
        hud.syncSeasonUI({ ...nextSeason, weather: state.weather, effectiveRain: state.effectiveRain });
      }
    }

    if (settingTimeEl) {
      const tMode = settingTimeEl.value;
      atmosphere.cancelAtmosphereTransition();
      if (tMode === 'live') {
        isLiveTime = true;
        manualRainOverride = null;
        syncToLiveClock();
      } else {
        isLiveTime = false;
        const targetHour = tMode === 'night' ? 21.5 : tMode === 'sunset' ? 17.5 : 8.5;
        const state = applyTimeAndWeather(targetHour);
        hud.syncLiveToggleUI(false);
        hud.syncAtmosphereUI(
          state.nightFactor >= 0.5,
          state.hour,
          state.weather,
          state.effectiveRain
        );
      }
    }

    if (settingAudioEl && settingAudioEl.value !== audio.mode) {
      const audioRes = await audio.setMode(settingAudioEl.value);
      hud.syncAudioUI(audioRes);
    }
  }

  function openMainMenu(panelKey = 'home') {
    if (cameraController.isWalkMode()) {
      cameraController.setWalkMode(false);
      hud.syncInteractionModeUI({ walk: false, tour: cameraController.isTourMode() });
    }
    document.body.dataset.menuOpen = 'true';
    cameraController.setMenuLocked(true);
    cameraController.controls.autoRotate = true;
    cameraController.controls.autoRotateSpeed = 0.68;
    if (panelKey === 'settings') {
      syncSettingsInputsFromState();
    }
    showMenuPanel(panelKey);
    mainMenuEl?.classList.remove('is-hidden');
  }

  function closeMainMenu() {
    document.body.dataset.menuOpen = 'false';
    mainMenuEl?.classList.add('is-hidden');
    cameraController.setMenuLocked(false);
    cameraController.controls.autoRotateSpeed = 0.42;
    hud.updateHotspotPositions();
  }

  document.getElementById('btn-menu-enter')?.addEventListener('click', closeMainMenu);
  document.getElementById('btn-menu-about')?.addEventListener('click', () => showMenuPanel('about'));
  document.getElementById('btn-about-back')?.addEventListener('click', () => showMenuPanel('home'));
  document.getElementById('btn-menu-settings')?.addEventListener('click', () => {
    syncSettingsInputsFromState();
    showMenuPanel('settings');
  });
  document.getElementById('btn-settings-back')?.addEventListener('click', async () => {
    await applySpecialSettings();
    showMenuPanel('home');
  });
  document.getElementById('btn-settings-apply-enter')?.addEventListener('click', async () => {
    await applySpecialSettings();
    closeMainMenu();
  });
  document.getElementById('btn-menu-exit')?.addEventListener('click', () => {
    showMenuPanel('exit');
    try {
      window.close();
    } catch {
      /* Browser may keep non-script-opened tabs open; farewell screen handles exit cleanly */
    }
  });
  document.getElementById('btn-exit-back')?.addEventListener('click', () => showMenuPanel('home'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.dataset.menuOpen === 'true' && activeMenuPanel !== 'home') {
      showMenuPanel('home');
    }
  });

  // Start immediately synchronized with the user's real-time local clock & time-based weather
  syncToLiveClock();

  // 7. 3D Raycaster Interaction on Floating Crystal Pins
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  canvas.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointerup', (e) => {
    if (cameraController.isWalkMode()) return;
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved > 6) return; // Ignore orbit drags

    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickablePins, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.landmarkId;
      if (id) selectLandmark(id);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickablePins, false);
    canvas.style.cursor = hits.length > 0 ? 'pointer' : '';
  });

  // 8. Responsive Resize Handling
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(computePixelRatio());
  });

  // 9. Animation Loop with Efficient Background Pausing
  const clock = new THREE.Clock();
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = 0;
  let isPaused = false;

  let lastClockSecond = -1;
  let lastShadowHour = -99;

  function renderLoop() {
    if (isPaused) return;
    rafId = requestAnimationFrame(renderLoop);

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const motionFactor = reducedMotionQuery.matches || customReducedMotion ? 0.12 : 1;

    // Live Real-Time Clock tick (updates once per wall-clock second)
    if (isLiveTime) {
      const secNow = Math.floor(Date.now() / 1000);
      if (secNow !== lastClockSecond) {
        lastClockSecond = secNow;
        syncToLiveClock();
      }
    }

    // Animated Central River flow, floating wooden boats & waterfall spray
    if (riverWaterTex) {
      riverWaterTex.offset.x = (riverWaterTex.offset.x - delta * 0.28 * motionFactor) % 1;
    }
    if (riverFloats) {
      riverFloats.forEach((obj) => {
        obj.position.y =
          obj.userData.baseY + Math.sin(elapsed * 2.2 + obj.userData.phase) * 0.028 * motionFactor;
        obj.rotation.z = Math.sin(elapsed * 1.8 + obj.userData.phase) * 0.06 * motionFactor;
      });
    }
    if (waterfallFoam) {
      waterfallFoam.children.forEach((puff, idx) => {
        const s = 0.88 + Math.sin(elapsed * 5.2 + idx) * 0.18 * motionFactor;
        puff.scale.setScalar(s);
      });
    }

    // Keep island & monuments grounded so 4K shadow map stays cached at 0ms/frame;
    // animate floating shards, clouds, waterfall, blossoms, flames & crystals smoothly.
    floatingShards.forEach((shard) => {
      shard.position.y =
        shard.userData.baseY + Math.sin(elapsed * 1.1 + shard.userData.phase) * 0.25 * motionFactor;
      shard.rotation.y += 0.22 * delta * motionFactor;
    });

    // Floating clouds around island
    clouds.forEach((cloud) => {
      cloud.userData.baseAngle += cloud.userData.speed * delta * motionFactor;
      const a = cloud.userData.baseAngle;
      cloud.position.x = Math.cos(a) * cloud.userData.dist;
      cloud.position.z = Math.sin(a) * cloud.userData.dist;
      cloud.position.y =
        cloud.userData.baseY + Math.sin(elapsed * 0.8 + a) * 0.25 * motionFactor;
      cloud.rotation.y = -a;
    });

    // Waterfall & central fountain shimmer
    if (waterfall) {
      waterfall.material.opacity = 0.72 + Math.sin(elapsed * 5.0) * 0.1;
    }
    if (fountainCrown) {
      fountainCrown.position.y = 1.68 + Math.sin(elapsed * 4.5) * 0.1 * motionFactor;
    }

    // Persepolis ceremonial brazier flames flicker
    animatedRefs.persepolisFlames.forEach((flame) => {
      const f = 0.88 + Math.sin(elapsed * 9.5 + flame.userData.phase) * 0.16;
      flame.scale.set(0.95, f, 0.95);
    });

    // Floating 3D pin crystals
    animatedRefs.pins.forEach((pin, idx) => {
      pin.group.position.y =
        pin.group.userData.baseY + Math.sin(elapsed * 2.2 + idx) * 0.18 * motionFactor;
      pin.crystal.rotation.y += 1.15 * delta * motionFactor;
      const pulse = 1 + Math.sin(elapsed * 2.6 + idx) * 0.14 * motionFactor;
      pin.ring.scale.set(pulse, pulse, 1);
    });

    // Nasir al-Mulk stained-glass light rays sweeping dynamically with Sun Hour
    const hour = atmosphere.getHour();
    const sunDayPhase = Math.max(0, Math.min(1, (hour - 6) / 12));
    const dayVisibility = Math.max(0.18, 1 - atmosphere.getNightFactor() * 0.72);
    animatedRefs.nasirRays.forEach((mesh) => {
      mesh.material.opacity =
        (mesh.userData.baseOpacity + Math.sin(elapsed * 1.8 + mesh.userData.phase) * 0.05) *
        dayVisibility;
      if (mesh.userData.isBeam) {
        mesh.rotation.z = -0.25 - sunDayPhase * 0.65;
      } else if (mesh.userData.isPool) {
        mesh.position.x = mesh.userData.basePosX + (0.45 - sunDayPhase) * 1.1;
      }
    });

    // Eram Garden fountain pulse
    if (animatedRefs.eramFountain) {
      const fScale = 0.88 + Math.sin(elapsed * 4.5) * 0.14;
      animatedRefs.eramFountain.scale.set(1, fScale, 1);
    }

    if (mainMenuEl && document.body.dataset.menuOpen === 'true') {
      const noMotion = reducedMotionQuery.matches || customReducedMotion;
      const tRate = Math.min(1, delta * 9.5);
      const targetRx = noMotion ? 0 : menuTiltTarget.rx;
      const targetRy = noMotion ? 0 : menuTiltTarget.ry;
      menuTiltCurrent.rx += (targetRx - menuTiltCurrent.rx) * tRate;
      menuTiltCurrent.ry += (targetRy - menuTiltCurrent.ry) * tRate;
      menuTiltCurrent.mx += (menuTiltTarget.mx - menuTiltCurrent.mx) * tRate;
      menuTiltCurrent.my += (menuTiltTarget.my - menuTiltCurrent.my) * tRate;
      mainMenuEl.style.setProperty('--tilt-x', `${menuTiltCurrent.rx.toFixed(2)}deg`);
      mainMenuEl.style.setProperty('--tilt-y', `${menuTiltCurrent.ry.toFixed(2)}deg`);
      mainMenuEl.style.setProperty('--mx', `${menuTiltCurrent.mx.toFixed(1)}%`);
      mainMenuEl.style.setProperty('--my', `${menuTiltCurrent.my.toFixed(1)}%`);
    }

    atmosphere.update(elapsed, delta * motionFactor);
    livingWorld.update(elapsed, delta * motionFactor, atmosphere.getNightFactor(), atmosphere.getSeason());
    weatherAndFest.update(delta * motionFactor, elapsed);
    cameraController.update(delta);
    hud.updateHotspotPositions();

    const shadowHour = atmosphere.getHour();
    if (Math.abs(shadowHour - lastShadowHour) > 0.008) {
      lastShadowHour = shadowHour;
      renderer.shadowMap.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  function startLoop() {
    if (!isPaused && rafId) return;
    isPaused = false;
    clock.getDelta();
    renderLoop();
  }

  function stopLoop() {
    isPaused = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  // Pause WebGL rendering when browser skips offscreen rendering or tab hides
  stage.addEventListener('contentvisibilityautostatechange', (e) => {
    if (e.skipped) stopLoop();
    else startLoop();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  setProgress(100);
  startLoop();

  // Dismiss Intro Veil smoothly
  window.setTimeout(() => {
    introVeil?.classList.add('is-hidden');
  }, 450);
}

initShirazExperience();
