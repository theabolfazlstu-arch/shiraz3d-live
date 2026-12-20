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
  onToggleAutoTour = null,
  onStepAutoTour = null,
  onToggleAutoTourPause = null,
  onTogglePhotoMode = null,
  onCapturePhoto = null,
  onBuildShareUrl = null,
  onPlayFalChime = null,
  onTouchMove = null,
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
  const btnAutoTour = document.getElementById('btn-auto-tour');
  const autoTourLabel = document.getElementById('auto-tour-label');
  const btnPhotoMode = document.getElementById('btn-photo-mode');
  const photoModeBar = document.getElementById('photo-mode-bar');
  const btnCapturePhoto = document.getElementById('btn-capture-photo');
  const btnPhotoCopyLink = document.getElementById('btn-photo-copy-link');
  const btnExitPhoto = document.getElementById('btn-exit-photo');
  const btnCardShare = document.getElementById('btn-card-share');
  const cinematicBanner = document.getElementById('cinematic-banner');
  const cinematicStep = document.getElementById('cinematic-step');
  const cinematicTitle = document.getElementById('cinematic-title');
  const cinematicSub = document.getElementById('cinematic-sub');
  const btnCinematicPrev = document.getElementById('btn-cinematic-prev');
  const btnCinematicPause = document.getElementById('btn-cinematic-pause');
  const btnCinematicNext = document.getElementById('btn-cinematic-next');
  const btnCinematicStop = document.getElementById('btn-cinematic-stop');
  const discoveryBadge = document.getElementById('discovery-badge');
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
  const landmarkSearchInput = document.getElementById('landmark-search');
  const walkJoystickKnob = document.getElementById('walk-joystick-knob');
  const walkJoystickPad = document.getElementById('walk-joystick-pad');
  const hudToolbar = document.querySelector('.hud-actions[role="toolbar"]');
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
  const btnCopyFal = document.getElementById('btn-copy-fal');
  const falStageIntent = document.getElementById('fal-stage-intent');
  const falStageResult = document.getElementById('fal-stage-result');
  const falGhazalNum = document.getElementById('fal-ghazal-num');
  const falMoodBadge = document.getElementById('fal-mood-badge');
  const falIntentInput = document.getElementById('fal-intent-input');
  const falUserWish = document.getElementById('fal-user-wish');
  const falBookPage = document.getElementById('fal-book-page');
  const falCouplet = document.getElementById('fal-couplet');
  const falWitness = document.getElementById('fal-witness');
  const falInterpretation = document.getElementById('fal-interpretation');
  const falAdvice = document.getElementById('fal-advice');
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
  const btnPhotoPrev = document.getElementById('btn-photo-prev');
  const btnPhotoNext = document.getElementById('btn-photo-next');
  const cardPhotoCounter = document.getElementById('card-photo-counter');
  const cardPhotoThumbs = document.getElementById('card-photo-thumbs');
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
    if (dialog) {
      const topBound = Math.max(headerSafeBottom + 8, stageWidth <= 720 ? 68 : 96);
      const bottomBound = Math.max(topBound + 200, carouselSafeTop - 10);
      dialog.style.insetBlockStart = `${topBound}px`;
      dialog.style.insetBlockEnd = 'auto';
      dialog.style.maxBlockSize = `${Math.max(200, bottomBound - topBound)}px`;
    }
    if (cinematicBanner) {
      cinematicBanner.style.insetBlockStart = `${headerSafeBottom + 8}px`;
    }
    hotspotLayer.classList.toggle('is-hidden-mobile', stageWidth <= 720 && isDialogOpen());
  }

  requestAnimationFrame(syncHudViewportBounds);
  document.fonts?.ready?.then(syncHudViewportBounds);
  window.addEventListener('resize', () => {
    syncHudViewportBounds();
    requestAnimationFrame(syncHudViewportBounds);
  });
  window.visualViewport?.addEventListener('resize', () => {
    syncHudViewportBounds();
    updateHotspotPositions();
  });

  let hoveredPinId = null;
  let pressedPin = null;
  let lastPinTriggerAt = 0;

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

    let suppressPinClick = false;
    const triggerPin = () => {
      const now = performance.now();
      if (now - lastPinTriggerAt < 260) return;
      lastPinTriggerAt = now;
      onClick();
    };

    btn.addEventListener('pointerenter', () => {
      hoveredPinId = id;
    });
    btn.addEventListener('pointerleave', () => {
      if (hoveredPinId === id) hoveredPinId = null;
    });
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      suppressPinClick = false;
      hoveredPinId = id;
      pressedPin = { id, x: e.clientX, y: e.clientY };
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        /* Ignore pointer capture errors */
      }
    });
    btn.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      const match = pressedPin && pressedPin.id === id;
      const dist = match ? Math.hypot(e.clientX - pressedPin.x, e.clientY - pressedPin.y) : 999;
      if (match) pressedPin = null;
      try {
        if (btn.hasPointerCapture(e.pointerId)) {
          btn.releasePointerCapture(e.pointerId);
        }
      } catch {
        /* Ignore pointer release errors */
      }
      suppressPinClick = true;
      if (match && dist <= 18) {
        triggerPin();
      }
    });
    btn.addEventListener('pointercancel', () => {
      if (pressedPin?.id === id) pressedPin = null;
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Ignore synthetic click after pointer drag, while keeping keyboard/a11y activation
      if (suppressPinClick && e.detail > 0) {
        suppressPinClick = false;
        return;
      }
      suppressPinClick = false;
      triggerPin();
      if (e.detail > 0) btn.blur();
    });

    hotspotLayer.appendChild(btn);
    hotspotButtons.set(id, btn);
    pinPosCache.set(id, { x: -9999, y: -9999, scale: 1, occluded: false });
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
      title: 'میدان شمسه',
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
    if (isPhotoMode || document.body.dataset.menuOpen === 'true') return;
    const width = stageWidth;
    const height = stageHeight;
    const isMobile = width <= 720;
    const padX = isMobile ? Math.max(52, width * 0.14) : Math.min(88, width * 0.14);
    const minY = Math.max(isMobile ? 96 : 124, headerSafeBottom + 24);
    const maxY = Math.max(minY + 40, Math.min(height - 118, carouselSafeTop - 10));
    const dialogOpen = isDialogOpen();
    const vvScale = window.visualViewport?.scale > 1.01 ? Math.min(3, window.visualViewport.scale) : 1;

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

      const camDist = tempVec.copy(worldAnchor).distanceTo(camera.position);
      if (isSub && camDist > 88) {
        if (!cache.occluded) {
          btn.classList.add('is-occluded');
          cache.occluded = true;
        }
        continue;
      }

      tempVec.project(camera);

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

      const nearDist = isMobile ? 16 : 20;
      const farDist = isMobile ? 88 : 112;
      const minPinScale = isMobile ? 0.68 : 0.72;
      const distT = Math.max(0, Math.min(1, (camDist - nearDist) / (farDist - nearDist)));
      let pinScale = (1 - distT * (1 - minPinScale)) * (isMobile ? 0.94 : 1);
      if (vvScale > 1) {
        pinScale /= vvScale;
      }
      pinScale = Math.round(Math.max(0.45, Math.min(1.02, pinScale)) * 100) / 100;

      visiblePinPool.push({
        id,
        btn,
        cache,
        isSub,
        scale: pinScale,
        x: Math.max(padX, Math.min(width - padX, x)),
        y: Math.max(minY, Math.min(maxY, y)),
      });
    }

    // Light 2D collision de-overlapping scaled to current pin size so neighboring labels stay readable
    if (visiblePinPool.length > 1) {
      visiblePinPool.sort((a, b) => a.y - b.y);
      const baseDx = isMobile ? 94 : 116;
      const baseDy = isMobile ? 30 : 34;
      for (let i = 0; i < visiblePinPool.length; i++) {
        for (let j = i + 1; j < visiblePinPool.length; j++) {
          const a = visiblePinPool[i];
          const b = visiblePinPool[j];
          const avgScale = (a.scale + b.scale) * 0.5;
          const minDx = baseDx * avgScale;
          const minDy = baseDy * avgScale;
          if (Math.abs(a.x - b.x) < minDx && b.y - a.y < minDy) {
            b.y = Math.min(maxY, a.y + minDy);
          }
        }
      }
      for (let i = visiblePinPool.length - 1; i >= 0; i--) {
        for (let j = i - 1; j >= 0; j--) {
          const b = visiblePinPool[i];
          const a = visiblePinPool[j];
          const avgScale = (a.scale + b.scale) * 0.5;
          const minDx = baseDx * avgScale;
          const minDy = baseDy * avgScale;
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
      // Keep an actively hovered/pressed pin anchored in place so taps never miss mid-orbit
      if (p.id === hoveredPinId || pressedPin?.id === p.id) {
        continue;
      }
      if (
        Math.abs(clampedX - p.cache.x) > 0.25 ||
        Math.abs(clampedY - p.cache.y) > 0.25 ||
        Math.abs(p.scale - p.cache.scale) > 0.015
      ) {
        p.cache.x = clampedX;
        p.cache.y = clampedY;
        p.cache.scale = p.scale;
        p.btn.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) scale(${p.scale}) translate(-50%, -100%)`;
      }
    }
  }

  // =========================================================================
  // 2. Glassmorphism Non-Modal Info Card (<dialog>)
  // =========================================================================
  function isDialogOpen() {
    return dialog.hasAttribute('open');
  }

  let activePhotos = [];
  let activePhotoIdx = 0;
  let activeLandmarkTitle = '';

  function renderGalleryPhoto(idx) {
    if (!activePhotos.length) {
      cardPhoto.hidden = true;
      cardArtwork.hidden = false;
      return;
    }
    activePhotoIdx = (idx + activePhotos.length) % activePhotos.length;
    const item = activePhotos[activePhotoIdx];
    cardPhoto.onerror = () => {
      cardPhoto.hidden = true;
      cardArtwork.hidden = false;
    };
    cardPhoto.onload = () => {
      cardArtwork.hidden = true;
      cardPhoto.hidden = false;
    };
    cardPhoto.alt = `${activeLandmarkTitle} — تصویر ${toPersianDigits(activePhotoIdx + 1)}`;
    cardPhoto.hidden = false;
    cardArtwork.hidden = true;
    if (cardPhoto.getAttribute('src') !== item.src) {
      cardPhoto.src = item.src;
    }
    if (item.caption) {
      cardCaption.textContent = item.caption;
    }
    if (cardPhotoCounter) {
      cardPhotoCounter.hidden = activePhotos.length <= 1;
      cardPhotoCounter.textContent = `${toPersianDigits(activePhotoIdx + 1)} از ${toPersianDigits(activePhotos.length)}`;
    }
    if (cardPhotoThumbs) {
      Array.from(cardPhotoThumbs.children).forEach((btn, i) => {
        const selected = i === activePhotoIdx;
        btn.setAttribute('aria-selected', String(selected));
        btn.tabIndex = selected ? 0 : -1;
      });
    }
  }

  if (btnPhotoPrev) {
    btnPhotoPrev.addEventListener('click', () => renderGalleryPhoto(activePhotoIdx - 1));
  }
  if (btnPhotoNext) {
    btnPhotoNext.addEventListener('click', () => renderGalleryPhoto(activePhotoIdx + 1));
  }
  if (cardPhotoThumbs) {
    cardPhotoThumbs.addEventListener('keydown', (e) => {
      if (activePhotos.length <= 1) return;
      let nextIdx = null;
      if (e.key === 'ArrowLeft') nextIdx = (activePhotoIdx + 1) % activePhotos.length;
      else if (e.key === 'ArrowRight') nextIdx = (activePhotoIdx - 1 + activePhotos.length) % activePhotos.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = activePhotos.length - 1;
      if (nextIdx === null) return;
      e.preventDefault();
      renderGalleryPhoto(nextIdx);
      cardPhotoThumbs.children[nextIdx]?.focus?.({ preventScroll: true });
    });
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

    // Build 2-3 photo architectural gallery with SVG architectural fallback
    activeLandmarkTitle = landmark.title;
    cardArtwork.innerHTML = landmark.svgArtwork;
    const rawList =
      Array.isArray(landmark.photos) && landmark.photos.length
        ? landmark.photos
        : [landmark.photo || `./assets/landmarks/${landmark.id}.jpg`];
    activePhotos = rawList.map((entry, idx) =>
      typeof entry === 'string'
        ? {
            src: entry,
            caption: idx === 0 ? landmark.caption : `${landmark.title} — نمای ${toPersianDigits(idx + 1)}`,
          }
        : {
            src: entry.src,
            caption: entry.caption || landmark.caption,
          }
    );

    const hasMulti = activePhotos.length > 1;
    if (btnPhotoPrev) btnPhotoPrev.hidden = !hasMulti;
    if (btnPhotoNext) btnPhotoNext.hidden = !hasMulti;
    if (cardPhotoThumbs) {
      cardPhotoThumbs.innerHTML = '';
      cardPhotoThumbs.hidden = !hasMulti;
      if (hasMulti) {
        activePhotos.forEach((pItem, idx) => {
          const thumbBtn = document.createElement('button');
          thumbBtn.type = 'button';
          thumbBtn.className = 'gallery-thumb-btn';
          thumbBtn.setAttribute('role', 'tab');
          thumbBtn.setAttribute('aria-selected', String(idx === 0));
          thumbBtn.setAttribute('aria-label', `مشاهده تصویر ${toPersianDigits(idx + 1)} ${landmark.title}`);
          const thumbImg = document.createElement('img');
          thumbImg.src = pItem.src;
          thumbImg.alt = '';
          thumbImg.loading = 'eager';
          thumbImg.decoding = 'async';
          thumbBtn.appendChild(thumbImg);
          thumbBtn.addEventListener('click', () => renderGalleryPhoto(idx));
          cardPhotoThumbs.appendChild(thumbBtn);
        });
      }
    }

    renderGalleryPhoto(0);

    if (!isDialogOpen()) {
      dialog.show();
    }
    dialog.scrollTop = 0;
    syncHudViewportBounds();
    requestAnimationFrame(syncHudViewportBounds);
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

  function getVisibleStopIndices() {
    const indices = [];
    for (let i = 0; i < track.children.length; i++) {
      if (!track.children[i].hidden) indices.push(i);
    }
    return indices;
  }

  function getNearestSlideIndex() {
    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    Array.from(track.children).forEach((slide, i) => {
      if (slide.hidden) return;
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

  // Loop Previous / Next carousel controls seamlessly across visible filtered stops
  prevBtn.addEventListener('click', () => {
    const visible = getVisibleStopIndices();
    if (!visible.length) return;
    const base = pendingSlideIndex ?? currentVisualIndex;
    const pos = visible.indexOf(base);
    const targetIdx = pos === -1 ? visible[visible.length - 1] : visible[(pos - 1 + visible.length) % visible.length];
    const stop = allStops[targetIdx];
    scrollCarouselToIndex(targetIdx);
    if (stop.id === OVERVIEW_VIEW.id) {
      onSelectOverview();
    } else {
      onSelectLandmark(stop.id);
    }
  });

  nextBtn.addEventListener('click', () => {
    const visible = getVisibleStopIndices();
    if (!visible.length) return;
    const base = pendingSlideIndex ?? currentVisualIndex;
    const pos = visible.indexOf(base);
    const targetIdx = pos === -1 ? visible[0] : visible[(pos + 1) % visible.length];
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

  // Fal-e Hafez Modal Logic (2-Stage Authentic Divan Opening Ritual)
  let lastFalIdx = -1;
  let activeFal = null;
  function showFalIntentionStage() {
    if (falStageIntent) falStageIntent.hidden = false;
    if (falStageResult) falStageResult.hidden = true;
    if (falMoodBadge) falMoodBadge.hidden = true;
    if (falGhazalNum) falGhazalNum.textContent = 'دیوان حافظ شیرازی';
  }

  function drawRandomFal() {
    let idx = Math.floor(Math.random() * HAFEZ_FALS.length);
    if (idx === lastFalIdx) {
      idx = (idx + 1) % HAFEZ_FALS.length;
    }
    lastFalIdx = idx;
    const fal = HAFEZ_FALS[idx];
    activeFal = fal;

    falGhazalNum.textContent = `دیوان حافظ • ${fal.ghazalNumber}${fal.pageNumber ? ` (${fal.pageNumber})` : ''}`;
    if (falMoodBadge && fal.mood) {
      falMoodBadge.textContent = fal.mood;
      falMoodBadge.hidden = false;
    }
    if (falUserWish) {
      const wish = falIntentInput?.value?.trim();
      if (wish) {
        falUserWish.textContent = `نیت شما: «${wish}»`;
        falUserWish.hidden = false;
      } else {
        falUserWish.hidden = true;
      }
    }
    falCouplet.textContent = fal.couplet;
    if (falWitness) {
      falWitness.textContent = fal.witnessCouplet || '';
    }
    falInterpretation.textContent = fal.interpretation;
    if (falAdvice) {
      falAdvice.textContent = fal.advice ? `✦ پیام حافظ: ${fal.advice}` : '';
    }
    if (falStageIntent) falStageIntent.hidden = true;
    if (falStageResult) falStageResult.hidden = false;
    if (falBookPage) {
      falBookPage.classList.remove('is-flipping');
      void falBookPage.offsetWidth;
      falBookPage.classList.add('is-flipping');
    }
    onPlayFalChime?.();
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
  if (btnCopyFal) {
    btnCopyFal.addEventListener('click', async () => {
      if (!activeFal) return;
      const text = [
        `${activeFal.ghazalNumber} (${activeFal.mood || ''})`,
        activeFal.couplet,
        `شاهد فال: ${activeFal.witnessCouplet || ''}`,
        `تفسیر: ${activeFal.interpretation}`,
        `توصیه: ${activeFal.advice || ''}`,
      ].join('\n\n');
      let copied = false;
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch {
          copied = false;
        }
      }
      if (!copied) copied = legacyCopyText(text, falDialog);
      const labelSpan = btnCopyFal.querySelector('span');
      if (labelSpan) {
        labelSpan.textContent = copied ? 'کپی شد ✓' : 'کپی نشد';
        window.setTimeout(() => {
          labelSpan.textContent = 'کپی متن فال';
        }, 2000);
      }
    });
  }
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

    // Track visited landmarks
    if (stopId !== OVERVIEW_VIEW.id) {
      markLandmarkVisited(stopId);
    }

    // Update carousel chip highlight & marker
    const idx = allStops.findIndex((s) => s.id === stopId);
    allStops.forEach((stop) => {
      const chip = slideButtons.get(stop.id);
      if (chip) {
        chip.setAttribute('aria-current', stop.id === stopId ? 'true' : 'false');
      }
    });
    if (idx !== -1 && track.children[idx] && !track.children[idx].hidden) {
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

  // =========================================================================
  // 5. Toolbar Roving Tabindex Fallback, Discovery Filter, Photo, Auto-Tour, Copy Link & Multi-Touch Joystick
  // =========================================================================
  if (hudToolbar && !('focusGroup' in HTMLElement.prototype)) {
    const items = Array.from(hudToolbar.querySelectorAll('button'));
    items.forEach((b, i) => {
      b.tabIndex = i === 0 ? 0 : -1;
    });
    hudToolbar.addEventListener('focusin', ({ target }) => {
      if (items.includes(target)) {
        items.forEach((b) => {
          b.tabIndex = b === target ? 0 : -1;
        });
      }
    });
    hudToolbar.addEventListener('keydown', (e) => {
      const curIdx = items.indexOf(document.activeElement);
      if (curIdx === -1) return;
      const rtl = getComputedStyle(hudToolbar).direction === 'rtl';
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (curIdx + (rtl ? -1 : 1) + items.length) % items.length;
      else if (e.key === 'ArrowLeft') nextIdx = (curIdx + (rtl ? 1 : -1) + items.length) % items.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = items.length - 1;
      if (nextIdx !== -1) {
        e.preventDefault();
        items[nextIdx].focus();
      }
    });
  }

  // Visited Landmark Discovery Tracker
  const visitedIds = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem('shiraz-visited-landmarks') || '[]');
    if (Array.isArray(saved)) {
      saved.forEach((id) => {
        if (LANDMARKS.some((l) => l.id === id)) visitedIds.add(id);
      });
    }
  } catch {
    /* Ignore storage errors */
  }

  function updateDiscoveryBadge() {
    if (discoveryBadge) {
      discoveryBadge.textContent = `✦ کشف‌شده: ${toPersianDigits(visitedIds.size)} از ${toPersianDigits(LANDMARKS.length)}`;
    }
  }

  function markLandmarkVisited(id) {
    if (!LANDMARKS.some((l) => l.id === id)) return;
    if (!visitedIds.has(id)) {
      visitedIds.add(id);
      try {
        localStorage.setItem('shiraz-visited-landmarks', JSON.stringify([...visitedIds]));
      } catch {
        /* Ignore storage errors */
      }
      updateDiscoveryBadge();
    }
    slideButtons.get(id)?.classList.add('is-visited');
  }

  visitedIds.forEach((id) => {
    slideButtons.get(id)?.classList.add('is-visited');
  });
  updateDiscoveryBadge();

  // Carousel Category Filter & Live Search
  let activeCategory = 'all';
  let searchQuery = '';

  function normalizeFa(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .trim();
  }

  function applyCarouselFilter() {
    const q = normalizeFa(searchQuery);
    let visibleCount = 0;
    allStops.forEach((stop, i) => {
      const slide = track.children[i];
      const marker = markerButtons[i];
      let show = true;
      if (stop.id === OVERVIEW_VIEW.id) {
        show = activeCategory === 'all' && (!q || normalizeFa(stop.title).includes(q));
      } else {
        const catOk = activeCategory === 'all' || stop.category === activeCategory;
        const textOk =
          !q ||
          normalizeFa(stop.title).includes(q) ||
          normalizeFa(stop.subtitle).includes(q) ||
          normalizeFa(stop.era).includes(q);
        show = catOk && textOk;
      }
      if (slide) slide.hidden = !show;
      if (marker) marker.hidden = !show;
      if (show) visibleCount++;
    });
    if (carouselStatus) {
      carouselStatus.textContent = `${toPersianDigits(visibleCount)} مورد نمایش داده می‌شود`;
    }
    requestAnimationFrame(syncHudViewportBounds);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category || 'all';
      filterButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      applyCarouselFilter();
    });
  });

  if (landmarkSearchInput) {
    landmarkSearchInput.addEventListener('input', () => {
      searchQuery = landmarkSearchInput.value;
      applyCarouselFilter();
    });
  }

  // Copy Deep-Link Helper (modern-web-guidance copy-button pattern)
  const copyTimers = new WeakMap();
  let lastCopyAnnouncement = '';

  function legacyCopyText(text, customHost = null) {
    const prevFocus = document.activeElement;
    const host = customHost || (isDialogOpen() ? dialog : document.body);
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;inset-inline-start:0;font-size:16px;opacity:0';
    host.append(field);
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      prevFocus?.focus?.({ preventScroll: true });
    }
  }

  function reportCopyStatus(button, ok) {
    const tip = button.nextElementSibling;
    window.clearTimeout(copyTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    let msg = ok ? 'کپی شد' : 'کپی نشد';
    if (msg === lastCopyAnnouncement) msg += '\u00A0';
    lastCopyAnnouncement = msg;
    if (tip) tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => {
      if (tip) tip.textContent = msg;
    });
    copyTimers.set(
      button,
      window.setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        if (tip) tip.textContent = '';
      }, 2200)
    );
  }

  async function handleCopyShareLink(button) {
    const url = onBuildShareUrl?.(activeStopId) || window.location.href;
    let copied = false;
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      copied = legacyCopyText(url);
    }
    if (!copied && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title, url });
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      try {
        window.prompt('لینک مستقیم را کپی کنید:', url);
      } catch {
        /* Ignore prompt block */
      }
    }
    reportCopyStatus(button, copied);
  }

  if (btnCardShare) {
    btnCardShare.addEventListener('click', () => handleCopyShareLink(btnCardShare));
  }
  if (btnPhotoCopyLink) {
    btnPhotoCopyLink.addEventListener('click', () => handleCopyShareLink(btnPhotoCopyLink));
  }

  // Photo / Postcard Mode
  let isPhotoMode = false;
  function setPhotoMode(enabled) {
    isPhotoMode = Boolean(enabled);
    document.body.dataset.photoMode = String(isPhotoMode);
    if (photoModeBar) photoModeBar.hidden = !isPhotoMode;
    if (btnPhotoMode) btnPhotoMode.setAttribute('aria-pressed', String(isPhotoMode));
    if (isPhotoMode) {
      closeInfoCard();
      sceneAnnouncer.textContent = 'حالت عکاسی فعال شد؛ برای خروج کلید H را بزنید';
    } else {
      sceneAnnouncer.textContent = 'منوها دوباره نمایش داده شدند';
      updateHotspotPositions();
    }
    onTogglePhotoMode?.(isPhotoMode);
  }

  if (btnPhotoMode) btnPhotoMode.addEventListener('click', () => setPhotoMode(!isPhotoMode));
  if (btnExitPhoto) btnExitPhoto.addEventListener('click', () => setPhotoMode(false));
  if (btnCapturePhoto) {
    btnCapturePhoto.addEventListener('click', () => {
      onCapturePhoto?.(activeStopId);
      sceneAnnouncer.textContent = 'تصویر با کیفیت بالا ذخیره شد';
    });
  }

  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.menuOpen === 'true') return;
    if (e.target.closest('input, textarea, select, dialog[open]:modal')) return;
    if (e.key.toLowerCase() === 'h' || e.code === 'KeyH') {
      setPhotoMode(!isPhotoMode);
    } else if (e.key === 'Escape' && isPhotoMode) {
      setPhotoMode(false);
    }
  });

  // Cinematic Auto-Tour Controls
  function syncAutoTourUI({ active = false, paused = false, landmark = null, stepIndex = 0, total = 15 } = {}) {
    if (btnAutoTour) {
      btnAutoTour.setAttribute('aria-pressed', String(active));
    }
    if (autoTourLabel) {
      autoTourLabel.textContent = active ? 'توقف پخش' : 'پخش خودکار';
    }
    if (cinematicBanner) {
      cinematicBanner.hidden = !active;
      if (active) syncHudViewportBounds();
    }
    if (active && landmark) {
      if (cinematicStep) {
        cinematicStep.textContent = `${toPersianDigits(stepIndex + 1)} از ${toPersianDigits(total)}`;
      }
      if (cinematicTitle) cinematicTitle.textContent = landmark.title;
      if (cinematicSub) cinematicSub.textContent = landmark.subtitle;
    }
    if (btnCinematicPause) {
      btnCinematicPause.textContent = paused ? 'ادامه' : 'مکث';
    }
  }

  if (btnAutoTour) {
    btnAutoTour.addEventListener('click', () => onToggleAutoTour?.());
  }
  if (btnCinematicPause) {
    btnCinematicPause.addEventListener('click', () => onToggleAutoTourPause?.());
  }
  if (btnCinematicPrev) {
    btnCinematicPrev.addEventListener('click', () => onStepAutoTour?.(-1));
  }
  if (btnCinematicNext) {
    btnCinematicNext.addEventListener('click', () => onStepAutoTour?.(1));
  }
  if (btnCinematicStop) {
    btnCinematicStop.addEventListener('click', () => onToggleAutoTour?.());
  }

  // Virtual Touch Joystick for Walk Mode (Independent Multi-Touch Pointer Capture + Simultaneous Camera Look)
  if (walkJoystickKnob && walkJoystickPad) {
    let joyMoveX = 0;
    let joyMoveY = 0;
    let joyElev = 0;
    let stickPointerId = null;
    const maxRadius = 32;

    const emitJoystick = () => {
      onTouchMove?.(joyMoveX, joyMoveY, joyElev);
    };

    const resetJoystickStick = (e) => {
      if (e && stickPointerId !== null && e.pointerId !== undefined && e.pointerId !== stickPointerId) return;
      stickPointerId = null;
      joyMoveX = 0;
      joyMoveY = 0;
      walkJoystickKnob.classList.remove('dragging');
      walkJoystickKnob.style.transform = '';
      emitJoystick();
    };

    const updateStickFromPointer = (clientX, clientY) => {
      const rect = walkJoystickPad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        const ratio = maxRadius / dist;
        dx *= ratio;
        dy *= ratio;
      }
      walkJoystickKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      joyMoveX = dx / maxRadius;
      joyMoveY = -dy / maxRadius;
      emitJoystick();
    };

    const startStickCapture = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('.joystick-nudge')) return;
      if (stickPointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      stickPointerId = e.pointerId;
      walkJoystickKnob.classList.add('dragging');
      try {
        walkJoystickKnob.setPointerCapture(e.pointerId);
      } catch {
        /* Fallback to pad capture if needed */
      }
      updateStickFromPointer(e.clientX, e.clientY);
    };

    walkJoystickKnob.addEventListener('pointerdown', startStickCapture);
    walkJoystickPad.addEventListener('pointerdown', startStickCapture);

    walkJoystickKnob.addEventListener('pointermove', (e) => {
      if (e.pointerId !== stickPointerId) return;
      e.stopPropagation();
      updateStickFromPointer(e.clientX, e.clientY);
    });

    walkJoystickKnob.addEventListener('pointerup', resetJoystickStick);
    walkJoystickKnob.addEventListener('lostpointercapture', resetJoystickStick);
    walkJoystickKnob.addEventListener('pointercancel', resetJoystickStick);

    walkJoystickPad.querySelectorAll('.joystick-nudge').forEach((btn) => {
      const mx = Number(btn.dataset.moveX) || 0;
      const my = Number(btn.dataset.moveY) || 0;
      let btnPointerId = null;
      const startNudge = (e) => {
        e.preventDefault();
        e.stopPropagation();
        btnPointerId = e.pointerId;
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          /* Ignore capture errors */
        }
        joyMoveX = mx;
        joyMoveY = my;
        emitJoystick();
      };
      const stopNudge = (e) => {
        if (btnPointerId !== null && e.pointerId !== btnPointerId) return;
        btnPointerId = null;
        joyMoveX = 0;
        joyMoveY = 0;
        emitJoystick();
      };
      btn.addEventListener('pointerdown', startNudge);
      btn.addEventListener('pointerup', stopNudge);
      btn.addEventListener('lostpointercapture', stopNudge);
      btn.addEventListener('pointercancel', stopNudge);
    });

    document.querySelectorAll('.walk-elev-btn').forEach((btn) => {
      const evDir = Number(btn.dataset.elev) || 0;
      let elevPointerId = null;
      const startElev = (e) => {
        e.preventDefault();
        e.stopPropagation();
        elevPointerId = e.pointerId;
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          /* Ignore capture errors */
        }
        joyElev = evDir;
        emitJoystick();
      };
      const stopElev = (e) => {
        if (elevPointerId !== null && e.pointerId !== elevPointerId) return;
        elevPointerId = null;
        joyElev = 0;
        emitJoystick();
      };
      btn.addEventListener('pointerdown', startElev);
      btn.addEventListener('pointerup', stopElev);
      btn.addEventListener('lostpointercapture', stopElev);
      btn.addEventListener('pointercancel', stopElev);
    });
  }

  // Mobile Hamburger Navigation Drawer (Sidebar/Bar on >720px, Top-Layer Swipeable Drawer on <=720px)
  const btnMobileDrawer = document.getElementById('btn-mobile-drawer');
  const btnMobileDrawerClose = document.getElementById('btn-mobile-drawer-close');
  const hudDrawer = document.getElementById('hud-tools-drawer');
  const drawerScroller = hudDrawer?.querySelector('.hud-drawer__scroller');
  const drawerSheet = hudDrawer?.querySelector('.hud-drawer__sheet');
  const drawerTimeSlot = document.getElementById('drawer-time-slot');
  const topSubHud = document.getElementById('top-sub-hud');
  const timePill = document.getElementById('time-pill');
  const drawerInertTargets = [
    document.getElementById('scene-stage'),
    document.getElementById('hotspot-layer'),
    document.getElementById('corner-clock'),
    document.getElementById('landmark-carousel'),
    document.getElementById('walk-joystick'),
    document.getElementById('cinematic-banner'),
    document.getElementById('photo-mode-bar'),
    document.querySelector('.hud-brand-group'),
    topSubHud,
  ].filter(Boolean);

  const mobileDrawerMq = window.matchMedia('(max-width: 720px)');
  let drawerPhase = 'closed'; // 'closed' | 'opening' | 'open' | 'closing'
  let drawerOpenSession = 0;
  let cachedSheetWidth = 0;
  let animReleaseTimer = 0;
  let drawerSafetyTimer = 0;
  let backdropRafId = 0;
  let lastBackdropStr = '';

  function setBackgroundInert(inertVal) {
    drawerInertTargets.forEach((el) => {
      el.inert = inertVal;
    });
  }

  function isDrawerMotionReduced() {
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.body.dataset.reducedMotion === 'true'
    );
  }

  function markDrawerAnimating(durationMs) {
    window.clearTimeout(animReleaseTimer);
    if (durationMs <= 0) {
      delete document.body.dataset.drawerAnimating;
      return;
    }
    document.body.dataset.drawerAnimating = 'true';
    animReleaseTimer = window.setTimeout(() => {
      delete document.body.dataset.drawerAnimating;
    }, durationMs);
  }

  function unlockDrawerSliderScroll() {
    if (drawerScroller && drawerScroller.style.overflowX) {
      drawerScroller.style.overflowX = '';
    }
  }

  function onMobileDrawerClosed({ skipFocus = false } = {}) {
    window.clearTimeout(drawerSafetyTimer);
    if (drawerPhase === 'closed' && !hudDrawer?.hasAttribute('aria-modal')) return;
    drawerOpenSession += 1;
    drawerPhase = 'closed';
    unlockDrawerSliderScroll();
    hudDrawer?.classList.remove('is-pre-snap', 'is-entering');
    delete document.body.dataset.drawerOpen;
    delete document.body.dataset.drawerAnimating;
    window.clearTimeout(animReleaseTimer);
    if (!CSS.supports('animation-timeline: scroll()')) {
      hudDrawer?.style.setProperty('--drawer-backdrop', '0');
      lastBackdropStr = '0';
    }

    if (hudDrawer?.matches(':popover-open')) {
      hudDrawer.hidePopover();
    }
    setBackgroundInert(false);
    hudDrawer?.removeAttribute('aria-modal');
    btnMobileDrawer?.setAttribute('aria-expanded', 'false');

    const modalOrMenuActive =
      isDialogOpen() ||
      Boolean(falDialog?.open) ||
      document.body.dataset.menuOpen === 'true' ||
      isPhotoMode;
    if (!skipFocus && !modalOrMenuActive) {
      btnMobileDrawer?.focus({ preventScroll: true });
    }
    syncHudViewportBounds();
    updateHotspotPositions();
  }

  async function openMobileDrawer() {
    if (!hudDrawer || !drawerScroller || !drawerSheet || !mobileDrawerMq.matches) return;
    if (drawerPhase === 'opening' || drawerPhase === 'open') return;

    const sessionId = ++drawerOpenSession;
    window.clearTimeout(drawerSafetyTimer);
    drawerPhase = 'opening';
    document.body.dataset.drawerOpen = 'true';

    const reducedMotion = isDrawerMotionReduced();
    markDrawerAnimating(reducedMotion ? 0 : 420);

    if (!hudDrawer.hasAttribute('popover')) {
      hudDrawer.setAttribute('popover', 'manual');
      hudDrawer.setAttribute('role', 'dialog');
      hudDrawer.setAttribute('aria-label', 'منوی ابزارهای شیراز');
    }

    const needsInitialFallback = !CSS.supports('scroll-initial-target', 'nearest');
    if (needsInitialFallback) {
      hudDrawer.classList.add('is-pre-snap');
    }
    hudDrawer.classList.remove('is-entering');

    if (!hudDrawer.matches(':popover-open')) {
      hudDrawer.showPopover();
    }
    setBackgroundInert(true);
    hudDrawer.setAttribute('aria-modal', 'true');
    btnMobileDrawer?.setAttribute('aria-expanded', 'true');

    cachedSheetWidth = Math.max(1, drawerSheet.offsetWidth || Math.round(window.innerWidth * 0.84));
    const closedScrollLeft = Math.max(
      cachedSheetWidth,
      drawerScroller.scrollWidth - drawerScroller.clientWidth
    );

    if (needsInitialFallback) {
      drawerScroller.scrollTo({ left: closedScrollLeft, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (sessionId !== drawerOpenSession || drawerPhase !== 'opening') {
        hudDrawer.classList.remove('is-pre-snap');
        return;
      }
      hudDrawer.classList.remove('is-pre-snap');
    } else {
      await new Promise((r) => requestAnimationFrame(r));
      if (sessionId !== drawerOpenSession || drawerPhase !== 'opening') return;
    }

    if (!reducedMotion) {
      hudDrawer.classList.add('is-entering');
    }
    drawerScroller.scrollTo({ left: 0, behavior: reducedMotion ? 'instant' : 'auto' });

    if (reducedMotion) {
      drawerPhase = 'open';
      markDrawerAnimating(0);
      btnMobileDrawerClose?.focus({ preventScroll: true });
      return;
    }

    drawerSafetyTimer = window.setTimeout(() => {
      if (sessionId === drawerOpenSession && drawerPhase === 'opening') {
        drawerPhase = 'open';
        btnMobileDrawerClose?.focus({ preventScroll: true });
      }
    }, 440);
  }

  function closeMobileDrawer({ instant = false } = {}) {
    if (!hudDrawer || !drawerScroller || !drawerSheet) return;
    if (drawerPhase === 'closed' || drawerPhase === 'closing') return;

    drawerOpenSession += 1;
    window.clearTimeout(drawerSafetyTimer);
    drawerPhase = 'closing';
    unlockDrawerSliderScroll();
    hudDrawer.classList.remove('is-pre-snap', 'is-entering');

    const reducedMotion = instant || isDrawerMotionReduced();
    markDrawerAnimating(reducedMotion ? 0 : 380);

    cachedSheetWidth = Math.max(1, cachedSheetWidth || drawerSheet.offsetWidth || 320);
    const closedScrollLeft = Math.max(
      cachedSheetWidth,
      drawerScroller.scrollWidth - drawerScroller.clientWidth
    );

    if (reducedMotion || drawerScroller.scrollLeft >= closedScrollLeft - 4) {
      onMobileDrawerClosed({ skipFocus: instant });
      return;
    }

    drawerScroller.scrollTo({ left: closedScrollLeft, behavior: 'auto' });
    drawerSafetyTimer = window.setTimeout(() => {
      if (drawerPhase === 'closing' && drawerScroller.scrollLeft >= cachedSheetWidth - 6) {
        onMobileDrawerClosed();
      }
    }, 520);
  }

  function syncMobileDrawerMode() {
    if (!hudDrawer) return;
    if (mobileDrawerMq.matches) {
      hudDrawer.setAttribute('role', 'dialog');
      hudDrawer.setAttribute('popover', 'manual');
      hudDrawer.setAttribute('aria-label', 'منوی ابزارهای شیراز');
      if (drawerTimeSlot && timePill && !drawerTimeSlot.contains(timePill)) {
        drawerTimeSlot.appendChild(timePill);
      }
      if (drawerSheet && hudDrawer.matches(':popover-open')) {
        cachedSheetWidth = Math.max(1, drawerSheet.offsetWidth);
      }
    } else {
      if (drawerPhase !== 'closed' || hudDrawer.hasAttribute('aria-modal') || hudDrawer.matches(':popover-open')) {
        onMobileDrawerClosed({ skipFocus: true });
      }
      hudDrawer.removeAttribute('popover');
      hudDrawer.removeAttribute('role');
      hudDrawer.removeAttribute('aria-label');
      if (topSubHud && timePill && !topSubHud.contains(timePill)) {
        topSubHud.prepend(timePill);
      }
    }
    requestAnimationFrame(syncHudViewportBounds);
  }

  if (hudDrawer && drawerScroller && drawerSheet) {
    const visibleThreshold = Math.min(0.05, 1 / Math.max(320, window.innerWidth));
    const drawerObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (drawerPhase !== 'opening' && drawerPhase !== 'closed' && entry.intersectionRatio < visibleThreshold) {
          onMobileDrawerClosed();
        } else if (
          entry.intersectionRatio >= 0.99 &&
          (drawerPhase === 'opening' || drawerPhase === 'open') &&
          hudDrawer.hasAttribute('aria-modal')
        ) {
          drawerPhase = 'open';
          btnMobileDrawer?.setAttribute('aria-expanded', 'true');
        }
      },
      { root: hudDrawer, threshold: [visibleThreshold, 1] }
    );
    drawerObserver.observe(drawerSheet);

    drawerScroller.addEventListener('scrollend', () => {
      if (drawerPhase === 'opening' && drawerScroller.scrollLeft <= 6) {
        drawerPhase = 'open';
        markDrawerAnimating(0);
        btnMobileDrawerClose?.focus({ preventScroll: true });
      } else if (
        drawerPhase === 'closing' &&
        cachedSheetWidth > 0 &&
        drawerScroller.scrollLeft >= cachedSheetWidth - 6
      ) {
        onMobileDrawerClosed();
      }
    });

    if (!CSS.supports('animation-timeline: scroll()')) {
      drawerScroller.addEventListener(
        'scroll',
        () => {
          if (backdropRafId) return;
          backdropRafId = requestAnimationFrame(() => {
            backdropRafId = 0;
            const w = Math.max(1, cachedSheetWidth || drawerSheet.offsetWidth || 320);
            const ratioStr = Math.max(0, Math.min(1, 1 - drawerScroller.scrollLeft / w)).toFixed(2);
            if (ratioStr !== lastBackdropStr) {
              lastBackdropStr = ratioStr;
              hudDrawer.style.setProperty('--drawer-backdrop', ratioStr);
            }
          });
        },
        { passive: true }
      );
    }

    // Prevent horizontal drawer swipe while dragging #sun-slider inside the drawer
    if (sunSlider) {
      const lockSliderPan = () => {
        if (mobileDrawerMq.matches && drawerPhase !== 'closed') {
          drawerScroller.style.overflowX = 'hidden';
        }
      };
      sunSlider.addEventListener('pointerdown', lockSliderPan, { passive: true });
      sunSlider.addEventListener('touchstart', lockSliderPan, { passive: true });
      sunSlider.addEventListener('pointerup', unlockDrawerSliderScroll, { passive: true });
      sunSlider.addEventListener('pointercancel', unlockDrawerSliderScroll, { passive: true });
      sunSlider.addEventListener('lostpointercapture', unlockDrawerSliderScroll);
      sunSlider.addEventListener('touchend', unlockDrawerSliderScroll, { passive: true });
      sunSlider.addEventListener('touchcancel', unlockDrawerSliderScroll, { passive: true });
    }

    btnMobileDrawer?.addEventListener('click', openMobileDrawer);
    btnMobileDrawerClose?.addEventListener('click', () => closeMobileDrawer());
    hudDrawer.addEventListener('click', (event) => {
      if (!drawerSheet.contains(event.target)) {
        closeMobileDrawer();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawerPhase !== 'closed') {
        closeMobileDrawer();
      }
    });

    // Modals close the drawer immediately (no competing slide animation); scene tools slide out cleanly
    ['btn-fal', 'btn-main-menu'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => {
        if (mobileDrawerMq.matches && drawerPhase !== 'closed') {
          closeMobileDrawer({ instant: true });
        }
      });
    });

    ['btn-walk', 'btn-tour-mode', 'btn-auto-tour', 'btn-photo-mode'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => {
        if (mobileDrawerMq.matches && drawerPhase !== 'closed') {
          closeMobileDrawer();
        }
      });
    });

    if (typeof mobileDrawerMq.addEventListener === 'function') {
      mobileDrawerMq.addEventListener('change', syncMobileDrawerMode);
    } else if (typeof mobileDrawerMq.addListener === 'function') {
      mobileDrawerMq.addListener(syncMobileDrawerMode);
    }
    syncMobileDrawerMode();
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
    syncAutoTourUI,
    setPhotoMode,
  };
}
