import * as THREE from 'three';
import { LANDMARKS, OVERVIEW_VIEW } from '../data/landmarks.js';
import { HAFEZ_FALS } from '../data/hafezFal.js';

/**
 * Manages the Glassmorphism Info Card, Fal-e Hafez Dialog, Sun Time Slider,
 * Season & Walk Controls, Projected 3D Hotspots, and Accessible Bottom Carousel.
 */
export function createHudController({
  landmarkMap,
  camera,
  renderer,
  onSelectLandmark,
  onSelectOverview,
  onToggleAtmosphere,
  onTimeChange,
  onToggleLiveTime,
  onCycleSeason,
  onToggleRain,
  onToggleCelebration,
  onCycleEventMode,
  onToggleWalkMode,
  onToggleSound,
  onToggleTourMode,
  onOpenMainMenu,
}) {
  const allStops = [OVERVIEW_VIEW, ...LANDMARKS];
  let activeStopId = OVERVIEW_VIEW.id;

  // DOM References
  const hotspotLayer = document.getElementById('hotspot-layer');
  const dialog = document.getElementById('landmark-dialog');
  const btnCloseCard = document.getElementById('btn-close-card');
  const btnExitInfo = document.getElementById('btn-exit-info');
  const btnCardPrev = document.getElementById('btn-card-prev');
  const btnCardNext = document.getElementById('btn-card-next');
  const btnOverview = document.getElementById('btn-overview');
  const btnTourMode = document.getElementById('btn-tour-mode');
  const tourModeLabel = document.getElementById('tour-mode-label');
  const btnAtmosphere = document.getElementById('btn-atmosphere');
  const atmosphereLabel = document.getElementById('atmosphere-label');
  const btnSound = document.getElementById('btn-sound');
  const soundLabel = document.getElementById('sound-label');
  const soundIconOff = document.getElementById('sound-icon-off');
  const soundIconOn = document.getElementById('sound-icon-on');
  const btnFal = document.getElementById('btn-fal');
  const btnCardFal = document.getElementById('btn-card-fal');
  const falDialog = document.getElementById('fal-dialog');
  const btnCloseFal = document.getElementById('btn-close-fal');
  const btnCommitIntent = document.getElementById('btn-commit-intent');
  const btnResetIntent = document.getElementById('btn-reset-intent');
  const btnDrawFal = document.getElementById('btn-draw-fal');
  const falStageIntent = document.getElementById('fal-stage-intent');
  const falStageResult = document.getElementById('fal-stage-result');
  const falGhazalNum = document.getElementById('fal-ghazal-num');
  const falCouplet = document.getElementById('fal-couplet');
  const falInterpretation = document.getElementById('fal-interpretation');
  const btnSeason = document.getElementById('btn-season');
  const seasonLabel = document.getElementById('season-label');
  const btnRain = document.getElementById('btn-rain');
  const btnCelebration = document.getElementById('btn-celebration');
  const btnEventMode = document.getElementById('btn-event-mode');
  const eventModeLabel = document.getElementById('event-mode-label');
  const btnWalk = document.getElementById('btn-walk');
  const walkLabel = document.getElementById('walk-label');
  const btnLiveTime = document.getElementById('btn-live-time');
  const sunSlider = document.getElementById('sun-slider');
  const sunTimeReadout = document.getElementById('sun-time-readout');
  const weatherStatusBadge = document.getElementById('weather-status-badge');
  const hintText = document.getElementById('hint-text');
  const sceneAnnouncer = document.getElementById('scene-announcer');

  // Card content fields
  const cardEra = document.getElementById('card-era');
  const cardOrder = document.getElementById('card-order');
  const cardArtwork = document.getElementById('card-artwork');
  const cardPhoto = document.getElementById('card-photo');
  const cardCaption = document.getElementById('card-caption');
  const cardTitle = document.getElementById('card-title');
  const cardSubtitle = document.getElementById('card-subtitle');
  const cardQuote = document.getElementById('card-quote');
  const cardDescription = document.getElementById('card-description');
  const cardHours = document.getElementById('card-hours');
  const cardBestTime = document.getElementById('card-best-time');
  const cardFeature = document.getElementById('card-feature');

  // Carousel DOM
  const carousel = document.getElementById('landmark-carousel');
  const track = document.getElementById('carousel-track');
  const markersNav = document.getElementById('carousel-markers');
  const carouselStatus = document.getElementById('carousel-status');
  const prevBtn = carousel.querySelector('[data-direction="previous"]');
  const nextBtn = carousel.querySelector('[data-direction="next"]');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // =========================================================================
  // 1. Projected 3D Hotspot Buttons (Zero layout-read cache for silky 60fps orbit)
  // =========================================================================
  const hotspotButtons = new Map();
  const hotspotEntries = [];
  const pinPosCache = new Map();
  const visiblePinPool = [];
  const tempVec = new THREE.Vector3();
  const hudHeader = document.querySelector('.hud-header');
  const cornerClock = document.getElementById('corner-clock');
  let stageWidth = window.innerWidth || renderer.domElement.clientWidth;
  let stageHeight = window.innerHeight || renderer.domElement.clientHeight;
  let headerSafeBottom = 140;
  let carouselSafeTop = stageHeight - 122;

  function syncHudViewportBounds() {
    stageWidth = window.innerWidth || renderer.domElement.clientWidth;
    stageHeight = window.innerHeight || renderer.domElement.clientHeight;
    if (hudHeader) {
      headerSafeBottom = Math.ceil(hudHeader.getBoundingClientRect().bottom);
    }
    if (cornerClock && stageWidth > 720) {
      const hudActionsEl = document.querySelector('.hud-actions');
      if (hudActionsEl) {
        cornerClock.style.insetBlockStart = `${Math.ceil(hudActionsEl.getBoundingClientRect().bottom + 10)}px`;
      }
    } else if (cornerClock) {
      cornerClock.style.insetBlockStart = '';
    }
    if (carousel) {
      carouselSafeTop = Math.floor(carousel.getBoundingClientRect().top);
    } else {
      carouselSafeTop = stageHeight - 122;
    }
    hotspotLayer.classList.toggle('is-hidden-mobile', stageWidth <= 720 && isDialogOpen());
  }

  requestAnimationFrame(syncHudViewportBounds);
  document.fonts?.ready?.then(syncHudViewportBounds);
  window.addEventListener('resize', () => {
    syncHudViewportBounds();
    requestAnimationFrame(syncHudViewportBounds);
  });

  function registerHotspotPin({
    id,
    title,
    worldAnchor,
    targetId,
    isSub = false,
    onClick,
  }) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isSub ? 'hotspot-pin hotspot-pin--sub' : 'hotspot-pin';
    btn.dataset.landmarkId = targetId || id;
    btn.setAttribute('aria-label', `مشاهده ${title}`);
    btn.innerHTML = `
      <span class="hotspot-pin__dot" aria-hidden="true"></span>
      <span class="hotspot-pin__label">${title}</span>
    `;
    btn.addEventListener('click', onClick);
    hotspotLayer.appendChild(btn);
    hotspotButtons.set(id, btn);
    pinPosCache.set(id, { x: -9999, y: -9999, occluded: false });
    hotspotEntries.push({ id, targetId: targetId || id, isSub, btn, worldAnchor });
  }

  LANDMARKS.forEach((lm) => {
    const entry = landmarkMap.get(lm.id);
    const worldAnchor =
      entry?.worldPinAnchor ||
      new THREE.Vector3(
        lm.position[0] + lm.pinOffset[0],
        lm.position[1] + lm.pinOffset[1] + 0.65,
        lm.position[2] + lm.pinOffset[2]
      );
    registerHotspotPin({
      id: lm.id,
      title: lm.title,
      worldAnchor,
      targetId: lm.id,
      onClick: () => onSelectLandmark(lm.id),
    });
  });

  // Secondary labels for distinct wings & Central Shiraz Fountain Plaza so no structure looks nameless
  const subHotspots = [
    {
      id: 'center-plaza',
      title: 'میدان شمسه شیراز',
      worldAnchor: new THREE.Vector3(0, 3.05, 0),
      targetId: OVERVIEW_VIEW.id,
      onClick: () => onSelectOverview(),
    },
    {
      id: 'vakil-bath',
      title: 'حمام وکیل',
      parentId: 'vakil-mosque',
      local: [2.62, 4.15, 0.15],
      onClick: () => onSelectLandmark('vakil-mosque'),
    },
    {
      id: 'vakil-bazaar',
      title: 'بازار وکیل',
      parentId: 'arg-karim-khan',
      local: [4.25, 3.35, 0.0],
      onClick: () => onSelectLandmark('arg-karim-khan'),
    },
  ];
  subHotspots.forEach((sub) => {
    let anchor = sub.worldAnchor;
    if (!anchor && sub.parentId && sub.local) {
      const parent = LANDMARKS.find((l) => l.id === sub.parentId);
      if (!parent) return;
      const ry = parent.rotationY || 0;
      const cosR = Math.cos(ry);
      const sinR = Math.sin(ry);
      const [lx, ly, lz] = sub.local;
      anchor = new THREE.Vector3(
        parent.position[0] + lx * cosR + lz * sinR,
        parent.position[1] + ly,
        parent.position[2] - lx * sinR + lz * cosR
      );
    }
    if (anchor) {
      registerHotspotPin({
        id: sub.id,
        title: sub.title,
        worldAnchor: anchor,
        targetId: sub.targetId || sub.parentId,
        isSub: true,
        onClick: sub.onClick,
      });
    }
  });

  function updateHotspotPositions() {
    const width = stageWidth;
    const height = stageHeight;
    const isMobile = width <= 720;
    const padX = isMobile ? Math.max(76, width * 0.22) : Math.min(92, width * 0.16);
    const minY = Math.max(isMobile ? 168 : 128, headerSafeBottom + 38);
    const maxY = Math.max(minY + 40, Math.min(height - 122, carouselSafeTop - 10));
    const dialogOpen = isDialogOpen();

    visiblePinPool.length = 0;

    for (let i = 0; i < hotspotEntries.length; i++) {
      const item = hotspotEntries[i];
      const { id, targetId, btn, worldAnchor, isSub } = item;
      const cache = pinPosCache.get(id);
      if (!cache) continue;

      // Only hide active landmark's floating pin while its info dialog is actually open
      if (dialogOpen && targetId === activeStopId && targetId !== OVERVIEW_VIEW.id) {
        if (!cache.occluded) {
          btn.classList.add('is-occluded');
          cache.occluded = true;
        }
        continue;
      }

      tempVec.copy(worldAnchor).project(camera);

      const x = (tempVec.x * 0.5 + 0.5) * width;
      const y = (-tempVec.y * 0.5 + 0.5) * height;

      const isBehindOrOff =
        tempVec.z > 1 ||
        tempVec.x < -1.05 ||
        tempVec.x > 1.05 ||
        tempVec.y < -1.05 ||
        tempVec.y > 1.05;

      if (isBehindOrOff) {
        if (!cache.occluded) {
          btn.classList.add('is-occluded');
          cache.occluded = true;
        }
        continue;
      }

      visiblePinPool.push({
        id,
        btn,
        cache,
        isSub,
        x: Math.max(padX, Math.min(width - padX, x)),
        y: Math.max(minY, Math.min(maxY, y)),
      });
    }

    // Light 2D collision de-overlapping so neighboring labels stay readable
    if (visiblePinPool.length > 1) {
      visiblePinPool.sort((a, b) => a.y - b.y);
      const minDx = isMobile ? 94 : 116;
      const minDy = isMobile ? 30 : 34;
      for (let i = 0; i < visiblePinPool.length; i++) {
        for (let j = i + 1; j < visiblePinPool.length; j++) {
          const a = visiblePinPool[i];
          const b = visiblePinPool[j];
          if (Math.abs(a.x - b.x) < minDx && b.y - a.y < minDy) {
            b.y = Math.min(maxY, a.y + minDy);
          }
        }
      }
      for (let i = visiblePinPool.length - 1; i >= 0; i--) {
        for (let j = i - 1; j >= 0; j--) {
          const b = visiblePinPool[i];
          const a = visiblePinPool[j];
          if (Math.abs(a.x - b.x) < minDx && b.y - a.y < minDy) {
            a.y = Math.max(minY, b.y - minDy);
          }
        }
      }
    }

    for (let i = 0; i < visiblePinPool.length; i++) {
      const p = visiblePinPool[i];
      const clampedX = Math.round(p.x * 10) / 10;
      const clampedY = Math.round(p.y * 10) / 10;

      if (p.cache.occluded) {
        p.btn.classList.remove('is-occluded');
        p.cache.occluded = false;
      }
      if (Math.abs(clampedX - p.cache.x) > 0.25 || Math.abs(clampedY - p.cache.y) > 0.25) {
        p.cache.x = clampedX;
        p.cache.y = clampedY;
        p.btn.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -100%)`;
      }
    }
  }

  // =========================================================================
  // 2. Glassmorphism Non-Modal Info Card (<dialog>)
  // =========================================================================
  function isDialogOpen() {
    return dialog.hasAttribute('open');
  }

  function openInfoCard(landmark) {
    cardEra.textContent = landmark.era;
    cardOrder.textContent = landmark.orderLabel;
    cardTitle.textContent = landmark.title;
    cardSubtitle.textContent = landmark.subtitle;
    cardDescription.textContent = landmark.description;
    cardHours.textContent = landmark.hours;
    cardBestTime.textContent = landmark.bestTime;
    cardFeature.textContent = landmark.feature;
    cardCaption.textContent = landmark.caption;

    if (landmark.quote) {
      cardQuote.textContent = landmark.quote;
      cardQuote.hidden = false;
    } else {
      cardQuote.hidden = true;
    }

    if (btnCardFal) {
      btnCardFal.hidden = landmark.id !== 'hafezieh';
    }

    // Show real landmark photograph with graceful offline SVG fallback
    const photoSrc = landmark.photo || `./assets/landmarks/${landmark.id}.jpg`;
    cardArtwork.innerHTML = landmark.svgArtwork;
    cardPhoto.onerror = () => {
      cardPhoto.hidden = true;
      cardArtwork.hidden = false;
    };
    cardPhoto.onload = () => {
      cardArtwork.hidden = true;
      cardPhoto.hidden = false;
    };
    cardPhoto.alt = landmark.title;
    cardPhoto.src = photoSrc;
    cardPhoto.hidden = false;
    cardArtwork.hidden = true;

    if (!isDialogOpen()) {
      dialog.show();
    }
    stageWidth = window.innerWidth || stageWidth;
    stageHeight = window.innerHeight || stageHeight;
    hotspotLayer.classList.toggle('is-hidden-mobile', stageWidth <= 720);
  }

  function closeInfoCard() {
    if (!isDialogOpen()) return;
    dialog.close();
    hotspotLayer.classList.remove('is-hidden-mobile');
    updateHotspotPositions();
  }

  btnCloseCard.addEventListener('click', closeInfoCard);
  if (btnExitInfo) btnExitInfo.addEventListener('click', closeInfoCard);

  btnCardPrev.addEventListener('click', () => stepLandmark(-1));
  btnCardNext.addEventListener('click', () => stepLandmark(1));

  // Escape closes non-modal info card smoothly (keep Arrow keys free for Free-Roam map movement!)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isDialogOpen()) {
      closeInfoCard();
    }
  });

  function stepLandmark(delta) {
    const currentIdx = LANDMARKS.findIndex((l) => l.id === activeStopId);
    const nextIdx =
      currentIdx === -1
        ? 0
        : (currentIdx + delta + LANDMARKS.length) % LANDMARKS.length;
    onSelectLandmark(LANDMARKS[nextIdx].id);
  }

  // =========================================================================
  // 3. Accessible Bottom Landmark Selector Carousel
  // =========================================================================
  const slideButtons = new Map();
  const markerButtons = [];
  let currentVisualIndex = 0;
  let lastSettledIndex = 0;
  let pendingSlideIndex = null;
  let scrollRaf = 0;

  allStops.forEach((stop, index) => {
    const slide = document.createElement('div');
    slide.className = 'carousel-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} از ${allStops.length}`);
    slide.dataset.markerName = `رفتن به ${stop.title}`;

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'landmark-chip';
    chip.dataset.stopId = stop.id;
    chip.setAttribute('aria-current', index === 0 ? 'true' : 'false');
    chip.innerHTML = `
      <span class="landmark-chip__swatch" style="background: ${stop.swatch};" aria-hidden="true"></span>
      <span class="landmark-chip__text">
        <span class="landmark-chip__title">${stop.title}</span>
        <span class="landmark-chip__era">${stop.era}</span>
      </span>
    `;
    chip.addEventListener('click', () => {
      if (stop.id === OVERVIEW_VIEW.id) {
        onSelectOverview();
      } else {
        onSelectLandmark(stop.id);
      }
      scrollCarouselToIndex(index);
    });

    slide.appendChild(chip);
    track.appendChild(slide);
    slideButtons.set(stop.id, chip);

    // Marker button
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.setAttribute('aria-label', `رفتن به ${stop.title}`);
    marker.setAttribute('aria-current', index === 0 ? 'true' : 'false');
    marker.addEventListener('click', () => {
      pendingSlideIndex = index;
      updateActiveMarker(index);
      scrollCarouselToIndex(index);
      if (stop.id === OVERVIEW_VIEW.id) {
        onSelectOverview();
      } else {
        onSelectLandmark(stop.id);
      }
    });
    markersNav.appendChild(marker);
    markerButtons.push(marker);
  });

  function updateActiveMarker(index) {
    if (index === currentVisualIndex && markerButtons[index]?.getAttribute('aria-current') === 'true') {
      return;
    }
    currentVisualIndex = index;
    markerButtons.forEach((btn, i) => {
      btn.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
  }

  function getNearestSlideIndex() {
    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    Array.from(track.children).forEach((slide, i) => {
      const rect = slide.getBoundingClientRect();
      const slideCenter = rect.left + rect.width / 2;
      const dist = Math.abs(slideCenter - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    });
    return bestIdx;
  }

  function scrollCarouselToIndex(index) {
    const slide = track.children[index];
    if (!slide) return;
    pendingSlideIndex = index;
    const trackRect = track.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    const delta = slideRect.left - trackRect.left - (trackRect.width - slideRect.width) / 2;
    track.scrollBy({
      left: delta,
      behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
    });
    updateActiveMarker(index);
  }

  function handleScrollSettle() {
    pendingSlideIndex = null;
    const idx = getNearestSlideIndex();
    updateActiveMarker(idx);
    if (idx !== lastSettledIndex) {
      lastSettledIndex = idx;
      const stop = allStops[idx];
      carouselStatus.textContent = `اسلاید ${idx + 1} از ${allStops.length}: ${stop.title}`;
    }
  }

  track.addEventListener('scroll', () => {
    if (pendingSlideIndex !== null) return;
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      const idx = getNearestSlideIndex();
      updateActiveMarker(idx);
    });
  }, { passive: true });

  if ('onscrollend' in window) {
    track.addEventListener('scrollend', handleScrollSettle);
  } else {
    let fallbackTimer = 0;
    track.addEventListener('scroll', () => {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(handleScrollSettle, 140);
    }, { passive: true });
  }

  // Loop Previous / Next carousel controls seamlessly across all stops
  prevBtn.addEventListener('click', () => {
    const base = pendingSlideIndex ?? currentVisualIndex;
    const targetIdx = (base - 1 + allStops.length) % allStops.length;
    const stop = allStops[targetIdx];
    scrollCarouselToIndex(targetIdx);
    if (stop.id === OVERVIEW_VIEW.id) {
      onSelectOverview();
    } else {
      onSelectLandmark(stop.id);
    }
  });

  nextBtn.addEventListener('click', () => {
    const base = pendingSlideIndex ?? currentVisualIndex;
    const targetIdx = (base + 1) % allStops.length;
    const stop = allStops[targetIdx];
    scrollCarouselToIndex(targetIdx);
    if (stop.id === OVERVIEW_VIEW.id) {
      onSelectOverview();
    } else {
      onSelectLandmark(stop.id);
    }
  });

  // =========================================================================
  // 4. Top HUD Controls, Fal-e Hafez Intention, Season, Walk Mode & Live Clock
  // =========================================================================
  function toPersianDigits(val) {
    return String(val).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  }

  function formatPersianTime(hourFloat, liveDate = null) {
    let h;
    let m;
    let s = null;
    if (liveDate instanceof Date) {
      h = liveDate.getHours();
      m = liveDate.getMinutes();
      s = liveDate.getSeconds();
    } else {
      const wrapped = ((hourFloat % 24) + 24) % 24;
      h = Math.floor(wrapped);
      m = Math.floor((wrapped - h) * 60 + 0.0001);
      if (m >= 60) {
        m = 0;
        h = (h + 1) % 24;
      }
    }
    const pad = (n) => toPersianDigits(String(n).padStart(2, '0'));
    const period =
      h < 5 ? 'نیمه‌شب' : h < 11 ? 'بامداد' : h < 16 ? 'ظهر' : h < 19 ? 'عصر' : 'شب';
    return s !== null
      ? `${pad(h)}:${pad(m)}:${pad(s)} ${period}`
      : `${pad(h)}:${pad(m)} ${period}`;
  }

  function syncWeatherBadge(weather, effectiveRain) {
    if (weatherStatusBadge && weather) {
      const text = effectiveRain && weather.code !== 'rain'
        ? '🌧️ باران'
        : `${weather.icon} ${weather.label}`;
      weatherStatusBadge.textContent = text;
    }
    if (btnRain && typeof effectiveRain === 'boolean') {
      btnRain.setAttribute('aria-pressed', String(effectiveRain));
    }
  }

  function syncLiveToggleUI(isLive) {
    if (btnLiveTime) {
      btnLiveTime.setAttribute('aria-pressed', String(Boolean(isLive)));
    }
  }

  function syncAtmosphereUI(isNight, hourVal, weather = null, effectiveRain = null, liveDate = null) {
    btnAtmosphere.setAttribute('aria-pressed', String(isNight));
    document.body.dataset.atmosphere = isNight ? 'night' : 'day';
    atmosphereLabel.textContent = isNight ? 'شبِ پرستاره' : 'بامدادِ بهاری';
    const schemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (schemeMeta) {
      schemeMeta.content = isNight ? 'dark' : 'light';
    }
    if (typeof hourVal === 'number' && sunSlider && sunTimeReadout) {
      sunSlider.value = String(hourVal);
      sunTimeReadout.textContent = formatPersianTime(hourVal, liveDate);
    }
    if (weather) {
      syncWeatherBadge(weather, effectiveRain);
    }
  }

  // Fal-e Hafez Modal Logic (2-Stage: Intention First -> Drawn Ghazal)
  let lastFalIdx = -1;
  function showFalIntentionStage() {
    if (falStageIntent) falStageIntent.hidden = false;
    if (falStageResult) falStageResult.hidden = true;
    if (falGhazalNum) falGhazalNum.textContent = 'دیوان حافظ شیرازی';
  }

  function drawRandomFal() {
    let idx = Math.floor(Math.random() * HAFEZ_FALS.length);
    if (idx === lastFalIdx) {
      idx = (idx + 1) % HAFEZ_FALS.length;
    }
    lastFalIdx = idx;
    const fal = HAFEZ_FALS[idx];
    falGhazalNum.textContent = `دیوان حافظ • ${fal.ghazalNumber}`;
    falCouplet.textContent = fal.couplet;
    falInterpretation.textContent = fal.interpretation;
    if (falStageIntent) falStageIntent.hidden = true;
    if (falStageResult) falStageResult.hidden = false;
  }

  function openFalModal() {
    showFalIntentionStage();
    if (!falDialog.open) {
      falDialog.showModal();
    }
  }

  if (btnFal) btnFal.addEventListener('click', openFalModal);
  if (btnCardFal) btnCardFal.addEventListener('click', openFalModal);
  if (btnCommitIntent) btnCommitIntent.addEventListener('click', drawRandomFal);
  if (btnResetIntent) btnResetIntent.addEventListener('click', showFalIntentionStage);
  if (btnDrawFal) btnDrawFal.addEventListener('click', drawRandomFal);
  if (btnCloseFal) btnCloseFal.addEventListener('click', () => falDialog.close());

  // Fallback light-dismiss where <dialog closedby="any"> is unsupported
  if (falDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = falDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    falDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    falDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) falDialog.close();
    });
  }

  // Season Cycle Button
  function syncSeasonUI(seasonInfo) {
    if (seasonInfo && seasonLabel) {
      seasonLabel.textContent = `فصل: ${seasonInfo.shortLabel}`;
      if (seasonInfo.weather) {
        syncWeatherBadge(seasonInfo.weather, seasonInfo.effectiveRain);
      }
      sceneAnnouncer.textContent = `فصل شیراز به ${seasonInfo.label} تغییر کرد`;
    }
  }

  if (btnSeason) {
    btnSeason.addEventListener('click', () => {
      syncSeasonUI(onCycleSeason?.());
    });
  }

  // Spring Rain Toggle
  if (btnRain) {
    btnRain.addEventListener('click', async () => {
      const res = await onToggleRain?.();
      const raining = typeof res === 'object' ? res.raining : Boolean(res);
      btnRain.setAttribute('aria-pressed', String(raining));
      if (typeof res === 'object' && res.weather) {
        syncWeatherBadge(res.weather, raining);
      }
      sceneAnnouncer.textContent = raining
        ? 'باران بهاری شیراز با صدای باران فعال شد'
        : 'باران متوقف شد';
    });
  }

  // Celebration & Fireworks Toggle
  if (btnCelebration) {
    btnCelebration.addEventListener('click', () => {
      const celebrating = onToggleCelebration?.();
      btnCelebration.setAttribute('aria-pressed', String(Boolean(celebrating)));
      sceneAnnouncer.textContent = celebrating
        ? 'جشن چراغانی و آتش‌بازی در آسمان شیراز آغاز شد'
        : 'آتش‌بازی متوقف شد';
    });
  }

  // Cultural Event Mode Toggle (Nowruz Haft-Sin & Hafezieh Poetry Night)
  if (btnEventMode) {
    btnEventMode.addEventListener('click', () => {
      const ev = onCycleEventMode?.();
      if (ev && eventModeLabel) {
        eventModeLabel.textContent = `آیین: ${ev.shortLabel}`;
        btnEventMode.setAttribute('aria-pressed', String(ev.key !== 'none'));
        sceneAnnouncer.textContent = ev.announcement;
      }
    });
  }

  const HINT_FREE_ROAM =
    'چپ‌کلیک: چرخش • راست‌کلیک: جابجایی • اسکرول: زوم • حرکت آزاد: W A S D / جهت‌ها • E/Space بالا، Q/C پایین، Shift سرعت بیشتر';
  const HINT_WALK_MOBILE =
    'روی زمین ضربه بزنید تا قدم بزنید • برای نگاه کردن صفحه را بکشید';
  const HINT_WALK_DESKTOP =
    'قدم‌زدن: W A S D یا جهت‌ها یا کلیک روی زمین • E/Space بالا، Q/C پایین، Shift دویدن • کشیدن ماوس: نگاه آزاد';
  const HINT_TOUR =
    'برای حرکت در مسیر تور اسکرول کنید یا از کارت‌های پایین استفاده کنید';

  function syncInteractionModeUI({ walk = false, tour = false } = {}) {
    document.body.dataset.walkMode = String(Boolean(walk));
    if (btnWalk) {
      btnWalk.setAttribute('aria-pressed', String(Boolean(walk)));
      walkLabel.textContent = walk ? 'خروج از قدم‌زدن' : 'قدم‌زدن';
    }
    if (btnTourMode) {
      btnTourMode.setAttribute('aria-pressed', String(Boolean(tour)));
      tourModeLabel.textContent = tour ? 'خروج از تور' : 'تور هدایت‌شده';
    }
    if (!hintText) return;
    if (walk) {
      hintText.textContent = stageWidth <= 720 ? HINT_WALK_MOBILE : HINT_WALK_DESKTOP;
    } else if (tour) {
      hintText.textContent = HINT_TOUR;
    } else {
      hintText.textContent = HINT_FREE_ROAM;
    }
  }

  // First-Person Walk Mode Button
  if (btnWalk) {
    btnWalk.addEventListener('click', () => {
      const walking = onToggleWalkMode?.();
      syncInteractionModeUI({ walk: Boolean(walking), tour: false });
      if (walking) {
        closeInfoCard();
        sceneAnnouncer.textContent = 'حالت قدم‌زدن در خیابان‌های شیراز فعال شد';
      } else {
        sceneAnnouncer.textContent = 'بازگشت به نمای گردش آزاد';
      }
    });
  }

  // Live Real-Time Clock Toggle
  if (btnLiveTime) {
    btnLiveTime.addEventListener('click', () => {
      const res = onToggleLiveTime?.();
      if (res) {
        syncLiveToggleUI(res.live);
        if (res.timeState) {
          syncAtmosphereUI(
            res.timeState.nightFactor >= 0.5,
            res.timeState.hour,
            res.timeState.weather,
            res.timeState.effectiveRain,
            res.timeState.now
          );
        }
      }
    });
  }

  // Sun Time-of-Day Continuous Slider (switches to manual scrubbing)
  if (sunSlider) {
    sunSlider.addEventListener('input', () => {
      syncLiveToggleUI(false);
      const h = parseFloat(sunSlider.value);
      if (sunTimeReadout) {
        sunTimeReadout.textContent = formatPersianTime(h);
      }
      const res = onTimeChange?.(h);
      if (res) {
        syncAtmosphereUI(
          res.nightFactor >= 0.5,
          undefined,
          res.weather,
          res.effectiveRain
        );
      }
    });
  }

  btnOverview.addEventListener('click', () => {
    onSelectOverview();
  });

  btnAtmosphere.addEventListener('click', () => {
    syncLiveToggleUI(false);
    const res = onToggleAtmosphere();
    const nextNight = typeof res === 'object' ? res.night : Boolean(res);
    syncAtmosphereUI(
      nextNight,
      nextNight ? 21.5 : 8.5,
      typeof res === 'object' ? res.weather : null,
      typeof res === 'object' ? res.effectiveRain : null
    );
    try {
      localStorage.setItem('shiraz-color-scheme', nextNight ? 'dark' : 'light');
    } catch {
      /* Ignore storage error */
    }
    sceneAnnouncer.textContent = nextNight
      ? 'فضاسازی شب پرستاره شیراز فعال شد'
      : 'فضاسازی بامداد بهاری شیراز فعال شد';
  });

  function syncAudioUI(res) {
    const isObj = res && typeof res === 'object';
    const playing = isObj ? Boolean(res.active) : Boolean(res);
    btnSound.setAttribute('aria-pressed', String(playing));
    soundIconOn.hidden = !playing;
    soundIconOff.hidden = playing;
    soundLabel.textContent = isObj && res.label ? res.label : playing ? 'قطع نوا' : 'نوای شیراز';
    if (isObj && res.announcement && sceneAnnouncer) {
      sceneAnnouncer.textContent = res.announcement;
    }
  }

  btnSound.addEventListener('click', async () => {
    syncAudioUI(await onToggleSound());
  });

  const btnMainMenu = document.getElementById('btn-main-menu');
  if (btnMainMenu) {
    btnMainMenu.addEventListener('click', () => {
      closeInfoCard();
      onOpenMainMenu?.();
    });
  }

  btnTourMode.addEventListener('click', () => {
    const active = onToggleTourMode();
    syncInteractionModeUI({ walk: false, tour: Boolean(active) });
    sceneAnnouncer.textContent = active
      ? 'حالت تور هدایت‌شده با اسکرول فعال شد'
      : 'حالت گردش آزاد در صحنه فعال شد';
  });

  function setActiveStop(stopId, { openCard = false } = {}) {
    activeStopId = stopId;

    // Update hotspot pin highlight
    hotspotButtons.forEach((btn) => {
      const targetId = btn.dataset.landmarkId;
      btn.classList.toggle('is-active', stopId !== OVERVIEW_VIEW.id && targetId === stopId);
    });

    // Update carousel chip highlight & marker
    const idx = allStops.findIndex((s) => s.id === stopId);
    allStops.forEach((stop) => {
      const chip = slideButtons.get(stop.id);
      if (chip) {
        chip.setAttribute('aria-current', stop.id === stopId ? 'true' : 'false');
      }
    });
    if (idx !== -1) {
      scrollCarouselToIndex(idx);
    }

    if (stopId === OVERVIEW_VIEW.id) {
      closeInfoCard();
      sceneAnnouncer.textContent = 'نمای کلی جزیره مینیاتوری شیراز';
      return;
    }

    const landmark = LANDMARKS.find((l) => l.id === stopId);
    if (landmark) {
      sceneAnnouncer.textContent = `نمایش ${landmark.title}`;
      if (openCard) {
        openInfoCard(landmark);
      }
    }
  }

  // Blur non-dialog buttons after pointer clicks so Spacebar free-roam never re-triggers them
  document.addEventListener('click', (e) => {
    if (e.detail <= 0) return;
    const btn = e.target.closest('button');
    if (btn && !btn.closest('dialog')) {
      btn.blur();
    }
  });

  return {
    setActiveStop,
    openInfoCard,
    closeInfoCard,
    updateHotspotPositions,
    syncAtmosphereUI,
    syncLiveToggleUI,
    syncInteractionModeUI,
    syncSeasonUI,
    syncAudioUI,
  };
}
