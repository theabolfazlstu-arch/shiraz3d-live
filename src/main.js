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

function yieldToPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      window.setTimeout(resolve, 0);
    });
  });
}

async function initShirazExperience({
  initialQuality = 'high',
  initialMenuPanel = 'home',
  skipMenu = false,
} = {}) {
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

  setProgress(16);
  await yieldToPaint();

  // 1. Scene, Camera & Renderer
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.5,
    600
  );
  function updateCameraProjection() {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? Math.min(58, 45 + (0.8 - aspect) * 28) : 45;
    camera.updateProjectionMatrix();
  }
  updateCameraProjection();
  camera.position.set(...OVERVIEW_VIEW.cameraPos);

  let graphicsQuality = initialQuality === 'balanced' ? 'balanced' : 'high';
  let customReducedMotion = false;
  let isMobileViewport = window.innerWidth <= 720;
  document.body.dataset.quality = graphicsQuality;
  document.body.dataset.reducedMotion = 'false';

  function computePixelRatio() {
    const dpr = window.devicePixelRatio || 1;
    if (graphicsQuality === 'balanced') {
      return Math.min(dpr, isMobileViewport ? 1.1 : 1.35);
    }
    return Math.min(dpr, isMobileViewport ? 1.45 : 2.25);
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(computePixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = graphicsQuality === 'high';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  // PBR Environment reflections (safe fallback if WebGL context limits PMREM)
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = isMobileViewport ? 0.5 : 0.65;
    pmrem.dispose();
  } catch (err) {
    console.warn('PMREM environment skipped:', err);
  }

  setProgress(32);
  await yieldToPaint();

  // 2. Procedural 1K/2K Textures & Bump Relief Maps (chunked across frames to prevent click freeze)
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
  };

  setProgress(44);
  await yieldToPaint();

  Object.assign(textures, {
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
  });
  const texAnisotropy = isMobileViewport
    ? Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
    : renderer.capabilities.getMaxAnisotropy();
  applyMaxAnisotropy(textures, texAnisotropy);

  setProgress(58);
  await yieldToPaint();

  // 3. Build Shiraz Floating Island & Landmarks (chunked across frames)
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
    waterRipples: islandWaterRipples,
  } = buildShirazIsland(textures, nightGlowTargets);
  scene.add(islandGroup);

  setProgress(70);
  await yieldToPaint();

  const {
    container: landmarksGroup,
    landmarkMap,
    clickablePins,
    animatedRefs,
  } = buildAllLandmarks(textures, nightGlowTargets, nightSpotlights);
  scene.add(landmarksGroup);
  const allWaterRipples = [...(islandWaterRipples || []), ...(animatedRefs.waterRipples || [])];
  const gardenWorldPoints = LANDMARKS.filter((l) => l.category === 'garden').map((l) => ({
    x: l.position[0],
    z: l.position[2],
  }));

  setProgress(82);
  await yieldToPaint();

  const livingWorld = buildLivingWorld(textures);
  scene.add(livingWorld.group);

  const weatherAndFest = createWeatherAndFestSystem(scene, textures, nightGlowTargets);
  scene.add(weatherAndFest.group);

  setProgress(90);
  await yieldToPaint();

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

  let autoTourActive = false;
  let autoTourPaused = false;
  let autoTourIndex = 0;
  let autoTourTimer = 0;

  function stopAutoTour() {
    if (!autoTourActive) return;
    autoTourActive = false;
    autoTourPaused = false;
    window.clearTimeout(autoTourTimer);
    hud?.syncAutoTourUI({ active: false });
  }

  function scheduleNextAutoTourStep() {
    window.clearTimeout(autoTourTimer);
    if (!autoTourActive || autoTourPaused) return;
    autoTourTimer = window.setTimeout(() => {
      if (!autoTourActive || autoTourPaused) return;
      stepAutoTour(1);
    }, 6400);
  }

  function goToAutoTourIndex(idx) {
    autoTourIndex = ((idx % LANDMARKS.length) + LANDMARKS.length) % LANDMARKS.length;
    const lm = LANDMARKS[autoTourIndex];
    if (!lm) return;
    cameraController.controls.autoRotate = false;
    cameraController.flyToView(lm, { duration: 2.2 });
    hud?.syncInteractionModeUI({ walk: false, tour: false });
    hud?.setActiveStop(lm.id, { openCard: false });
    hud?.syncAutoTourUI({
      active: true,
      paused: autoTourPaused,
      landmark: lm,
      stepIndex: autoTourIndex,
      total: LANDMARKS.length,
    });
    scheduleNextAutoTourStep();
  }

  function startAutoTour() {
    if (cameraController.isTourMode()) {
      cameraController.setTourMode(false);
    }
    if (cameraController.isWalkMode()) {
      cameraController.setWalkMode(false);
    }
    hud?.closeInfoCard();
    autoTourActive = true;
    autoTourPaused = false;
    goToAutoTourIndex(0);
  }

  function stepAutoTour(delta) {
    if (!autoTourActive) return;
    goToAutoTourIndex(autoTourIndex + delta);
  }

  function toggleAutoTourPause() {
    if (!autoTourActive) return;
    autoTourPaused = !autoTourPaused;
    if (autoTourPaused) {
      window.clearTimeout(autoTourTimer);
    } else {
      scheduleNextAutoTourStep();
    }
    hud?.syncAutoTourUI({
      active: true,
      paused: autoTourPaused,
      landmark: LANDMARKS[autoTourIndex],
      stepIndex: autoTourIndex,
      total: LANDMARKS.length,
    });
  }

  function buildShareUrl(stopId) {
    const url = new URL(window.location.href);
    if (stopId && stopId !== OVERVIEW_VIEW.id) {
      url.searchParams.set('landmark', stopId);
    } else {
      url.searchParams.delete('landmark');
    }
    url.searchParams.set('season', seasonOrder[seasonIdx]?.key || 'spring');
    url.searchParams.set('time', isLiveTime ? 'live' : atmosphere.getHour().toFixed(2));
    return url.toString();
  }

  function capturePngSnapshot(stopId) {
    renderer.render(scene, camera);
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `shiraz-3d-${stopId || 'shiraz'}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function selectLandmark(landmarkId) {
    stopAutoTour();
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
    stopAutoTour();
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
    onToggleWalkMode: () => {
      stopAutoTour();
      return cameraController.setWalkMode(!cameraController.isWalkMode());
    },
    onToggleSound: () => audio.cycleMode(),
    onToggleTourMode: () => {
      stopAutoTour();
      const next = !cameraController.isTourMode();
      cameraController.setTourMode(next);
      return next;
    },
    onToggleAutoTour: () => {
      if (autoTourActive) stopAutoTour();
      else startAutoTour();
    },
    onStepAutoTour: stepAutoTour,
    onToggleAutoTourPause: toggleAutoTourPause,
    onCapturePhoto: capturePngSnapshot,
    onBuildShareUrl: buildShareUrl,
    onPlayFalChime: () => audio.playFalChime(),
    onTouchMove: (mx, my, elev) => cameraController.setTouchMoveInput(mx, my, elev),
    onOpenMainMenu: () => {
      stopAutoTour();
      openMainMenu('home');
    },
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
  const menuTiltApplied = { rx: 99, ry: 99, mx: -1, my: -1 };
  const menuReducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (mainMenuEl && mainMenuCardEl) {
    mainMenuEl.addEventListener('pointermove', (e) => {
      if (
        e.pointerType === 'touch' ||
        menuReducedQuery.matches ||
        customReducedMotion ||
        document.body.dataset.menuOpen !== 'true' ||
        document.body.dataset.introActive === 'true'
      ) {
        return;
      }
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

  let menuRevealUntil = 0;

  function showMenuPanel(panelKey = 'home') {
    activeMenuPanel = panelKey;
    mainMenuEl?.classList.toggle('is-subpanel', panelKey !== 'home');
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
      document.body.dataset.quality = graphicsQuality;
      renderer.setPixelRatio(computePixelRatio());
      renderer.shadowMap.enabled = graphicsQuality === 'high';
      if (renderer.shadowMap.enabled) {
        renderer.shadowMap.needsUpdate = true;
      }
    }

    if (settingReducedMotionEl) {
      customReducedMotion = Boolean(settingReducedMotionEl.checked);
      document.body.dataset.reducedMotion = String(customReducedMotion);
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
    }
    if (cameraController.isTourMode()) {
      cameraController.setTourMode(false);
    }
    hud.syncInteractionModeUI({ walk: false, tour: false });
    hud.closeInfoCard();

    if (
      camera.position.distanceTo(new THREE.Vector3(...OVERVIEW_VIEW.cameraPos)) > 16 ||
      cameraController.controls.target.length() > 8
    ) {
      cameraController.flyToView(OVERVIEW_VIEW, { duration: 1.0 });
    }

    document.body.dataset.menuOpen = 'true';
    cameraController.setMenuLocked(true);
    cameraController.controls.autoRotate = true;
    cameraController.controls.autoRotateSpeed = isMobileViewport ? 0.52 : 0.68;
    menuRevealUntil = isMobileViewport ? performance.now() + 340 : 0;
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
    stopLoop();
    showMenuPanel('exit');
    try {
      audio?.setMode?.('off');
    } catch {
      /* Ignore audio cleanup failure during exit */
    }
    try {
      renderer?.dispose?.();
    } catch {
      /* Ignore WebGL cleanup failure during exit */
    }
    try {
      window.close();
    } catch {
      /* Browser may keep non-script-opened tabs open */
    }
    window.setTimeout(() => {
      if (!window.closed) {
        window.location.replace('about:blank');
      }
    }, 40);
  });
  document.getElementById('btn-exit-back')?.addEventListener('click', () => showMenuPanel('home'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.dataset.menuOpen === 'true' && activeMenuPanel !== 'home') {
      showMenuPanel('home');
    }
  });

  // Start immediately synchronized with the user's real-time local clock & time-based weather,
  // or apply shared URL Deep-Link parameters (?landmark=...&season=...&time=...)
  syncToLiveClock();

  const initialParams = new URLSearchParams(window.location.search);
  const paramSeason = initialParams.get('season');
  if (paramSeason) {
    const sIdx = seasonOrder.findIndex((s) => s.key === paramSeason);
    if (sIdx !== -1) {
      seasonIdx = sIdx;
      const nextSeason = seasonOrder[seasonIdx];
      atmosphere.setSeason(nextSeason.key);
      const sState = applyTimeAndWeather(atmosphere.getHour());
      hud.syncSeasonUI({ ...nextSeason, weather: sState.weather, effectiveRain: sState.effectiveRain });
    }
  }
  const paramTime = initialParams.get('time');
  if (paramTime && paramTime !== 'live') {
    const presetHours = { day: 8.5, sunset: 17.5, night: 21.5 };
    const parsedHour = paramTime in presetHours ? presetHours[paramTime] : Number.parseFloat(paramTime);
    if (Number.isFinite(parsedHour)) {
      isLiveTime = false;
      atmosphere.cancelAtmosphereTransition();
      const tState = applyTimeAndWeather(parsedHour);
      hud.syncLiveToggleUI(false);
      hud.syncAtmosphereUI(tState.nightFactor >= 0.5, tState.hour, tState.weather, tState.effectiveRain);
    }
  }
  const paramLandmark = initialParams.get('landmark');
  if (paramLandmark && LANDMARKS.some((l) => l.id === paramLandmark)) {
    closeMainMenu();
    selectLandmark(paramLandmark);
  } else if (skipMenu) {
    closeMainMenu();
  } else if (initialMenuPanel && initialMenuPanel !== 'home') {
    if (initialMenuPanel === 'settings') {
      syncSettingsInputsFromState();
    }
    showMenuPanel(initialMenuPanel);
  }

  // 7. 3D Raycaster Interaction on Floating Crystal Pins
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };
  const activeCanvasPointers = new Set();
  let wasMultiTouchGesture = false;

  canvas.addEventListener('pointerdown', (e) => {
    activeCanvasPointers.add(e.pointerId);
    if (activeCanvasPointers.size > 1) {
      wasMultiTouchGesture = true;
      return;
    }
    wasMultiTouchGesture = false;
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointercancel', (e) => {
    activeCanvasPointers.delete(e.pointerId);
    if (activeCanvasPointers.size === 0) wasMultiTouchGesture = false;
  });

  canvas.addEventListener('pointerup', (e) => {
    activeCanvasPointers.delete(e.pointerId);
    const ignoreGesture = wasMultiTouchGesture || activeCanvasPointers.size > 0;
    if (activeCanvasPointers.size === 0) wasMultiTouchGesture = false;
    if (ignoreGesture || cameraController.isWalkMode()) return;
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
    if (
      e.pointerType === 'touch' ||
      document.body.dataset.menuOpen === 'true' ||
      document.body.dataset.drawerOpen === 'true'
    ) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickablePins, false);
    canvas.style.cursor = hits.length > 0 ? 'pointer' : '';
  });

  // 8. Responsive Resize Handling
  window.addEventListener('resize', () => {
    isMobileViewport = window.innerWidth <= 720;
    updateCameraProjection();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(computePixelRatio());
    if (!isPaused && document.body.dataset.introActive !== 'true') {
      renderer.render(scene, camera);
    }
  });

  // 9. Animation Loop with Efficient Background Pausing
  const clock = new THREE.Clock();
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = 0;
  let isPaused = false;

  let lastClockSecond = -1;
  let lastShadowHour = -99;
  let lastSpatialUpdate = -1;
  let lastDrawerRenderAt = -1;
  let lastDrawerRenderHour = -99;
  let lastDrawerRenderSeason = '';
  let lastMenuRenderAt = -1;
  let wasDrawerPaused = false;

  function renderLoop() {
    if (isPaused) return;
    rafId = requestAnimationFrame(renderLoop);

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const motionFactor = reducedMotionQuery.matches || customReducedMotion ? 0.12 : 1;
    const introActive = document.body.dataset.introActive === 'true';
    const menuOpen = document.body.dataset.menuOpen === 'true';
    const drawerAnimating = document.body.dataset.drawerAnimating === 'true';
    const drawerOpen = document.body.dataset.drawerOpen === 'true';

    // Keep Intro Veil / Mobile Drawer open-close animations 100% free of WebGL GPU contention
    if (introActive || drawerAnimating) {
      wasDrawerPaused = true;
      return;
    }

    // Lighten background 3D maquette while Main Menu sits over screen on mobile
    if (menuOpen && isMobileViewport) {
      if (performance.now() < menuRevealUntil) {
        return;
      }
      const menuFrameInterval =
        activeMenuPanel !== 'home' ? 0.18 : graphicsQuality === 'balanced' ? 0.032 : 0;
      if (menuFrameInterval > 0 && elapsed - lastMenuRenderAt < menuFrameInterval) {
        return;
      }
      lastMenuRenderAt = elapsed;
    }

    if (drawerOpen) {
      if (isLiveTime) {
        const secNow = Math.floor(Date.now() / 1000);
        if (secNow !== lastClockSecond) {
          lastClockSecond = secNow;
          syncToLiveClock();
        }
      }
      const curHour = atmosphere.getHour();
      const curSeason = atmosphere.getSeason();
      const drawerStateChanged =
        Math.abs(curHour - lastDrawerRenderHour) > 0.02 ||
        curSeason !== lastDrawerRenderSeason ||
        renderer.shadowMap.needsUpdate;
      if (!drawerStateChanged && elapsed - lastDrawerRenderAt < 0.18) {
        wasDrawerPaused = true;
        return;
      }
      lastDrawerRenderAt = elapsed;
      lastDrawerRenderHour = curHour;
      lastDrawerRenderSeason = curSeason;
    } else if (wasDrawerPaused) {
      wasDrawerPaused = false;
      hud.updateHotspotPositions();
    }

    // Live Real-Time Clock tick (updates once per wall-clock second)
    if (isLiveTime) {
      const secNow = Math.floor(Date.now() / 1000);
      if (secNow !== lastClockSecond) {
        lastClockSecond = secNow;
        syncToLiveClock();
      }
    }

    // Skip sub-pixel background living details while Main Menu covers screen on mobile
    const lightweightMenuBg = menuOpen && isMobileViewport;

    // Animated Central River flow, floating wooden boats & waterfall spray
    if (riverWaterTex) {
      riverWaterTex.offset.x = (riverWaterTex.offset.x - delta * 0.28 * motionFactor) % 1;
    }
    if (!lightweightMenuBg && riverFloats) {
      riverFloats.forEach((obj) => {
        obj.position.y =
          obj.userData.baseY + Math.sin(elapsed * 2.2 + obj.userData.phase) * 0.028 * motionFactor;
        obj.rotation.z = Math.sin(elapsed * 1.8 + obj.userData.phase) * 0.06 * motionFactor;
      });
    }
    if (!lightweightMenuBg && waterfallFoam) {
      waterfallFoam.children.forEach((puff, idx) => {
        const s = 0.88 + Math.sin(elapsed * 5.2 + idx) * 0.18 * motionFactor;
        puff.scale.setScalar(s);
      });
    }

    // Keep island & monuments grounded so shadow map stays cached at 0ms/frame;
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
    if (!lightweightMenuBg && fountainCrown) {
      fountainCrown.position.y = 1.68 + Math.sin(elapsed * 4.5) * 0.1 * motionFactor;
    }

    // Expanding concentric ripples on Shamsa Plaza, Zagros Spring & Garden Pools
    if (!lightweightMenuBg) {
      for (let i = 0; i < allWaterRipples.length; i++) {
        const ring = allWaterRipples[i];
        const cycle = ((elapsed * 0.42 * motionFactor + (ring.userData.phase || 0)) % 1 + 1) % 1;
        const scale = 0.52 + cycle * 0.78;
        ring.scale.setScalar(scale);
        ring.material.opacity = Math.sin(cycle * Math.PI) * (ring.userData.baseOpacity || 0.5);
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
    }

    if (
      mainMenuEl &&
      document.body.dataset.menuOpen === 'true' &&
      document.body.dataset.introActive !== 'true' &&
      window.innerWidth > 720
    ) {
      const noMotion = reducedMotionQuery.matches || customReducedMotion;
      const tRate = Math.min(1, delta * 9.5);
      const targetRx = noMotion ? 0 : menuTiltTarget.rx;
      const targetRy = noMotion ? 0 : menuTiltTarget.ry;
      menuTiltCurrent.rx += (targetRx - menuTiltCurrent.rx) * tRate;
      menuTiltCurrent.ry += (targetRy - menuTiltCurrent.ry) * tRate;
      menuTiltCurrent.mx += (menuTiltTarget.mx - menuTiltCurrent.mx) * tRate;
      menuTiltCurrent.my += (menuTiltTarget.my - menuTiltCurrent.my) * tRate;
      if (
        Math.abs(menuTiltCurrent.rx - menuTiltApplied.rx) > 0.02 ||
        Math.abs(menuTiltCurrent.ry - menuTiltApplied.ry) > 0.02 ||
        Math.abs(menuTiltCurrent.mx - menuTiltApplied.mx) > 0.1 ||
        Math.abs(menuTiltCurrent.my - menuTiltApplied.my) > 0.1
      ) {
        menuTiltApplied.rx = menuTiltCurrent.rx;
        menuTiltApplied.ry = menuTiltCurrent.ry;
        menuTiltApplied.mx = menuTiltCurrent.mx;
        menuTiltApplied.my = menuTiltCurrent.my;
        mainMenuEl.style.setProperty('--tilt-x', `${menuTiltCurrent.rx.toFixed(2)}deg`);
        mainMenuEl.style.setProperty('--tilt-y', `${menuTiltCurrent.ry.toFixed(2)}deg`);
        mainMenuEl.style.setProperty('--mx', `${menuTiltCurrent.mx.toFixed(1)}%`);
        mainMenuEl.style.setProperty('--my', `${menuTiltCurrent.my.toFixed(1)}%`);
      }
    }

    atmosphere.update(elapsed, delta * motionFactor);
    if (!lightweightMenuBg) {
      livingWorld.update(elapsed, delta * motionFactor, atmosphere.getNightFactor(), atmosphere.getSeason());
    }
    weatherAndFest.update(delta * motionFactor, elapsed);
    cameraController.update(delta);
    const telemetry = cameraController.getCameraTelemetry();
    if (!drawerOpen) {
      hud.updateHotspotPositions();
    }

    if (elapsed - lastSpatialUpdate > 0.14) {
      lastSpatialUpdate = elapsed;
      const altScale = Math.max(0.18, 1 - Math.max(0, telemetry.y - 6) / 48);
      const wfDist = Math.hypot(telemetry.x - 38.4, telemetry.z - 0.8);
      const waterfallFactor = Math.max(0, 1 - wfDist / 26) * altScale;
      const nearRiverSpan = Math.abs(telemetry.x) < 39 ? Math.max(0, 1 - Math.abs(telemetry.z) / 14) : 0;
      const riverFactor = nearRiverSpan * altScale;
      let minGardenDist = 999;
      for (let g = 0; g < gardenWorldPoints.length; g++) {
        const d = Math.hypot(telemetry.x - gardenWorldPoints[g].x, telemetry.z - gardenWorldPoints[g].z);
        if (d < minGardenDist) minGardenDist = d;
      }
      const gardenFactor = Math.max(0, 1 - minGardenDist / 16) * altScale;
      audio.updateSpatialEnvironment({
        riverFactor,
        waterfallFactor,
        gardenFactor,
        isNight: atmosphere.isNight(),
        season: atmosphere.getSeason(),
      });
    }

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

  // Pre-compile WebGL shaders & shadows while Intro Veil covers screen, then hand off cleanly to Main Menu
  setProgress(96);
  await yieldToPaint();
  renderer.render(scene, camera);

  setProgress(100);
  introVeil?.classList.add('is-hidden');
  window.setTimeout(() => {
    menuRevealUntil = isMobileViewport ? performance.now() + 340 : 0;
    delete document.body.dataset.introActive;
    startLoop();
  }, 140);
}

// Pre-Launch Hardware & Mobile Advisory Gate before heavy WebGL initialization
const prelaunchGateEl = document.getElementById('prelaunch-gate');
const prelaunchCardEl = prelaunchGateEl?.querySelector('.prelaunch-gate__card');
const bootParams = new URLSearchParams(window.location.search);
const hasDeepLinkTarget = Boolean(
  bootParams.get('landmark') && LANDMARKS.some((l) => l.id === bootParams.get('landmark'))
);
let hasBooted = false;
let prelaunchTiltRaf = 0;

if (prelaunchGateEl && !hasDeepLinkTarget) {
  const preReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiltTarget = { rx: 0, ry: 0, mx: 50, my: 28 };
  const tiltCurr = { rx: 0, ry: 0, mx: 50, my: 28 };

  const tickPrelaunchTilt = () => {
    if (hasBooted || !prelaunchGateEl) {
      prelaunchTiltRaf = 0;
      return;
    }
    tiltCurr.rx += (tiltTarget.rx - tiltCurr.rx) * 0.14;
    tiltCurr.ry += (tiltTarget.ry - tiltCurr.ry) * 0.14;
    tiltCurr.mx += (tiltTarget.mx - tiltCurr.mx) * 0.14;
    tiltCurr.my += (tiltTarget.my - tiltCurr.my) * 0.14;

    prelaunchGateEl.style.setProperty('--ptilt-x', `${tiltCurr.rx.toFixed(2)}deg`);
    prelaunchGateEl.style.setProperty('--ptilt-y', `${tiltCurr.ry.toFixed(2)}deg`);
    prelaunchGateEl.style.setProperty('--pmx', `${tiltCurr.mx.toFixed(1)}%`);
    prelaunchGateEl.style.setProperty('--pmy', `${tiltCurr.my.toFixed(1)}%`);

    const settled =
      Math.abs(tiltTarget.rx - tiltCurr.rx) < 0.03 &&
      Math.abs(tiltTarget.ry - tiltCurr.ry) < 0.03 &&
      Math.abs(tiltTarget.mx - tiltCurr.mx) < 0.15 &&
      Math.abs(tiltTarget.my - tiltCurr.my) < 0.15;
    prelaunchTiltRaf = settled ? 0 : window.requestAnimationFrame(tickPrelaunchTilt);
  };

  prelaunchGateEl.addEventListener('pointermove', (e) => {
    if (hasBooted || e.pointerType === 'touch' || window.innerWidth <= 720 || preReducedMotion) {
      return;
    }
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    tiltTarget.ry = nx * 8;
    tiltTarget.rx = -ny * 6.5;
    if (prelaunchCardEl) {
      const rect = prelaunchCardEl.getBoundingClientRect();
      tiltTarget.mx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      tiltTarget.my = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    }
    if (!prelaunchTiltRaf) {
      prelaunchTiltRaf = window.requestAnimationFrame(tickPrelaunchTilt);
    }
  });

  prelaunchGateEl.addEventListener('pointerleave', () => {
    tiltTarget.rx = 0;
    tiltTarget.ry = 0;
    tiltTarget.mx = 50;
    tiltTarget.my = 28;
    if (!hasBooted && !prelaunchTiltRaf) {
      prelaunchTiltRaf = window.requestAnimationFrame(tickPrelaunchTilt);
    }
  });
}

async function startExperience(options = {}) {
  if (hasBooted) return;
  hasBooted = true;
  if (prelaunchTiltRaf) {
    window.cancelAnimationFrame(prelaunchTiltRaf);
    prelaunchTiltRaf = 0;
  }
  document.body.dataset.introActive = 'true';

  const introEl = document.getElementById('intro-veil');
  if (!options.skipMenu) {
    introEl?.classList.remove('is-hidden');
  }

  // Paint Intro Veil behind Pre-Launch Gate before fading gate and chunking WebGL setup
  await yieldToPaint();
  prelaunchGateEl?.classList.add('is-hidden');
  delete document.body.dataset.prelaunch;

  await yieldToPaint();
  await initShirazExperience(options);
}

if (hasDeepLinkTarget) {
  startExperience({
    initialQuality: bootParams.get('quality') === 'balanced' ? 'balanced' : 'high',
    skipMenu: true,
  });
} else {
  document.getElementById('btn-prelaunch-continue')?.addEventListener('click', () => {
    startExperience({ initialQuality: 'high', initialMenuPanel: 'home' });
  });
}
