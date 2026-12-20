import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { LANDMARKS, OVERVIEW_VIEW } from '../data/landmarks.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Manages OrbitControls, GSAP smooth camera transitions, ScrollTrigger Guided Tour,
 * and First-Person WASD Stroll Mode across the Shiraz island.
 */
export function createCameraController(camera, domElement, tourScrollContainer, onTourStopChange, scene = null, onWalkStep = null) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.8;
  controls.maxPolarAngle = Math.PI * 0.56;
  controls.minPolarAngle = 0.08;
  controls.minDistance = 1.6;
  controls.maxDistance = 155;
  controls.screenSpacePanning = false;
  controls.target.set(...OVERVIEW_VIEW.targetPos);

  controls.addEventListener('start', () => {
    controls.autoRotate = false;
  });

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeFlight = null;
  let tourTimeline = null;
  let isTourMode = false;
  let isWalkMode = false;
  let isMenuLocked = document.body.dataset.menuOpen === 'true';
  if (isMenuLocked) {
    controls.enabled = false;
  }
  let lastTourId = null;
  let programmaticTourTargetId = null;
  let tourSettleTimer = 0;

  const stops = [OVERVIEW_VIEW, ...LANDMARKS];

  // First-Person Walk State (Keyboard WASD + Mobile Tap-to-Walk)
  const walkKeys = new Set();
  let walkYaw = 0;
  let walkPitch = -0.04;
  let smoothedWalkYaw = 0;
  let smoothedWalkPitch = -0.04;
  let walkElevation = 1.78;
  let walkElevVel = 0;
  let isDraggingLook = false;
  let lookPointerId = null;
  let lastPointer = { x: 0, y: 0 };
  let pointerStart = { x: 0, y: 0, time: 0, moved: false };
  let walkTarget = null;
  let walkTargetYaw = null;
  let walkStepDist = 0;
  const touchMove = { x: 0, y: 0, elev: 0 };
  const forwardVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  const camDirVec = new THREE.Vector3();
  const moveDeltaVec = new THREE.Vector3();
  const targetFlyVel = new THREE.Vector3();
  const currentFlyVel = new THREE.Vector3();
  const targetWalkVel = new THREE.Vector3();
  const currentWalkVel = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const walkRaycaster = new THREE.Raycaster();
  const walkPointerNdc = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.28);
  const groundHit = new THREE.Vector3();

  // Subtle Golden Destination Ring on ground during Tap-to-Walk
  let walkRingGroup = null;
  if (scene) {
    walkRingGroup = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.44, 24),
      new THREE.MeshBasicMaterial({
        color: 0xf0c45d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    outerRing.rotation.x = -Math.PI / 2;
    const innerDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 16),
      new THREE.MeshBasicMaterial({
        color: 0x2ec4b6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88,
      })
    );
    innerDot.rotation.x = -Math.PI / 2;
    innerDot.position.y = 0.01;
    walkRingGroup.add(outerRing, innerDot);
    walkRingGroup.visible = false;
    scene.add(walkRingGroup);
  }

  function clampWalkCoordinates(tx, tz) {
    let x = tx;
    let z = tz;
    const dist = Math.hypot(x, z);
    if (dist > 37.2) {
      const ratio = 37.2 / dist;
      x *= ratio;
      z *= ratio;
    } else if (dist < 2.45 && dist > 0.001 && walkElevation < 2.5) {
      const ratio = 2.45 / dist;
      x *= ratio;
      z *= ratio;
    }
    return { x, z };
  }

  const CODE_TO_ROAM_KEY = {
    KeyW: 'w',
    KeyA: 'a',
    KeyS: 's',
    KeyD: 'd',
    KeyQ: 'q',
    KeyE: 'e',
    KeyC: 'c',
    Space: ' ',
    ArrowUp: 'arrowup',
    ArrowDown: 'arrowdown',
    ArrowLeft: 'arrowleft',
    ArrowRight: 'arrowright',
    ShiftLeft: 'shift',
    ShiftRight: 'shift',
  };

  function resolveRoamKey(e) {
    return CODE_TO_ROAM_KEY[e.code] || e.key.toLowerCase();
  }

  const FREE_ROAM_KEYS = new Set(Object.values(CODE_TO_ROAM_KEY));

  window.addEventListener('keydown', (e) => {
    if (isTourMode || isMenuLocked) return;
    if (e.target.closest('button, a, [role="button"], input, textarea, select, dialog[open]:modal')) return;
    const key = resolveRoamKey(e);
    if (FREE_ROAM_KEYS.has(key)) {
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      if (activeFlight) {
        activeFlight.kill();
        activeFlight = null;
      }
      controls.autoRotate = false;
      walkTarget = null;
      walkKeys.add(key);
    }
  });

  window.addEventListener('keyup', (e) => {
    walkKeys.delete(resolveRoamKey(e));
  });

  window.addEventListener('blur', () => {
    walkKeys.clear();
    touchMove.x = 0;
    touchMove.y = 0;
    touchMove.elev = 0;
    targetFlyVel.set(0, 0, 0);
    currentFlyVel.set(0, 0, 0);
    targetWalkVel.set(0, 0, 0);
    currentWalkVel.set(0, 0, 0);
    walkElevVel = 0;
    isDraggingLook = false;
    lookPointerId = null;
  });

  domElement.addEventListener('pointerdown', (e) => {
    if (!isWalkMode || lookPointerId !== null) return;
    if (activeFlight) {
      activeFlight.kill();
      activeFlight = null;
    }
    lookPointerId = e.pointerId;
    isDraggingLook = true;
    lastPointer = { x: e.clientX, y: e.clientY };
    pointerStart = { x: e.clientX, y: e.clientY, time: performance.now(), moved: false };
    try {
      domElement.setPointerCapture(e.pointerId);
    } catch {
      /* Ignore pointer capture errors */
    }
  });

  const handleLookMove = (e) => {
    if (!isWalkMode || !isDraggingLook || e.pointerId !== lookPointerId) return;
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    lastPointer = { x: e.clientX, y: e.clientY };
    if (Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y) > 7) {
      pointerStart.moved = true;
      walkTargetYaw = null; // Manual look overrides auto-facing
    }
    walkYaw -= dx * 0.0052;
    walkPitch = Math.max(-0.55, Math.min(0.65, walkPitch - dy * 0.0042));
  };

  const handleLookEnd = (e) => {
    if (e.pointerId !== lookPointerId) return;
    const wasDragging = isDraggingLook;
    isDraggingLook = false;
    lookPointerId = null;
    try {
      if (domElement.hasPointerCapture(e.pointerId)) {
        domElement.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* Ignore pointer release errors */
    }
    if (e.type === 'pointercancel' || !isWalkMode || !wasDragging) return;
    if (pointerStart.moved || performance.now() - pointerStart.time > 420) return;
    if (e.target !== domElement) return;

    // Clean Tap-to-Walk onto Shiraz ground plane (y = 0.28)
    const rect = domElement.getBoundingClientRect();
    walkPointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    walkPointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    walkRaycaster.setFromCamera(walkPointerNdc, camera);

    let destX;
    let destZ;
    const intersected = walkRaycaster.ray.intersectPlane(groundPlane, groundHit);
    if (intersected && groundHit.distanceTo(camera.position) < 95) {
      destX = groundHit.x;
      destZ = groundHit.z;
    } else {
      // If tapped above the horizon, step forward along the tapped gaze direction
      const dir = walkRaycaster.ray.direction;
      const horizLen = Math.hypot(dir.x, dir.z) || 1;
      destX = camera.position.x + (dir.x / horizLen) * 6.5;
      destZ = camera.position.z + (dir.z / horizLen) * 6.5;
    }

    const clamped = clampWalkCoordinates(destX, destZ);
    walkTarget = new THREE.Vector3(clamped.x, 1.78, clamped.z);
    const dx = clamped.x - camera.position.x;
    const dz = clamped.z - camera.position.z;
    if (Math.hypot(dx, dz) > 0.25) {
      walkTargetYaw = Math.atan2(-dx, -dz);
    }
    if (walkRingGroup) {
      walkRingGroup.position.set(clamped.x, 0.35, clamped.z);
      walkRingGroup.visible = true;
    }
  };

  window.addEventListener('pointermove', handleLookMove);
  window.addEventListener('pointerup', handleLookEnd);
  window.addEventListener('pointercancel', handleLookEnd);

  function getFlightDuration() {
    return reducedMotionQuery.matches ? 0.15 : 1.95;
  }

  /**
   * Smoothly flies camera & orbit target along a gentle parabolic arc to a landmark or overview
   */
  function flyToView(view, { duration } = {}) {
    if (isWalkMode) {
      setWalkMode(false);
    }
    currentFlyVel.set(0, 0, 0);
    targetFlyVel.set(0, 0, 0);
    const dur = duration ?? getFlightDuration();
    if (activeFlight) {
      activeFlight.kill();
    }

    controls.enableDamping = false;

    const startCam = camera.position.clone();
    const startTgt = controls.target.clone();
    const endCam = new THREE.Vector3(...view.cameraPos);
    const endTgt = new THREE.Vector3(...view.targetPos);
    const travelDist = startCam.distanceTo(endCam);
    const arcLift = reducedMotionQuery.matches ? 0 : Math.min(5.2, travelDist * 0.09);
    const state = { t: 0 };

    const tl = gsap.to(state, {
      t: 1,
      duration: dur,
      ease: 'sine.inOut',
      onUpdate: () => {
        const p = state.t;
        camera.position.lerpVectors(startCam, endCam, p);
        camera.position.y += Math.sin(p * Math.PI) * arcLift;
        controls.target.lerpVectors(startTgt, endTgt, p);
        camera.lookAt(controls.target);
      },
      onComplete: () => {
        activeFlight = null;
        controls.enableDamping = true;
        controls.update();
      },
      onInterrupt: () => {
        activeFlight = null;
        controls.enableDamping = true;
      },
    });

    activeFlight = tl;
    return tl;
  }

  /**
   * Enables or disables Scroll-Triggered Guided Tour Mode
   */
  function setTourMode(enabled) {
    if (enabled && isWalkMode) {
      setWalkMode(false);
    }
    if (activeFlight) {
      activeFlight.kill();
      activeFlight = null;
    }

    isTourMode = Boolean(enabled);
    controls.autoRotate = false;
    controls.enabled = !isTourMode && !isWalkMode;

    if (isTourMode) {
      tourScrollContainer.hidden = false;
      tourScrollContainer.scrollTop = 0;
      programmaticTourTargetId = null;

      if (tourTimeline) {
        tourTimeline.kill();
      }
      ScrollTrigger.getAll().forEach((st) => st.kill());

      camera.position.set(...OVERVIEW_VIEW.cameraPos);
      controls.target.set(...OVERVIEW_VIEW.targetPos);
      camera.lookAt(controls.target);
      controls.update();
      lastTourId = OVERVIEW_VIEW.id;
      onTourStopChange?.(OVERVIEW_VIEW);

      tourTimeline = gsap.timeline({
        onUpdate: () => {
          camera.lookAt(controls.target);
        },
        scrollTrigger: {
          scroller: tourScrollContainer,
          trigger: '#tour-scroll-track',
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotionQuery.matches ? 0.1 : 0.85,
          onUpdate: (self) => {
            const idx = Math.min(
              stops.length - 1,
              Math.max(0, Math.round(self.progress * (stops.length - 1)))
            );
            const stop = stops[idx];
            if (!stop) return;
            if (programmaticTourTargetId && stop.id !== programmaticTourTargetId) {
              return;
            }
            if (stop.id === programmaticTourTargetId) {
              programmaticTourTargetId = null;
            }
            if (stop.id !== lastTourId) {
              lastTourId = stop.id;
              onTourStopChange?.(stop);
            }
          },
        },
      });

      for (let i = 1; i < stops.length; i++) {
        const stop = stops[i];
        tourTimeline.to(camera.position, {
          x: stop.cameraPos[0],
          y: stop.cameraPos[1],
          z: stop.cameraPos[2],
          ease: 'sine.inOut',
          duration: 1,
          immediateRender: false,
        });
        tourTimeline.to(
          controls.target,
          {
            x: stop.targetPos[0],
            y: stop.targetPos[1],
            z: stop.targetPos[2],
            ease: 'sine.inOut',
            duration: 1,
            immediateRender: false,
          },
          '<'
        );
      }

      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    } else {
      programmaticTourTargetId = null;
      if (tourTimeline) {
        tourTimeline.kill();
        tourTimeline = null;
      }
      ScrollTrigger.getAll().forEach((st) => st.kill());
      tourScrollContainer.hidden = true;
      controls.enabled = !isWalkMode;
      controls.update();
    }

    return isTourMode;
  }

  /**
   * Enables or disables First-Person WASD Stroll Mode at street level
   */
  function setWalkMode(enabled) {
    isWalkMode = Boolean(enabled);
    if (isWalkMode) {
      if (isTourMode) setTourMode(false);
      if (activeFlight) activeFlight.kill();
      controls.autoRotate = false;
      controls.enabled = false;
      walkYaw = 0;
      walkPitch = -0.04;
      smoothedWalkYaw = 0;
      smoothedWalkPitch = -0.04;
      walkElevation = 1.78;
      walkElevVel = 0;
      currentFlyVel.set(0, 0, 0);
      currentWalkVel.set(0, 0, 0);

      activeFlight = gsap.to(camera.position, {
        x: 0,
        y: 1.78,
        z: 9.5,
        duration: getFlightDuration(),
        ease: 'power2.inOut',
        onUpdate: () => camera.lookAt(0, 1.7, 0),
        onComplete: () => {
          activeFlight = null;
        },
      });
    } else {
      walkKeys.clear();
      walkTarget = null;
      walkTargetYaw = null;
      if (walkRingGroup) walkRingGroup.visible = false;
      controls.enabled = !isTourMode;
      controls.target.set(
        camera.position.x - Math.sin(walkYaw) * 6,
        1.2,
        camera.position.z - Math.cos(walkYaw) * 6
      );
      controls.update();
    }
    return isWalkMode;
  }

  function scrollTourToStop(stopId) {
    if (!isTourMode) return;
    const idx = stops.findIndex((s) => s.id === stopId);
    if (idx < 0) return;
    programmaticTourTargetId = stopId;
    window.clearTimeout(tourSettleTimer);
    tourSettleTimer = window.setTimeout(() => {
      programmaticTourTargetId = null;
    }, 1200);
    const maxScroll = tourScrollContainer.scrollHeight - tourScrollContainer.clientHeight;
    const targetTop = (idx / (stops.length - 1)) * maxScroll;
    tourScrollContainer.scrollTo({
      top: targetTop,
      behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
    });
  }

  function setMenuLocked(locked) {
    isMenuLocked = Boolean(locked);
    walkKeys.clear();
    targetFlyVel.set(0, 0, 0);
    currentFlyVel.set(0, 0, 0);
    targetWalkVel.set(0, 0, 0);
    currentWalkVel.set(0, 0, 0);
    walkElevVel = 0;
    isDraggingLook = false;
    lookPointerId = null;
    if (isMenuLocked) {
      controls.enabled = false;
      controls.autoRotate = true;
    } else {
      controls.enabled = !isTourMode && !isWalkMode;
    }
  }

  function update(delta = 0.016) {
    const dt = Math.min(delta, 0.05);
    const moveSmooth = 1 - Math.exp(-6.8 * dt);
    const lookSmooth = 1 - Math.exp(-13.5 * dt);

    if (isMenuLocked) {
      if (!activeFlight) {
        controls.update();
      }
      return;
    }

    if (isWalkMode) {
      if (activeFlight) return;

      const prevX = camera.position.x;
      const prevZ = camera.position.z;

      const walkSpeed = walkKeys.has('shift') ? 10.5 : 6.2;
      smoothedWalkYaw += (walkYaw - smoothedWalkYaw) * lookSmooth;
      smoothedWalkPitch += (walkPitch - smoothedWalkPitch) * lookSmooth;

      forwardVec.set(-Math.sin(smoothedWalkYaw), 0, -Math.cos(smoothedWalkYaw));
      rightVec.set(Math.cos(smoothedWalkYaw), 0, -Math.sin(smoothedWalkYaw));

      targetWalkVel.set(0, 0, 0);
      if (walkKeys.has('w') || walkKeys.has('arrowup')) {
        targetWalkVel.add(forwardVec);
      }
      if (walkKeys.has('s') || walkKeys.has('arrowdown')) {
        targetWalkVel.sub(forwardVec);
      }
      if (walkKeys.has('d') || walkKeys.has('arrowright')) {
        targetWalkVel.add(rightVec);
      }
      if (walkKeys.has('a') || walkKeys.has('arrowleft')) {
        targetWalkVel.sub(rightVec);
      }
      if (Math.abs(touchMove.y) > 0.02) {
        targetWalkVel.addScaledVector(forwardVec, touchMove.y);
      }
      if (Math.abs(touchMove.x) > 0.02) {
        targetWalkVel.addScaledVector(rightVec, touchMove.x);
      }
      if (targetWalkVel.lengthSq() > 0) {
        const mag = Math.min(1, targetWalkVel.length());
        targetWalkVel.normalize().multiplyScalar(walkSpeed * mag);
      }

      if (walkTarget) {
        const dx = walkTarget.x - camera.position.x;
        const dz = walkTarget.z - camera.position.z;
        const rem = Math.hypot(dx, dz);
        if (rem <= 0.28) {
          walkTarget = null;
          walkTargetYaw = null;
          if (walkRingGroup) walkRingGroup.visible = false;
        } else {
          const tapSpeed = Math.min(7.2, rem * 3.5);
          targetWalkVel.set((dx / rem) * tapSpeed, 0, (dz / rem) * tapSpeed);

          if (walkTargetYaw !== null && !isDraggingLook) {
            let diff = walkTargetYaw - walkYaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            walkYaw += diff * Math.min(1, dt * 4.2);
          }

          if (walkRingGroup) {
            const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.16;
            walkRingGroup.scale.set(pulse, 1, pulse);
          }
        }
      } else if (walkRingGroup && walkRingGroup.visible) {
        walkRingGroup.visible = false;
      }

      currentWalkVel.lerp(targetWalkVel, moveSmooth);
      if (currentWalkVel.lengthSq() > 0.0001) {
        camera.position.addScaledVector(currentWalkVel, dt);
      }

      let targetElevDir = 0;
      if (walkKeys.has('e') || walkKeys.has(' ')) targetElevDir += 1;
      if (walkKeys.has('q') || walkKeys.has('c')) targetElevDir -= 1;
      targetElevDir = Math.max(-1, Math.min(1, targetElevDir + touchMove.elev));
      const targetElevVel = targetElevDir * (walkKeys.has('shift') ? 6.8 : 4.2);
      walkElevVel += (targetElevVel - walkElevVel) * moveSmooth;
      if (Math.abs(walkElevVel) > 0.001) {
        walkElevation = Math.max(1.2, Math.min(20, walkElevation + walkElevVel * dt));
      }

      const clamped = clampWalkCoordinates(camera.position.x, camera.position.z);
      camera.position.x = clamped.x;
      camera.position.z = clamped.z;
      camera.position.y = walkElevation;

      const stepMoved = Math.hypot(camera.position.x - prevX, camera.position.z - prevZ);
      if (stepMoved > 0.002 && walkElevation < 2.6) {
        walkStepDist += stepMoved;
        if (walkStepDist >= 1.35) {
          walkStepDist = 0;
          onWalkStep?.();
        }
      }

      const lookX = camera.position.x - Math.sin(smoothedWalkYaw) * Math.cos(smoothedWalkPitch) * 5;
      const lookY = camera.position.y + Math.sin(smoothedWalkPitch) * 5;
      const lookZ = camera.position.z - Math.cos(smoothedWalkYaw) * Math.cos(smoothedWalkPitch) * 5;
      camera.lookAt(lookX, lookY, lookZ);
      return;
    }

    // Unrestricted Smooth-Damped Keyboard + Mouse Free-Roam in Orbit Mode anywhere over the island!
    if (!activeFlight && controls.enabled) {
      camera.getWorldDirection(camDirVec);
      forwardVec.set(camDirVec.x, 0, camDirVec.z);
      if (forwardVec.lengthSq() > 0.0001) {
        forwardVec.normalize();
      } else {
        forwardVec.set(0, 0, -1);
      }
      rightVec.crossVectors(forwardVec, worldUp).normalize();

      targetFlyVel.set(0, 0, 0);
      const horizSpeed = walkKeys.has('shift') ? 26 : 14;
      const vertSpeed = walkKeys.has('shift') ? 18 : 10.5;

      if (walkKeys.has('w') || walkKeys.has('arrowup')) {
        targetFlyVel.add(forwardVec);
      }
      if (walkKeys.has('s') || walkKeys.has('arrowdown')) {
        targetFlyVel.sub(forwardVec);
      }
      if (walkKeys.has('d') || walkKeys.has('arrowright')) {
        targetFlyVel.add(rightVec);
      }
      if (walkKeys.has('a') || walkKeys.has('arrowleft')) {
        targetFlyVel.sub(rightVec);
      }
      if (Math.abs(touchMove.y) > 0.02) {
        targetFlyVel.addScaledVector(forwardVec, touchMove.y);
      }
      if (Math.abs(touchMove.x) > 0.02) {
        targetFlyVel.addScaledVector(rightVec, touchMove.x);
      }
      if (targetFlyVel.lengthSq() > 0) {
        const mag = Math.min(1, targetFlyVel.length());
        targetFlyVel.normalize().multiplyScalar(horizSpeed * mag);
      }

      const vertInput =
        (walkKeys.has('e') || walkKeys.has(' ') ? 1 : 0) -
        (walkKeys.has('q') || walkKeys.has('c') ? 1 : 0) +
        touchMove.elev;
      if (Math.abs(vertInput) > 0.01) {
        targetFlyVel.y += Math.max(-1, Math.min(1, vertInput)) * vertSpeed;
      }

      currentFlyVel.lerp(targetFlyVel, moveSmooth);
      if (currentFlyVel.lengthSq() > 0.0002) {
        moveDeltaVec.copy(currentFlyVel).multiplyScalar(dt);
        camera.position.add(moveDeltaVec);
        controls.target.add(moveDeltaVec);

        // Keep freely within generous aerial island bounds
        camera.position.y = Math.max(0.75, Math.min(72, camera.position.y));
        controls.target.y = Math.max(0.2, Math.min(60, controls.target.y));
        const tDist = Math.hypot(controls.target.x, controls.target.z);
        if (tDist > 68) {
          const s = 68 / tDist;
          controls.target.x *= s;
          controls.target.z *= s;
          camera.position.x *= s;
          camera.position.z *= s;
        }
      }
      controls.update();
      if (camera.position.y < 0.72) {
        camera.position.y = 0.72;
      }
    }
  }

  function setTouchMoveInput(x = 0, y = 0, elev = 0) {
    touchMove.x = Math.max(-1, Math.min(1, Number(x) || 0));
    touchMove.y = Math.max(-1, Math.min(1, Number(y) || 0));
    touchMove.elev = Math.max(-1, Math.min(1, Number(elev) || 0));
    if (Math.abs(touchMove.x) > 0.02 || Math.abs(touchMove.y) > 0.02 || Math.abs(touchMove.elev) > 0.02) {
      if (activeFlight) {
        activeFlight.kill();
        activeFlight = null;
      }
      controls.autoRotate = false;
      walkTarget = null;
    }
  }

  function getCameraTelemetry() {
    let headingRad = 0;
    if (isWalkMode) {
      headingRad = Math.atan2(-Math.sin(smoothedWalkYaw), Math.cos(smoothedWalkYaw));
    } else {
      camera.getWorldDirection(camDirVec);
      headingRad = Math.atan2(camDirVec.x, -camDirVec.z);
    }
    return {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
      headingRad,
      isWalkMode,
      isTourMode,
    };
  }

  return {
    controls,
    flyToView,
    setTourMode,
    setWalkMode,
    setMenuLocked,
    scrollTourToStop,
    setTouchMoveInput,
    getCameraTelemetry,
    isTourMode: () => isTourMode,
    isWalkMode: () => isWalkMode,
    update,
  };
}
