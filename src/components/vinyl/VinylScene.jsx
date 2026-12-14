import React, { useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createCabinetTexture,
  createControlPanelTexture,
  createSpeakerGrillTexture,
  createVinylTextures,
  VINYL_COLORS
} from './vinylTexture';

const SPIN_RAD_PER_SEC = (Math.PI * 2) / 1.8; // ~33 RPM (1 rotation every ~1.8s)
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const VinylScene = forwardRef(({
  isPaused,
  onColorChange
}, ref) => {
  const mountRef = useRef(null);
  const [isWebGlSupported, setIsWebGlSupported] = useState(true);
  const zoomApiRef = useRef(null);

  useImperativeHandle(ref, () => ({
    zoomIn: () => zoomApiRef.current?.zoomIn(),
    zoomOut: () => zoomApiRef.current?.zoomOut(),
    resetView: () => zoomApiRef.current?.resetView()
  }), []);

  const colorIndexRef = useRef(0);
  const targetFaceColorRef = useRef(new THREE.Color(VINYL_COLORS[0].color));
  const targetEdgeColorRef = useRef(new THREE.Color(VINYL_COLORS[0].edgeColor));
  const targetRingColorRef = useRef(new THREE.Color(VINYL_COLORS[0].ringColor));
  const currentFaceColorRef = useRef(new THREE.Color(VINYL_COLORS[0].color));
  const currentEdgeColorRef = useRef(new THREE.Color(VINYL_COLORS[0].edgeColor));
  const currentRingColorRef = useRef(new THREE.Color(VINYL_COLORS[0].ringColor));

  const isPausedRef = useRef(isPaused);
  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const onColorChangeRef = useRef(onColorChange);
  useEffect(() => {
    onColorChangeRef.current = onColorChange;
  }, [onColorChange]);

  const pointerStateRef = useRef({
    downX: 0,
    downY: 0,
    downTime: 0
  });

  const shineProgressRef = useRef(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // WebGL availability guard
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setIsWebGlSupported(false);
        return;
      }
    } catch {
      setIsWebGlSupported(false);
      return;
    }

    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 420;
    const enableDynamicShadows = width >= 640 && (navigator.hardwareConcurrency || 4) >= 4;

    // ----------------------------------------------------
    // 1. SCENE, CAMERA & RENDERER
    // ----------------------------------------------------
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    const lookTarget = new THREE.Vector3(-0.08, 1.15, -0.28);
    const defaultCamDir = new THREE.Vector3(2.85, 2.95, 5.95).normalize();
    const camDir = defaultCamDir.clone();

    // 8 bounding corners covering entire turntable cabinet, feet, & upright open dust cover
    const boundCorners = [];
    for (const x of [-2.38, 2.38]) {
      for (const y of [-0.52, 3.88]) {
        for (const z of [-2.78, 1.92]) {
          boundCorners.push(new THREE.Vector3(x, y, z));
        }
      }
    }
    const worldUp = new THREE.Vector3(0, 1, 0);
    const camRight = new THREE.Vector3();
    const camUp = new THREE.Vector3();
    const relCorner = new THREE.Vector3();

    const computeFitDistance = (w, h, dirVec) => {
      const safeW = Math.max(w, 1);
      const safeH = Math.max(h, 1);
      const aspect = safeW / safeH;

      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const tanHalfV = Math.tan(vFov / 2);
      const tanHalfH = tanHalfV * aspect;

      camRight.crossVectors(worldUp, dirVec).normalize();
      camUp.crossVectors(dirVec, camRight).normalize();

      const margin = aspect < 1.05 ? 1.16 : 1.12;
      let dist = 8.4;
      for (const c of boundCorners) {
        relCorner.subVectors(c, lookTarget);
        const dx = Math.abs(relCorner.dot(camRight));
        const dy = Math.abs(relCorner.dot(camUp));
        const dz = relCorner.dot(dirVec);
        dist = Math.max(
          dist,
          dz + (dy * margin) / tanHalfV,
          dz + (dx * margin) / tanHalfH
        );
      }
      return { dist, aspect };
    };

    let defaultDist = computeFitDistance(width, height, defaultCamDir).dist;
    const fitCamera = (w, h, preserveCurrentZoom = false) => {
      const { dist: fitDefaultDist, aspect } = computeFitDistance(w, h, defaultCamDir);
      defaultDist = fitDefaultDist;
      const { dist: fitCurrentDirDist } = computeFitDistance(w, h, camDir);

      camera.aspect = aspect;
      const minD = Math.max(3.8, fitDefaultDist * 0.42);
      const maxD = fitDefaultDist * 1.5;

      const targetD = preserveCurrentZoom
        ? THREE.MathUtils.clamp(camera.position.distanceTo(lookTarget), minD, maxD)
        : fitCurrentDirDist;

      camera.position.copy(lookTarget).addScaledVector(camDir, targetD);
      camera.lookAt(lookTarget);
      camera.updateProjectionMatrix();

      return { minD, maxD };
    };
    const initialLimits = fitCamera(width, height, false);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = enableDynamicShadows;
    if (enableDynamicShadows) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // ----------------------------------------------------
    // 2. ORBIT CONTROLS (Zoom enabled via Ctrl+wheel / pinch, no pan, bounded angles & distance)
    // ----------------------------------------------------
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(lookTarget);
    controls.enableZoom = true;
    controls.zoomSpeed = 0.85;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = false;
    controls.rotateSpeed = 0.65;
    controls.minDistance = initialLimits.minD;
    controls.maxDistance = initialLimits.maxD;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.minAzimuthAngle = -Math.PI * 0.38;
    controls.maxAzimuthAngle = Math.PI * 0.38;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };
    // Preserve vertical page scroll on mobile touch swipe while allowing horizontal drag rotate & 2-finger pinch
    renderer.domElement.style.touchAction = 'pan-y';
    controls.update();

    // Keep camera direction synced with user drag
    const updateCamDir = () => {
      camDir.copy(camera.position).sub(controls.target).normalize();
    };
    controls.addEventListener('change', updateCamDir);

    // ----------------------------------------------------
    // 3. STUDIO LIGHTING (Balanced for cream base + pink vinyl)
    // ----------------------------------------------------
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.05);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe4dfd5, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.85);
    keyLight.position.set(4.5, 8.5, 5.5);
    if (enableDynamicShadows) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0008;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf8fafc, 1.15);
    rimLight.position.set(-5, 6, -4);
    scene.add(rimLight);

    // ----------------------------------------------------
    // 4. TEXTURES & SHARED MATERIALS
    // ----------------------------------------------------
    const cabinetBump = track(createCabinetTexture());
    const speakerTex = track(createSpeakerGrillTexture());
    const panelTex = track(createControlPanelTexture());
    const { labelTexture, bumpTexture, roughnessTexture } = createVinylTextures();
    track(labelTexture);
    track(bumpTexture);
    track(roughnessTexture);

    const creamMat = track(new THREE.MeshStandardMaterial({
      color: 0xeee9df,
      bumpMap: cabinetBump,
      bumpScale: 0.007,
      roughness: 0.76,
      metalness: 0.04
    }));

    const darkHardwareMat = track(new THREE.MeshStandardMaterial({
      color: 0x161619,
      roughness: 0.48,
      metalness: 0.25
    }));

    const platterMat = track(new THREE.MeshStandardMaterial({
      color: 0x202024,
      roughness: 0.36,
      metalness: 0.45
    }));

    const silverMat = track(new THREE.MeshStandardMaterial({
      color: 0xe2e4e8,
      roughness: 0.18,
      metalness: 0.88
    }));

    const roseGoldMat = track(new THREE.MeshStandardMaterial({
      color: 0xcf9a88,
      roughness: 0.28,
      metalness: 0.72
    }));

    const redStylusMat = track(new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x3f0812,
      emissiveIntensity: 0.25,
      roughness: 0.26,
      metalness: 0.12
    }));

    // ----------------------------------------------------
    // 5. TURNTABLE ROOT GROUP
    // ----------------------------------------------------
    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    const baseW = 4.5;
    const baseH = 0.72;
    const baseD = 3.6;
    const deckY = baseH / 2; // +0.36

    // 5A. Cabinet Base Box & 4 Feet
    const baseMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(baseW, baseH, baseD)),
      creamMat
    );
    baseMesh.castShadow = enableDynamicShadows;
    baseMesh.receiveShadow = enableDynamicShadows;
    turntableGroup.add(baseMesh);

    const footGeo = track(new THREE.CylinderGeometry(0.14, 0.12, 0.09, 20));
    const footOffsets = [
      [-1.95, -deckY - 0.045,  1.48],
      [ 1.95, -deckY - 0.045,  1.48],
      [-1.95, -deckY - 0.045, -1.48],
      [ 1.95, -deckY - 0.045, -1.48]
    ];
    footOffsets.forEach(([fx, fy, fz]) => {
      const foot = new THREE.Mesh(footGeo, darkHardwareMat);
      foot.position.set(fx, fy, fz);
      turntableGroup.add(foot);
    });

    // Subtle Contact Shadow Plane directly below feet
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    const sGrad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 122);
    sGrad.addColorStop(0, 'rgba(10, 10, 12, 0.34)');
    sGrad.addColorStop(0.55, 'rgba(10, 10, 12, 0.14)');
    sGrad.addColorStop(1, 'rgba(10, 10, 12, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const contactShadowTex = track(new THREE.CanvasTexture(shadowCanvas));

    const contactShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(6.3, 5.2)),
      track(new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false
      }))
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -deckY - 0.095, 0);
    turntableGroup.add(contactShadow);

    // 5B. Front Speaker Grills & Center Rose-Gold Control Panel
    const speakerMat = track(new THREE.MeshStandardMaterial({
      map: speakerTex,
      roughness: 0.42,
      metalness: 0.45
    }));
    const speakerGeo = track(new THREE.BoxGeometry(1.12, 0.36, 0.025));

    const leftSpeaker = new THREE.Mesh(speakerGeo, [
      roseGoldMat, roseGoldMat, roseGoldMat, roseGoldMat, speakerMat, roseGoldMat
    ]);
    leftSpeaker.position.set(-1.32, -0.02, baseD / 2 + 0.008);
    turntableGroup.add(leftSpeaker);

    const rightSpeaker = new THREE.Mesh(speakerGeo, [
      roseGoldMat, roseGoldMat, roseGoldMat, roseGoldMat, speakerMat, roseGoldMat
    ]);
    rightSpeaker.position.set(1.32, -0.02, baseD / 2 + 0.008);
    turntableGroup.add(rightSpeaker);

    const panelMat = track(new THREE.MeshStandardMaterial({
      map: panelTex,
      roughness: 0.35,
      metalness: 0.5
    }));
    const controlPanel = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.06, 0.32, 0.032)),
      [roseGoldMat, roseGoldMat, roseGoldMat, roseGoldMat, panelMat, roseGoldMat]
    );
    controlPanel.position.set(0, -0.01, baseD / 2 + 0.012);
    turntableGroup.add(controlPanel);

    // ----------------------------------------------------
    // 6. PLATTER, VINYL RECORD & SPINDLE (Spinning Assembly)
    // ----------------------------------------------------
    const platterX = -0.42;
    const platterZ = 0.02;

    // Stationary platter well rim
    const wellRim = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.48, 1.50, 0.014, 64)),
      darkHardwareMat
    );
    wellRim.position.set(platterX, deckY + 0.007, platterZ);
    wellRim.receiveShadow = enableDynamicShadows;
    turntableGroup.add(wellRim);

    // Spinning group (platter + mat + vinyl disc rotate together)
    const platterSpinGroup = new THREE.Group();
    platterSpinGroup.position.set(platterX, deckY + 0.014, platterZ);
    turntableGroup.add(platterSpinGroup);

    const platterBody = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.36, 1.40, 0.075, 64)),
      platterMat
    );
    platterBody.position.y = 0.0375;
    platterBody.castShadow = enableDynamicShadows;
    platterBody.receiveShadow = enableDynamicShadows;
    platterSpinGroup.add(platterBody);

    const platterMatRing = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.33, 1.33, 0.012, 64)),
      darkHardwareMat
    );
    platterMatRing.position.y = 0.081;
    platterMatRing.receiveShadow = enableDynamicShadows;
    platterSpinGroup.add(platterMatRing);

    // Extruded Glossy Vinyl Record + Grooves + Cream Center Label
    const outerRadius = 1.56;
    const holeRadius = 0.052;
    const vShape = new THREE.Shape();
    vShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
    const vHole = new THREE.Path();
    vHole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    vShape.holes.push(vHole);

    const vinylGeometry = track(new THREE.ExtrudeGeometry(vShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.01,
      curveSegments: 96
    }));
    vinylGeometry.center();

    // Planar UV normalization for concentric grooves
    const vPos = vinylGeometry.attributes.position;
    const vUv = vinylGeometry.attributes.uv;
    for (let i = 0; i < vPos.count; i++) {
      vUv.setXY(i, 0.5 + vPos.getX(i) / (outerRadius * 2), 0.5 + vPos.getY(i) / (outerRadius * 2));
    }
    vUv.needsUpdate = true;

    const vinylFaceMat = track(new THREE.MeshStandardMaterial({
      color: currentFaceColorRef.current,
      bumpMap: bumpTexture,
      bumpScale: 0.012,
      roughnessMap: roughnessTexture,
      roughness: 0.22,
      metalness: 0.24,
      side: THREE.DoubleSide
    }));

    const vinylEdgeMat = track(new THREE.MeshStandardMaterial({
      color: currentEdgeColorRef.current,
      roughness: 0.28,
      metalness: 0.25
    }));

    const vinylMesh = new THREE.Mesh(vinylGeometry, [vinylFaceMat, vinylEdgeMat]);
    vinylMesh.castShadow = enableDynamicShadows;
    vinylMesh.receiveShadow = enableDynamicShadows;

    // Cream Center Label
    const labelOuterRadius = 0.49;
    const labelShape = new THREE.Shape();
    labelShape.absarc(0, 0, labelOuterRadius, 0, Math.PI * 2, false);
    const labelHole = new THREE.Path();
    labelHole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    labelShape.holes.push(labelHole);

    const labelGeo = track(new THREE.ShapeGeometry(labelShape, 64));
    const lPos = labelGeo.attributes.position;
    const lUv = labelGeo.attributes.uv;
    for (let i = 0; i < lPos.count; i++) {
      lUv.setXY(
        i,
        0.5 + (lPos.getX(i) / labelOuterRadius) * 0.48,
        0.5 + (lPos.getY(i) / labelOuterRadius) * 0.48
      );
    }
    lUv.needsUpdate = true;

    const labelMat = track(new THREE.MeshStandardMaterial({
      map: labelTexture,
      transparent: true,
      roughness: 0.5,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    }));

    // Extrude total depth = 0.028 + 2*0.01 = 0.048 => top face at z = +0.024
    const frontLabelMesh = new THREE.Mesh(labelGeo, labelMat);
    frontLabelMesh.position.z = 0.0252;

    // Concentric Groove Rings (top surface)
    const primaryRingMat = track(new THREE.MeshBasicMaterial({
      color: currentRingColorRef.current,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    }));

    const fineRingMat = track(new THREE.MeshBasicMaterial({
      color: currentRingColorRef.current,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1.5,
      polygonOffsetUnits: -1.5
    }));

    const vinylDiscGroup = new THREE.Group();
    vinylDiscGroup.rotation.x = -Math.PI / 2;
    vinylDiscGroup.position.y = 0.112;
    vinylDiscGroup.add(vinylMesh);
    vinylDiscGroup.add(frontLabelMesh);

    const addVinylRing = (ratio, halfW, mat, zOff) => {
      const r = outerRadius * ratio;
      const ringGeo = track(new THREE.RingGeometry(r - halfW, r + halfW, 128));
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.z = zOff;
      vinylDiscGroup.add(ring);
    };

    [0.88, 0.47].forEach((ratio) => addVinylRing(ratio, 0.005, primaryRingMat, 0.026));
    [0.53, 0.58, 0.63, 0.68, 0.73, 0.78, 0.83, 0.93].forEach((ratio) => addVinylRing(ratio, 0.003, fineRingMat, 0.0256));

    platterSpinGroup.add(vinylDiscGroup);

    // Stationary Chrome Center Spindle
    const spindleShaft = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.036, 0.038, 0.22, 24)),
      silverMat
    );
    spindleShaft.position.set(platterX, deckY + 0.124, platterZ);
    turntableGroup.add(spindleShaft);

    const spindleCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.036, 16, 12)),
      silverMat
    );
    spindleCap.position.set(platterX, deckY + 0.234, platterZ);
    turntableGroup.add(spindleCap);

    // ----------------------------------------------------
    // 7. RIGHT-SIDE TONEARM MECHANISM & STYLUS
    // ----------------------------------------------------
    // Black Mechanism Baseplate
    const tonearmDeck = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.64, 0.032, 1.92)),
      darkHardwareMat
    );
    tonearmDeck.position.set(1.50, deckY + 0.016, -0.22);
    tonearmDeck.receiveShadow = enableDynamicShadows;
    turntableGroup.add(tonearmDeck);

    // Tonearm Gimbal Pedestal
    const pivotX = 1.56;
    const pivotY = deckY + 0.19;
    const pivotZ = -0.82;

    const pedestalMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.27, 0.15, 28)),
      darkHardwareMat
    );
    pedestalMesh.position.set(pivotX, deckY + 0.105, pivotZ);
    turntableGroup.add(pedestalMesh);

    // Arm Rest Post + Bracket ahead of pivot
    const restPost = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.045, 0.055, 0.14, 16)),
      darkHardwareMat
    );
    restPost.position.set(1.37, deckY + 0.10, -0.22);
    turntableGroup.add(restPost);

    const restCradle = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.11, 0.05, 0.07)),
      darkHardwareMat
    );
    restCradle.position.set(1.37, deckY + 0.175, -0.22);
    turntableGroup.add(restCradle);

    // Pivoting Tonearm Group (rotates subtly during play)
    const tonearmPivotGroup = new THREE.Group();
    tonearmPivotGroup.position.set(pivotX, pivotY, pivotZ);
    // Point arm diagonal forward-left toward spinning pink vinyl grooves (~r = 0.86 from vinyl center)
    const baseTonearmYaw = -Math.PI * 0.242;
    tonearmPivotGroup.rotation.y = baseTonearmYaw;
    tonearmPivotGroup.rotation.x = 0.042; // Gentle downward tilt so stylus rests on record
    turntableGroup.add(tonearmPivotGroup);

    const gimbalBlock = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.20, 0.15, 0.22)),
      darkHardwareMat
    );
    tonearmPivotGroup.add(gimbalBlock);

    // Counterweight cylinder behind pivot
    const counterweight = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.10, 0.10, 0.22, 24)),
      darkHardwareMat
    );
    counterweight.rotation.x = Math.PI / 2;
    counterweight.position.set(0, 0.01, -0.22);
    tonearmPivotGroup.add(counterweight);

    const weightCollar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.104, 0.104, 0.04, 24)),
      silverMat
    );
    weightCollar.rotation.x = Math.PI / 2;
    weightCollar.position.set(0, 0.01, -0.14);
    tonearmPivotGroup.add(weightCollar);

    // Silver Chrome Tonearm Wand extending toward vinyl
    const armLength = 1.48;
    const tonearmTube = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.024, 0.024, armLength, 20)),
      silverMat
    );
    tonearmTube.rotation.x = Math.PI / 2;
    tonearmTube.position.set(0, 0.015, armLength / 2);
    tonearmTube.castShadow = enableDynamicShadows;
    tonearmPivotGroup.add(tonearmTube);

    // Angled Black Headshell Assembly at end of wand
    const headshellGroup = new THREE.Group();
    headshellGroup.position.set(0, 0.012, armLength);
    headshellGroup.rotation.y = 0.28; // Authentic headshell offset angle
    tonearmPivotGroup.add(headshellGroup);

    const headshellBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.125, 0.068, 0.28)),
      darkHardwareMat
    );
    headshellBody.position.set(0, -0.01, 0.14);
    headshellBody.castShadow = enableDynamicShadows;
    headshellGroup.add(headshellBody);

    // Finger Lift Lever on headshell
    const fingerLift = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.09, 0.014, 0.025)),
      silverMat
    );
    fingerLift.position.set(-0.08, 0.015, 0.21);
    headshellGroup.add(fingerLift);

    // Red Stylus Cartridge Tip under front of headshell (clear signature accent)
    const redStylus = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.115, 0.068, 0.165)),
      redStylusMat
    );
    redStylus.position.set(0, -0.048, 0.215);
    headshellGroup.add(redStylus);

    const stylusPin = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.008, 0.004, 0.045, 10)),
      silverMat
    );
    stylusPin.position.set(0, -0.088, 0.25);
    stylusPin.rotation.x = 0.25;
    headshellGroup.add(stylusPin);

    // ----------------------------------------------------
    // 8. FRONT-RIGHT VOLUME KNOB (Black + Rose-Gold Cap)
    // ----------------------------------------------------
    const knobX = 1.56;
    const knobZ = 1.08;

    const knobBaseRing = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.20, 0.21, 0.014, 28)),
      darkHardwareMat
    );
    knobBaseRing.position.set(knobX, deckY + 0.007, knobZ);
    turntableGroup.add(knobBaseRing);

    const knobBody = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.145, 0.16, 0.14, 28)),
      darkHardwareMat
    );
    knobBody.position.set(knobX, deckY + 0.075, knobZ);
    knobBody.castShadow = enableDynamicShadows;
    turntableGroup.add(knobBody);

    const knobTop = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.142, 0.145, 0.045, 28)),
      roseGoldMat
    );
    knobTop.position.set(knobX, deckY + 0.165, knobZ);
    turntableGroup.add(knobTop);

    // ----------------------------------------------------
    // 9. REAR HINGES & TRANSPARENT ACRYLIC DUST COVER (~104 DEG OPEN)
    // ----------------------------------------------------
    const hingeGeo = track(new THREE.BoxGeometry(0.32, 0.10, 0.16));
    [-1.45, 1.45].forEach((hx) => {
      const hinge = new THREE.Mesh(hingeGeo, darkHardwareMat);
      hinge.position.set(hx, deckY + 0.03, -baseD / 2 + 0.05);
      turntableGroup.add(hinge);
    });

    const lidPivotGroup = new THREE.Group();
    lidPivotGroup.position.set(0, deckY + 0.05, -baseD / 2 + 0.04);
    lidPivotGroup.rotation.x = -THREE.MathUtils.degToRad(104);
    turntableGroup.add(lidPivotGroup);

    const acrylicMat = track(new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.18,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false
    }));

    const lidEdgeLineMat = track(new THREE.LineBasicMaterial({
      color: 0x52525b,
      transparent: true,
      opacity: 0.28
    }));

    const lidW = 4.46;
    const lidD = 3.52;
    const lidRimH = 0.34;
    const wallT = 0.045;

    const addAcrylicPanel = (w, h, d, px, py, pz, addOutline = true) => {
      const geo = track(new THREE.BoxGeometry(w, h, d));
      const panel = new THREE.Mesh(geo, acrylicMat);
      panel.position.set(px, py, pz);
      lidPivotGroup.add(panel);

      if (addOutline) {
        const edges = track(new THREE.EdgesGeometry(geo));
        const wire = new THREE.LineSegments(edges, lidEdgeLineMat);
        panel.add(wire);
      }
    };

    // Main lid top pane (sits at y = lidRimH when closed; centered z = +lidD / 2)
    addAcrylicPanel(lidW, wallT, lidD, 0, lidRimH, lidD / 2, true);
    // Front rim wall
    addAcrylicPanel(lidW, lidRimH, wallT, 0, lidRimH / 2, lidD - wallT / 2, true);
    // Left & right side rim walls
    addAcrylicPanel(wallT, lidRimH, lidD - wallT, -lidW / 2 + wallT / 2, lidRimH / 2, lidD / 2 - wallT / 2, false);
    addAcrylicPanel(wallT, lidRimH, lidD - wallT,  lidW / 2 - wallT / 2, lidRimH / 2, lidD / 2 - wallT / 2, false);

    // Small black rubber front-lid corner bumpers (matching reference photo)
    const bumperGeo = track(new THREE.BoxGeometry(0.14, 0.08, 0.07));
    [-lidW / 2 + 0.08, lidW / 2 - 0.08].forEach((bx) => {
      const bumper = new THREE.Mesh(bumperGeo, darkHardwareMat);
      bumper.position.set(bx, 0.04, lidD - 0.03);
      lidPivotGroup.add(bumper);
    });

    // ----------------------------------------------------
    // 10. ZOOM TWEEN CONTROLS, WHEEL GUARD & RAYCASTER TAP
    // ----------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const tmpSphericalA = new THREE.Spherical();
    const tmpSphericalB = new THREE.Spherical();
    const tmpSphericalCur = new THREE.Spherical();
    const tmpOffset = new THREE.Vector3();

    // Active smooth camera animation tween (for +, -, Reset)
    let activeTween = null;
    const cancelTween = () => {
      activeTween = null;
    };

    const startSphericalTween = (endRadius, endDir, durationMs) => {
      tmpOffset.copy(camera.position).sub(controls.target);
      tmpSphericalA.setFromVector3(tmpOffset);
      tmpOffset.copy(endDir).normalize().multiplyScalar(endRadius);
      tmpSphericalB.setFromVector3(tmpOffset);

      activeTween = {
        startTime: performance.now(),
        duration: durationMs,
        startRadius: tmpSphericalA.radius,
        startPhi: tmpSphericalA.phi,
        startTheta: tmpSphericalA.theta,
        endRadius: tmpSphericalB.radius,
        endPhi: tmpSphericalB.phi,
        endTheta: tmpSphericalB.theta
      };
    };

    const zoomByFactor = (factor) => {
      const currentBaseRadius = activeTween
        ? activeTween.endRadius
        : camera.position.distanceTo(controls.target);
      const nextRadius = THREE.MathUtils.clamp(
        currentBaseRadius * factor,
        controls.minDistance,
        controls.maxDistance
      );
      const targetDir = camera.position.clone().sub(controls.target).normalize();
      startSphericalTween(nextRadius, targetDir, 200);
    };

    zoomApiRef.current = {
      zoomIn: () => zoomByFactor(0.85),
      zoomOut: () => zoomByFactor(1 / 0.85),
      resetView: () => startSphericalTween(defaultDist, defaultCamDir, 280)
    };

    const triggerColorChange = () => {
      const nextIndex = (colorIndexRef.current + 1) % VINYL_COLORS.length;
      colorIndexRef.current = nextIndex;
      const nextColor = VINYL_COLORS[nextIndex];

      targetFaceColorRef.current.setHex(nextColor.color);
      targetEdgeColorRef.current.setHex(nextColor.edgeColor);
      targetRingColorRef.current.setHex(nextColor.ringColor);
      shineProgressRef.current = 1.0;

      if (onColorChangeRef.current) {
        onColorChangeRef.current(nextColor);
      }
    };

    const activePointers = new Set();
    let activePointerId = null;
    let pointerMoved = false;
    let hadMultiTouch = false;

    const handlePointerDown = (e) => {
      cancelTween();
      activePointers.add(e.pointerId);

      if (activePointers.size > 1) {
        hadMultiTouch = true;
        pointerMoved = true;
        return;
      }

      activePointerId = e.pointerId;
      pointerMoved = false;
      pointerStateRef.current.downX = e.clientX;
      pointerStateRef.current.downY = e.clientY;
      pointerStateRef.current.downTime = performance.now();
    };

    const handlePointerMove = (e) => {
      if (e.pointerId === activePointerId && !pointerMoved) {
        const { downX, downY } = pointerStateRef.current;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
          pointerMoved = true;
        }
      }
    };

    const handlePointerUp = (e) => {
      const wasTracked = e.pointerId === activePointerId;
      activePointers.delete(e.pointerId);

      const { downX, downY, downTime } = pointerStateRef.current;
      const moveDist = Math.hypot(e.clientX - downX, e.clientY - downY);
      const dt = performance.now() - downTime;

      if (wasTracked && !hadMultiTouch && !pointerMoved && moveDist < 6 && dt < 350) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects([vinylMesh, frontLabelMesh], false);
        if (hits.length > 0) {
          triggerColorChange();
        }
      }

      if (activePointers.size === 0) {
        activePointerId = null;
        hadMultiTouch = false;
        pointerMoved = false;
      }
    };

    const handlePointerCancel = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        activePointerId = null;
        hadMultiTouch = false;
        pointerMoved = false;
      }
    };

    // Ctrl/Cmd + Wheel Zoom ONLY; normal wheel scrolls the page normally
    const handleContainerWheelCapture = (e) => {
      if (!(e.ctrlKey || e.metaKey)) {
        // Prevent OrbitControls from intercepting normal page scrolling
        e.stopPropagation();
        return;
      }
      // Prevent browser viewport zoom and allow OrbitControls to smoothly zoom the turntable
      e.preventDefault();
      cancelTween();
    };

    const handleTouchStart = (e) => {
      if (e.touches.length >= 2) {
        hadMultiTouch = true;
        cancelTween();
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length >= 2) {
        // Let OrbitControls handle two-finger pinch without zooming the browser page
        e.preventDefault();
      }
    };

    const domEl = renderer.domElement;
    container.addEventListener('wheel', handleContainerWheelCapture, { capture: true, passive: false });
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointercancel', handlePointerCancel);
    domEl.addEventListener('touchstart', handleTouchStart, { passive: true });
    domEl.addEventListener('touchmove', handleTouchMove, { passive: false });

    // ----------------------------------------------------
    // 11. ANIMATION LOOP + INTERSECTION OBSERVER
    // ----------------------------------------------------
    let animId = null;
    const clock = new THREE.Clock();
    let isVisible = true;
    let playElapsed = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const nowVisible = entry.isIntersecting;
        if (nowVisible && !isVisible) {
          clock.getDelta(); // Reset elapsed delta gap when returning to viewport
        }
        isVisible = nowVisible;
      },
      { threshold: 0.08 }
    );
    observer.observe(container);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const delta = Math.min(clock.getDelta(), 0.05);

      // Smooth vinyl color lerp transition
      const colorLerp = Math.min(1, delta * 10);
      currentFaceColorRef.current.lerp(targetFaceColorRef.current, colorLerp);
      currentEdgeColorRef.current.lerp(targetEdgeColorRef.current, colorLerp);
      currentRingColorRef.current.lerp(targetRingColorRef.current, colorLerp);

      vinylFaceMat.color.copy(currentFaceColorRef.current);
      vinylEdgeMat.color.copy(currentEdgeColorRef.current);
      primaryRingMat.color.copy(currentRingColorRef.current);
      fineRingMat.color.copy(currentRingColorRef.current);

      if (shineProgressRef.current > 0) {
        shineProgressRef.current = Math.max(0, shineProgressRef.current - delta * 2.4);
        const shine = Math.sin(shineProgressRef.current * Math.PI);
        vinylFaceMat.roughness = THREE.MathUtils.lerp(0.22, 0.08, shine);
      } else {
        vinylFaceMat.roughness = 0.22;
      }

      // Spin platter + pink vinyl continuously at ~33 RPM and sway tonearm subtly
      if (!isPausedRef.current) {
        platterSpinGroup.rotation.y -= delta * SPIN_RAD_PER_SEC;
        playElapsed += delta;
        // Subtle 0.35° groove-tracking sway
        tonearmPivotGroup.rotation.y = baseTonearmYaw + Math.sin(playElapsed * 1.4) * 0.006;
      }

      // Active button zoom / reset camera tween
      if (activeTween) {
        const rawT = Math.min(1, (performance.now() - activeTween.startTime) / activeTween.duration);
        const t = easeOutCubic(rawT);

        // Shortest-angle delta around azimuth theta
        let dTheta = activeTween.endTheta - activeTween.startTheta;
        if (dTheta > Math.PI) dTheta -= Math.PI * 2;
        if (dTheta < -Math.PI) dTheta += Math.PI * 2;

        tmpSphericalCur.set(
          THREE.MathUtils.lerp(activeTween.startRadius, activeTween.endRadius, t),
          THREE.MathUtils.lerp(activeTween.startPhi, activeTween.endPhi, t),
          activeTween.startTheta + dTheta * t
        );
        camera.position.copy(controls.target).add(tmpOffset.setFromSpherical(tmpSphericalCur));

        controls.enableDamping = false;
        controls.update();
        controls.enableDamping = true;

        if (rawT >= 1) {
          activeTween = null;
        }
      } else {
        controls.update();
      }

      renderer.render(scene, camera);
    };

    animate();

    // ----------------------------------------------------
    // 12. RESIZE HANDLER & RESOURCE CLEANUP
    // ----------------------------------------------------
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        const limits = fitCamera(w, h, true);
        controls.minDistance = limits.minD;
        controls.maxDistance = limits.maxD;
        controls.update();
        renderer.setSize(w, h);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      observer.disconnect();
      container.removeEventListener('wheel', handleContainerWheelCapture, { capture: true });
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointercancel', handlePointerCancel);
      domEl.removeEventListener('touchstart', handleTouchStart);
      domEl.removeEventListener('touchmove', handleTouchMove);
      controls.removeEventListener('change', updateCamDir);
      controls.dispose();
      zoomApiRef.current = null;
      if (animId) cancelAnimationFrame(animId);

      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });

      if (domEl && domEl.parentNode) {
        domEl.parentNode.removeChild(domEl);
      }
      renderer.dispose();
    };
  }, []);

  if (!isWebGlSupported) {
    return (
      <div className="w-full h-[340px] sm:h-[400px] lg:h-[420px] flex flex-col items-center justify-center p-8 bg-[#fafafa] text-[#0a0a0a] border border-black/15 text-center space-y-4">
        <div className="w-24 h-24 rounded-full border-4 border-black/20 bg-[#f4b6c2] flex items-center justify-center text-[#0a0a0a] font-bold text-xl animate-spin-slow">
          AR
        </div>
        <p className="text-zinc-600 text-xs">
          3D WebGL mode isn&apos;t supported on this device.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      role="region"
      aria-label="Interactive 3D Turntable. Tap vinyl to change color, drag to rotate, pinch or Ctrl + scroll to zoom."
      style={{ touchAction: 'pan-y' }}
      className="w-full h-[340px] sm:h-[400px] lg:h-[420px] relative cursor-grab active:cursor-grabbing select-none overflow-hidden"
    />
  );
});

VinylScene.displayName = 'VinylScene';

export default VinylScene;
