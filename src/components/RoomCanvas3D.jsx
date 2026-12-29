// RoomCanvas3D.jsx - Interactive Three.js 3D & 2D Floor Plan Visualizer with free drag placement
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { useDorm } from '../context/DormContext';
import { DESIGN_THEMES } from '../data/themesData';
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { getPlacementIssues, getFootprint, ROOM_BOUNDS, DOOR, CLOSET, nearestSnapTarget } from '../utils/roomPhysics';
import { 
  Layers, 
  Compass, 
  RotateCw, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight, 
  Sun, 
  Moon, 
  ShieldAlert, 
  User, 
  Move,
  CheckCircle,
  Sparkles,
  ExternalLink
} from 'lucide-react';

// Real product photos (Amazon CDN sends Access-Control-Allow-Origin: *) for wall art, cached by URL.
// The drawn artwork shows until the photo arrives, and stays if the photo fails to load.
const photoCache = new Map();
function applyProductPhoto(url, material, planeW, planeH) {
  let entry = photoCache.get(url);
  if (!entry) {
    entry = { tex: null, failed: false, waiters: new Set() };
    photoCache.set(url, entry);
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      url,
      tex => {
        tex.colorSpace = THREE.SRGBColorSpace;
        entry.tex = tex;
        entry.waiters.forEach(fn => fn(tex));
        entry.waiters.clear();
      },
      undefined,
      () => {
        entry.failed = true;
        entry.waiters.clear();
      }
    );
  }
  const apply = tex => {
    // Cover-fit the photo onto the poster face
    const fitted = tex.clone();
    fitted.colorSpace = THREE.SRGBColorSpace;
    const imgAspect = (tex.image?.width || 1) / (tex.image?.height || 1);
    const planeAspect = planeW / planeH;
    if (imgAspect > planeAspect) {
      fitted.repeat.set(planeAspect / imgAspect, 1);
      fitted.offset.set((1 - planeAspect / imgAspect) / 2, 0);
    } else {
      fitted.repeat.set(1, imgAspect / planeAspect);
      fitted.offset.set(0, (1 - imgAspect / planeAspect) / 2);
    }
    fitted.needsUpdate = true;
    material.map = fitted;
    material.color.set(0xffffff);
    material.needsUpdate = true;
  };
  if (entry.tex) apply(entry.tex);
  else if (!entry.failed) entry.waiters.add(apply);
}

// Printed artwork for wall items, drawn once per type and cached
const artTextureCache = {};
function getArtTexture(type) {
  if (artTextureCache[type]) return artTextureCache[type];
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const g = c.getContext('2d');
  if (type === 'gallery') {
    g.fillStyle = '#F3EADC';
    g.fillRect(0, 0, 256, 320);
    const leaf = ['#6E8F5C', '#8FA58A', '#E06B4A', '#6E8F5C', '#F1B84B', '#8FA58A'];
    [[16, 20], [96, 20], [176, 20], [16, 170], [96, 170], [176, 170]].forEach(([x, y], i) => {
      g.fillStyle = '#C39A72';
      g.fillRect(x, y, 64, 130);
      g.fillStyle = '#FFFFFF';
      g.fillRect(x + 6, y + 6, 52, 118);
      g.fillStyle = leaf[i];
      g.beginPath();
      g.ellipse(x + 32, y + 65, 12, 30, 0.3, 0, Math.PI * 2);
      g.fill();
    });
  } else if (type === 'pennant') {
    g.fillStyle = '#1F2244';
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = '#F0E2CC';
    g.font = 'bold 44px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('FALCONS', 110, 175);
  } else {
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = '#E06B4A';
    g.beginPath();
    g.arc(90, 110, 56, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1F2244';
    g.fillRect(120, 150, 90, 130);
    g.fillStyle = '#F1B84B';
    g.fillRect(50, 200, 80, 60);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  artTextureCache[type] = tex;
  return tex;
}

export default function RoomCanvas3D() {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const meshesMapRef = useRef(new Map());
  const floorRef = useRef(null);
  const lightsGroupRef = useRef(null);
  const clearanceGroupRef = useRef(null);
  const wallGroupsRef = useRef([]);
  const gridRef = useRef(null);
  const frameDefaultRef = useRef(null);
  const userMovedCameraRef = useRef(false);
  const viewModeRef = useRef('3d-dollhouse');

  // Dragging state refs (avoids re-triggering useEffect)
  const isDraggingRef = useRef(false);
  const draggedItemIdRef = useRef(null);
  const dragPlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const planeIntersectPointRef = useRef(new THREE.Vector3());
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const dragOffsetRef = useRef({ x: 0, z: 0 });
  const roomItemsRef = useRef([]);
  const [ghostTick, setGhostTick] = useState(0);
  const dragWallOffsetRef = useRef({ along: 0, y: 0 });
  const glassMatRef = useRef(null);
  const clearanceMatsRef = useRef([]); // unlit floor overlays, dimmed at night so they don't read as light
  const wallMatsRef = useRef(null);
  const fitFloorPlanRef = useRef(null);
  const windowTexRef = useRef({ day: null, night: null });
  // First-person walk state
  const walkRef = useRef({ yaw: 0, pitch: -0.08, pos: new THREE.Vector3(), keys: new Set(), tapped: new Set(), looking: false, lastX: 0, lastY: 0 });

  const {
    roomItems,
    selectedItemId,
    setSelectedItemId,
    moveItem,
    moveWallItem,
    activeLayoutRef,
    rotateItem,
    removeItem,
    viewMode,
    setViewMode,
    cameraPreset,
    setCameraPreset,
    atmosphereMode,
    setAtmosphereMode,
    showClearanceZones,
    setShowClearanceZones,
    shoppingList,
    selectedThemeId
  } = useDorm();

  // Setup Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#FBF6EE');
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 120);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 4;
    controls.maxDistance = 48;
    controls.target.set(0, 1.5, 0);
    controlsRef.current = controls;
    // Once the user orbits/zooms, stop auto-reframing on resize so we never fight their camera
    controls.addEventListener('start', () => { userMovedCameraRef.current = true; });

    // Frame the whole 12x16 room from an elevated 3/4 angle. The room's bounding sphere must fit
    // inside BOTH the vertical and horizontal field of view, so narrow canvases pull the camera back.
    // Floor plan: top-down camera far enough that the whole room — including the tops of the
    // 8.5 ft walls, which sit closer to the camera — fits the canvas, with room for the overlay bar
    fitFloorPlanRef.current = () => {
      const halfV = THREE.MathUtils.degToRad(camera.fov / 2);
      const tanV = Math.tan(halfV);
      const halfL = ROOM_BOUNDS.length / 2 + 0.8;
      const halfW = ROOM_BOUNDS.width / 2 + 0.8;
      const dist = Math.max(halfL / tanV, halfW / (tanV * camera.aspect)) * 1.15 + ROOM_BOUNDS.height;
      camera.position.set(0, dist, 0.001);
      camera.lookAt(0, 0, 0);
      controls.target.set(0, 0, 0);
    };

    frameDefaultRef.current = () => {
      const aspect = camera.aspect || 1;
      const roomRadius = Math.hypot(ROOM_BOUNDS.width / 2, ROOM_BOUNDS.length / 2, 4.25) + 0.6;
      const halfV = THREE.MathUtils.degToRad(camera.fov / 2);
      const halfH = Math.atan(Math.tan(halfV) * aspect);
      const dist = roomRadius / Math.sin(Math.min(halfV, halfH));
      const dir = new THREE.Vector3(0.55, 0.62, 0.66).normalize();
      camera.position.copy(dir.multiplyScalar(dist)).add(new THREE.Vector3(0, 1.5, 0));
      controls.target.set(0, 1.5, 0);
      camera.lookAt(0, 1.5, 0);
    };
    frameDefaultRef.current();

    // Lights Group
    const lightsGroup = new THREE.Group();
    lightsGroup.name = 'lights_group';
    scene.add(lightsGroup);
    lightsGroupRef.current = lightsGroup;

    // ----------------------------------------------------
    // BUILD ROOM ARCHITECTURE (Bentley Miller Hall 12ft x 16ft)
    // Clean "architect's model" shell with dollhouse cutaway walls
    // ----------------------------------------------------
    const roomGroup = new THREE.Group();
    roomGroup.name = 'room_architecture';

    const roomW = ROOM_BOUNDS.width; // feet
    const roomL = ROOM_BOUNDS.length; // feet
    const roomH = 8.5; // feet
    const wallT = 0.35; // wall thickness
    const stubH = 0.6; // height of the always-visible cut wall stub

    // Soft contact shadow under the model
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    const sGrad = sCtx.createRadialGradient(128, 128, 30, 128, 128, 128);
    sGrad.addColorStop(0, 'rgba(31,34,68,0.22)');
    sGrad.addColorStop(1, 'rgba(31,34,68,0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const groundShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(roomW * 2.1, roomL * 1.9),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
    );
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = -0.36;
    roomGroup.add(groundShadow);

    // Base slab (model plinth)
    const slab = new THREE.Mesh(
      new RoundedBoxGeometry(roomW + wallT * 2 + 0.3, 0.35, roomL + wallT * 2 + 0.3, 2, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xf0e2cc, roughness: 0.95 })
    );
    slab.position.y = -0.18;
    slab.receiveShadow = true;
    roomGroup.add(slab);

    // Floor (Light oak planks)
    const plankCanvas = document.createElement('canvas');
    plankCanvas.width = 768;
    plankCanvas.height = 1024;
    const pCtx = plankCanvas.getContext('2d');
    pCtx.fillStyle = '#E3CBA8';
    pCtx.fillRect(0, 0, 768, 1024);
    const plankW = 768 / 24;
    const plankTones = ['#E6CFAD', '#DEC39E', '#E9D4B4', '#DCC09A', '#E2C9A5'];
    for (let col = 0; col < 24; col++) {
      let yPos = -((col * 137) % 300);
      while (yPos < 1024) {
        const len = 260 + ((col * 53 + yPos) % 180);
        pCtx.fillStyle = plankTones[(col * 7 + Math.abs(yPos)) % plankTones.length];
        pCtx.fillRect(col * plankW, yPos, plankW, len);
        pCtx.fillStyle = 'rgba(120,85,50,0.18)';
        pCtx.fillRect(col * plankW, yPos, plankW, 1.5);
        yPos += len;
      }
      pCtx.fillStyle = 'rgba(120,85,50,0.16)';
      pCtx.fillRect(col * plankW, 0, 1.2, 1024);
    }
    const floorTex = new THREE.CanvasTexture(plankCanvas);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    floorTex.anisotropy = 8;
    const floorGeo = new THREE.PlaneGeometry(roomW, roomL);
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75, metalness: 0 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.name = 'floor';
    roomGroup.add(floor);
    floorRef.current = floor;

    // Floor Grid (1 foot) - only shown in the 2D floor plan
    const gridHelper = new THREE.GridHelper(roomL, roomL, 0x1f2244, 0x1f2244);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.14;
    gridHelper.position.y = 0.01;
    gridHelper.scale.set(roomW / roomL, 1, 1);
    gridHelper.visible = false;
    roomGroup.add(gridHelper);
    gridRef.current = gridHelper;

    // Walls: each wall is a group that hides when the camera is outside it (dollhouse cutaway),
    // with a short stub that always stays visible so the plan outline reads clearly.
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf6f1ea, roughness: 0.92 });
    const wallCapMat = new THREE.MeshStandardMaterial({ color: 0xeadfcf, roughness: 0.95 });
    wallMatsRef.current = { wallMat, wallCapMat };
    const wallGroups = [];
    const makeWall = (normal, point, name) => {
      const group = new THREE.Group();
      const stub = new THREE.Group();
      roomGroup.add(group);
      roomGroup.add(stub);
      wallGroups.push({ group, normal, point, name });
      return { group, stub };
    };
    const addWallSegment = (wall, cx, cz, sx, sz, y0, y1) => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(sx, y1 - y0, sz), wallMat);
      seg.position.set(cx, (y0 + y1) / 2, cz);
      seg.receiveShadow = true;
      wall.group.add(seg);
      if (y0 < stubH) {
        const s = new THREE.Mesh(new THREE.BoxGeometry(sx, stubH - y0, sz), wallCapMat);
        s.position.set(cx, (y0 + stubH) / 2, cz);
        s.receiveShadow = true;
        wall.stub.add(s);
      }
    };

    const fullW = roomW + wallT * 2;
    const northWall = makeWall(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, -roomL / 2), 'north');
    const southWall = makeWall(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, roomL / 2), 'south');
    const westWall = makeWall(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(-roomW / 2, 0, 0), 'west');
    const eastWall = makeWall(new THREE.Vector3(1, 0, 0), new THREE.Vector3(roomW / 2, 0, 0), 'east');

    // North wall with window opening (window 4.5 wide, from y=2.8 to 6.8)
    const nz = -roomL / 2 - wallT / 2;
    const winHalf = 2.25;
    addWallSegment(northWall, (-fullW / 2 - winHalf) / 2, nz, fullW / 2 - winHalf, wallT, 0, roomH);
    addWallSegment(northWall, (fullW / 2 + winHalf) / 2, nz, fullW / 2 - winHalf, wallT, 0, roomH);
    addWallSegment(northWall, 0, nz, winHalf * 2, wallT, 0, 2.8);
    addWallSegment(northWall, 0, nz, winHalf * 2, wallT, 6.8, roomH);

    // South wall with door opening (door 3ft wide centered at x=-3.5)
    const sz = roomL / 2 + wallT / 2;
    const doorL = DOOR.minX, doorR = DOOR.maxX;
    addWallSegment(southWall, (-fullW / 2 + doorL) / 2, sz, doorL + fullW / 2, wallT, 0, roomH);
    addWallSegment(southWall, (doorR + fullW / 2) / 2, sz, fullW / 2 - doorR, wallT, 0, roomH);
    addWallSegment(southWall, (doorL + doorR) / 2, sz, doorR - doorL, wallT, 7.0, roomH);

    // West / East walls
    addWallSegment(westWall, -roomW / 2 - wallT / 2, 0, wallT, roomL, 0, roomH);
    addWallSegment(eastWall, roomW / 2 + wallT / 2, 0, wallT, roomL, 0, roomH);

    // Window Frame (white trim) + sill
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    [
      [0, 6.85, 4.7, 0.18], [0, 2.75, 4.7, 0.18], [-2.3, 4.8, 0.18, 4.2], [2.3, 4.8, 0.18, 4.2], [0, 4.8, 0.08, 4.0]
    ].forEach(([x, y, w, h]) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, wallT + 0.08), trimMat);
      t.position.set(x, y, nz);
      northWall.group.add(t);
    });
    const sill = new THREE.Mesh(new RoundedBoxGeometry(5.0, 0.12, 0.7, 2, 0.04), trimMat);
    sill.position.set(0, 2.72, -roomL / 2 + 0.2);
    sill.castShadow = true;
    northWall.group.add(sill);

    // Scenic Bentley Campus Canvas Texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 340);
    skyGrad.addColorStop(0, '#9CC9E6');
    skyGrad.addColorStop(1, '#F8E6CF');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#7FA36B';
    ctx.beginPath();
    ctx.arc(140, 450, 170, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6C9160';
    ctx.beginPath();
    ctx.arc(390, 430, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#93B47C';
    ctx.fillRect(0, 400, 512, 112);

    const glassTex = new THREE.CanvasTexture(canvas);
    glassTex.colorSpace = THREE.SRGBColorSpace;

    // Night view: navy sky, moon, stars, dark campus silhouette
    const nightCanvas = document.createElement('canvas');
    nightCanvas.width = 512;
    nightCanvas.height = 512;
    const nCtx = nightCanvas.getContext('2d');
    const nightGrad = nCtx.createLinearGradient(0, 0, 0, 420);
    nightGrad.addColorStop(0, '#0E1030');
    nightGrad.addColorStop(1, '#2E3466');
    nCtx.fillStyle = nightGrad;
    nCtx.fillRect(0, 0, 512, 512);
    nCtx.fillStyle = '#FFFFFF';
    [[60, 60, 2], [130, 120, 1.5], [210, 40, 2], [300, 90, 1.5], [420, 50, 2], [460, 150, 1.5], [90, 200, 1.5], [250, 180, 2], [360, 220, 1.5], [180, 260, 1.2]].forEach(([x, y, r]) => {
      nCtx.beginPath();
      nCtx.arc(x, y, r, 0, Math.PI * 2);
      nCtx.fill();
    });
    nCtx.fillStyle = '#F7EBC8';
    nCtx.beginPath();
    nCtx.arc(380, 120, 34, 0, Math.PI * 2);
    nCtx.fill();
    nCtx.fillStyle = '#0E1030';
    nCtx.beginPath();
    nCtx.arc(396, 108, 30, 0, Math.PI * 2);
    nCtx.fill();
    nCtx.fillStyle = '#1A1C3D';
    nCtx.beginPath();
    nCtx.arc(140, 470, 170, 0, Math.PI * 2);
    nCtx.arc(390, 450, 190, 0, Math.PI * 2);
    nCtx.fill();
    nCtx.fillStyle = '#F1B84B';
    [[300, 330], [330, 330], [300, 360], [360, 345]].forEach(([x, y]) => nCtx.fillRect(x, y, 10, 14)); // distant lit windows
    const nightTex = new THREE.CanvasTexture(nightCanvas);
    nightTex.colorSpace = THREE.SRGBColorSpace;
    windowTexRef.current = { day: glassTex, night: nightTex };

    const glassMat = new THREE.MeshBasicMaterial({ map: glassTex, side: THREE.DoubleSide, toneMapped: false });
    glassMatRef.current = glassMat;
    const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.0), glassMat);
    windowGlass.position.set(0, 4.8, nz - 0.05);
    northWall.group.add(windowGlass);

    // Horizontal Blinds (partly raised)
    const blindsMat = new THREE.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.6 });
    for (let b = 0; b < 8; b++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.06, 0.12), blindsMat);
      slat.position.set(0, 6.65 - b * 0.13, -roomL / 2 + 0.12);
      slat.rotation.x = 0.35;
      northWall.group.add(slat);
    }

    // Heating Radiator under window
    const radiator = new THREE.Mesh(
      new RoundedBoxGeometry(3.2, 1.4, 0.5, 2, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xf2ece3, roughness: 0.5 })
    );
    radiator.position.set(0, 0.85, -roomL / 2 + 0.3);
    radiator.castShadow = true;
    radiator.receiveShadow = true;
    northWall.group.add(radiator);

    // East Built-in Closets (Miller Hall signature) - cut away with the east wall, footprint stays
    const closetMat = new THREE.MeshStandardMaterial({ color: 0xece4d8, roughness: 0.8 });
    const closet = new THREE.Mesh(new RoundedBoxGeometry(2.0, 7.0, CLOSET.maxZ - CLOSET.minZ, 2, 0.06), closetMat);
    closet.position.set(roomW / 2 - 1.0, 3.5, (CLOSET.minZ + CLOSET.maxZ) / 2);
    closet.castShadow = true;
    closet.receiveShadow = true;
    eastWall.group.add(closet);
    const closetStub = new THREE.Mesh(new THREE.BoxGeometry(2.0, stubH, CLOSET.maxZ - CLOSET.minZ), wallCapMat);
    closetStub.position.set(roomW / 2 - 1.0, stubH / 2, (CLOSET.minZ + CLOSET.maxZ) / 2);
    closetStub.receiveShadow = true;
    eastWall.stub.add(closetStub);
    const closetLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 6.6, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xc9b9a3 })
    );
    closetLine.position.set(roomW / 2 - 2.01, 3.5, (CLOSET.minZ + CLOSET.maxZ) / 2);
    eastWall.group.add(closetLine);
    [-0.25, 0.25].map(o => (CLOSET.minZ + CLOSET.maxZ) / 2 + o).forEach((zz) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshStandardMaterial({ color: 0x1f2244, roughness: 0.4 }));
      knob.position.set(roomW / 2 - 2.04, 3.6, zz);
      eastWall.group.add(knob);
    });

    // South wall door (wood) + lever handle
    const doorMat = new THREE.MeshStandardMaterial({ color: 0xd9bf9b, roughness: 0.7 });
    const door = new THREE.Mesh(new RoundedBoxGeometry(doorR - doorL - 0.1, 6.95, 0.15, 2, 0.04), doorMat);
    door.position.set((doorL + doorR) / 2, 3.48, roomL / 2 + 0.02);
    door.castShadow = true;
    southWall.group.add(door);

    const leverMat = new THREE.MeshStandardMaterial({ color: 0x1f2244, metalness: 0.4, roughness: 0.35 });
    const leverStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2), leverMat);
    leverStem.rotation.x = Math.PI / 2;
    leverStem.position.set(doorR - 0.4, 3.2, roomL / 2 - 0.1);
    southWall.group.add(leverStem);
    const leverBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5), leverMat);
    leverBar.rotation.z = Math.PI / 2;
    leverBar.position.set(doorR - 0.6, 3.2, roomL / 2 - 0.18);
    southWall.group.add(leverBar);

    // Bentley Collegiate Framed Art on West Wall
    const artFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.5, 3.5),
      new THREE.MeshStandardMaterial({ color: 0x7a5c44, roughness: 0.6 })
    );
    artFrame.position.set(-roomW / 2 + 0.04, 5.0, 0);
    westWall.group.add(artFrame);

    const artCanvas = document.createElement('canvas');
    artCanvas.width = 512;
    artCanvas.height = 360;
    const aCtx = artCanvas.getContext('2d');
    aCtx.fillStyle = '#1F2244';
    aCtx.fillRect(0, 0, 512, 360);
    aCtx.fillStyle = '#FBF6EE';
    aCtx.font = 'bold 36px sans-serif';
    aCtx.textAlign = 'center';
    aCtx.fillText('BENTLEY UNIVERSITY', 256, 140);
    aCtx.font = 'bold 20px sans-serif';
    aCtx.fillStyle = '#F4A784';
    aCtx.fillText('NATHAN R. MILLER HALL • ROOM 204', 256, 185);
    aCtx.fillStyle = '#F1B84B';
    aCtx.fillRect(70, 210, 372, 4);
    aCtx.fillStyle = '#F0E2CC';
    aCtx.font = '16px monospace';
    aCtx.fillText('FALCONS • CLASS OF 2029', 256, 250);

    const artTex = new THREE.CanvasTexture(artCanvas);
    artTex.colorSpace = THREE.SRGBColorSpace;
    const artPoster = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 2.2),
      new THREE.MeshBasicMaterial({ map: artTex, toneMapped: false })
    );
    artPoster.rotation.y = Math.PI / 2;
    artPoster.position.set(-roomW / 2 + 0.09, 5.0, 0);
    westWall.group.add(artPoster);

    wallGroupsRef.current = wallGroups;
    scene.add(roomGroup);

    // ----------------------------------------------------
    // ARCHITECTURAL CLEARANCE ZONES GROUP
    // ----------------------------------------------------
    const clearanceGroup = new THREE.Group();
    clearanceGroup.name = 'clearance_zones';

    // 1. Entrance Door Swing Arc (3.0 ft swing radius)
    const swingGeo = new THREE.RingGeometry(0.2, doorR - doorL, 32, 1, 0, Math.PI / 2);
    const swingMat = new THREE.MeshBasicMaterial({
      color: 0xf1b84b,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    const doorSwing = new THREE.Mesh(swingGeo, swingMat);
    doorSwing.rotation.x = -Math.PI / 2;
    doorSwing.position.set(doorL, 0.012, roomL / 2); // hinge at the door's west edge, swinging into the room
    clearanceGroup.add(doorSwing);

    // 2. Closet Door Clearance Zone (2ft depth in front of closet)
    const closetZoneGeo = new THREE.PlaneGeometry(2.2, CLOSET.maxZ - CLOSET.minZ);
    const closetZoneMat = new THREE.MeshBasicMaterial({
      color: 0xe06b4a,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    });
    const closetZone = new THREE.Mesh(closetZoneGeo, closetZoneMat);
    closetZone.rotation.x = -Math.PI / 2;
    closetZone.position.set(roomW / 2 - 2.1, 0.012, (CLOSET.minZ + CLOSET.maxZ) / 2);
    clearanceGroup.add(closetZone);

    clearanceMatsRef.current = [swingMat, closetZoneMat];
    scene.add(clearanceGroup);
    clearanceGroupRef.current = clearanceGroup;

    // ----------------------------------------------------
    // HYBRID DIRECT DRAG & SNAP POINTER EVENT LISTENERS
    // ----------------------------------------------------
    const domElement = renderer.domElement;

    // Which visible wall is under a ray, and where on it (along-wall coordinate + height)
    const pickWall = (ray) => {
      const o = ray.origin;
      const d = ray.direction;
      const walls = [
        { wall: 'north', axis: 'z', at: -roomL / 2, normal: new THREE.Vector3(0, 0, -1) },
        { wall: 'south', axis: 'z', at: roomL / 2, normal: new THREE.Vector3(0, 0, 1) },
        { wall: 'west', axis: 'x', at: -roomW / 2, normal: new THREE.Vector3(-1, 0, 0) },
        { wall: 'east', axis: 'x', at: roomW / 2, normal: new THREE.Vector3(1, 0, 0) }
      ];
      let best = null;
      walls.forEach(w => {
        // Skip walls cut away for the dollhouse view (camera is outside them)
        const camSide = (w.axis === 'z' ? camera.position.z - w.at : camera.position.x - w.at) * (w.axis === 'z' ? w.normal.z : w.normal.x);
        if (camSide > 0.2) return;
        const dc = w.axis === 'z' ? d.z : d.x;
        if (Math.abs(dc) < 1e-6) return;
        const t = (w.at - (w.axis === 'z' ? o.z : o.x)) / dc;
        if (t <= 0) return;
        const pt = o.clone().addScaledVector(d, t);
        const along = w.axis === 'z' ? pt.x : pt.z;
        const half = w.axis === 'z' ? roomW / 2 : roomL / 2;
        if (Math.abs(along) > half + 0.5 || pt.y < -0.5 || pt.y > roomH + 0.5) return;
        if (!best || t < best.t) best = { wall: w.wall, along, y: pt.y, t };
      });
      return best;
    };
    const alongOf = (item) => (item.wall === 'north' || item.wall === 'south' ? item.x : item.z);

    const setMouse = (event) => {
      const rect = domElement.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
    };

    const handlePointerDown = (event) => {
      // Walk mode: drag anywhere to look around
      if (viewModeRef.current === 'walkthrough') {
        const walk = walkRef.current;
        walk.looking = true;
        walk.lastX = event.clientX;
        walk.lastY = event.clientY;
        return;
      }

      setMouse(event);
      const interactiveMeshes = [];
      meshesMapRef.current.forEach((mesh, key) => { if (!String(key).startsWith('warn-') && key !== 'snap-ghost') interactiveMeshes.push(mesh); });

      const intersects = raycasterRef.current.intersectObjects(interactiveMeshes, true);

      if (intersects.length > 0) {
        let hitObj = intersects[0].object;
        while (hitObj && !hitObj.userData?.itemId && hitObj.parent) {
          hitObj = hitObj.parent;
        }
        if (hitObj && hitObj.userData?.itemId) {
          const itemId = hitObj.userData.itemId;
          setSelectedItemId(itemId);
          isDraggingRef.current = true;
          draggedItemIdRef.current = itemId;
          // Remember where on the item it was grabbed so it doesn't jump to the cursor
          const grabbed = roomItemsRef.current.find(i => i.id === itemId);
          if (grabbed?.mount === 'wall') {
            const wallHit = pickWall(raycasterRef.current.ray);
            dragWallOffsetRef.current = wallHit && wallHit.wall === grabbed.wall
              ? { along: alongOf(grabbed) - wallHit.along, y: grabbed.y - wallHit.y }
              : { along: 0, y: -grabbed.height / 2 };
          } else {
            const hit = new THREE.Vector3();
            if (grabbed && raycasterRef.current.ray.intersectPlane(dragPlaneRef.current, hit)) {
              dragOffsetRef.current = { x: grabbed.x - hit.x, z: grabbed.z - hit.z };
            } else {
              dragOffsetRef.current = { x: 0, z: 0 };
            }
          }
          controls.enabled = false; // Disable orbit camera while dragging
        }
      }
    };

    const handlePointerMove = (event) => {
      const walk = walkRef.current;
      if (walk.looking) {
        walk.yaw -= (event.clientX - walk.lastX) * 0.005;
        walk.pitch = Math.max(-1.2, Math.min(1.2, walk.pitch - (event.clientY - walk.lastY) * 0.005));
        walk.lastX = event.clientX;
        walk.lastY = event.clientY;
        return;
      }
      if (!isDraggingRef.current || !draggedItemIdRef.current) return;

      setMouse(event);
      const dragged = roomItemsRef.current.find(i => i.id === draggedItemIdRef.current);

      if (dragged?.mount === 'wall') {
        // Slide along whichever wall is under the cursor; vertical motion changes height
        const wallHit = pickWall(raycasterRef.current.ray);
        if (wallHit) {
          const off = dragWallOffsetRef.current;
          moveWallItem(dragged.id, wallHit.wall, wallHit.along + off.along, wallHit.y + off.y);
        }
        return;
      }

      // Raycast against ground plane
      if (raycasterRef.current.ray.intersectPlane(dragPlaneRef.current, planeIntersectPointRef.current)) {
        const pt = planeIntersectPointRef.current;
        moveItem(draggedItemIdRef.current, pt.x + dragOffsetRef.current.x, pt.z + dragOffsetRef.current.z, true);
      }
    };

    const handlePointerUp = () => {
      walkRef.current.looking = false;
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        draggedItemIdRef.current = null;
        controls.enabled = viewModeRef.current !== 'walkthrough'; // Re-enable orbit camera
        setGhostTick(t => t + 1); // clear the snap ghost
      }
    };

    // Walk mode keyboard (ignored while typing in the chat or any field)
    const WALK_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
    const isTyping = () => {
      const el = document.activeElement;
      return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    };
    const handleKeyDown = (event) => {
      if (viewModeRef.current !== 'walkthrough' || isTyping()) return;
      const key = event.key.toLowerCase();
      if (!WALK_KEYS.includes(key)) return;
      event.preventDefault();
      walkRef.current.keys.add(key);
      walkRef.current.tapped.add(key); // a quick tap still moves for at least one frame
    };
    const handleKeyUp = (event) => walkRef.current.keys.delete(event.key.toLowerCase());
    const handleBlur = () => walkRef.current.keys.clear();

    domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    // Animation Loop
    let animationFrameId;
    let lastTime = performance.now();
    const tmpVec = new THREE.Vector3();
    const wallVisible = {};
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (viewModeRef.current === 'walkthrough') {
        const walk = walkRef.current;
        const held = walk.keys;
        const k = { has: key => held.has(key) || walk.tapped.has(key) };
        const fwd = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0);
        const side = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0);
        if (fwd || side) {
          const speed = 5 * dt; // ft per second
          walk.pos.x += (-Math.sin(walk.yaw) * fwd + Math.cos(walk.yaw) * side) * speed;
          walk.pos.z += (-Math.cos(walk.yaw) * fwd - Math.sin(walk.yaw) * side) * speed;
          walk.pos.x = Math.max(ROOM_BOUNDS.minX + 0.6, Math.min(ROOM_BOUNDS.maxX - 0.6, walk.pos.x));
          walk.pos.z = Math.max(ROOM_BOUNDS.minZ + 0.6, Math.min(ROOM_BOUNDS.maxZ - 0.6, walk.pos.z));
        }
        walk.tapped.clear();
        camera.position.copy(walk.pos);
        camera.lookAt(
          walk.pos.x - Math.sin(walk.yaw) * Math.cos(walk.pitch),
          walk.pos.y + Math.sin(walk.pitch),
          walk.pos.z - Math.cos(walk.yaw) * Math.cos(walk.pitch)
        );
      } else {
        controls.update();
      }

      // Dollhouse cutaway: hide any wall the camera is standing outside of (and anything hung on it)
      wallGroupsRef.current.forEach(({ group, normal, point, name }) => {
        tmpVec.subVectors(camera.position, point);
        group.visible = tmpVec.dot(normal) <= 0.2;
        wallVisible[name] = group.visible;
      });
      meshesMapRef.current.forEach((obj) => {
        if (obj.userData?.wall) obj.visible = wallVisible[obj.userData.wall] !== false;
      });
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (!userMovedCameraRef.current && viewModeRef.current === '3d-dollhouse') {
        frameDefaultRef.current?.();
        controls.update();
      } else if (viewModeRef.current === '2d-floorplan') {
        fitFloorPlanRef.current?.();
        controls.update();
      }
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
    };
  }, []);

  // Update Atmosphere Lighting (Daylight vs. Cozy Evening)
  useEffect(() => {
    const lightsGroup = lightsGroupRef.current;
    const scene = sceneRef.current;
    if (!lightsGroup || !scene) return;

    // Clear existing lights
    while (lightsGroup.children.length > 0) {
      lightsGroup.remove(lightsGroup.children[0]);
    }

    // Clearance overlays are unlit; at night they'd look like glowing patches, so dim and darken them
    clearanceMatsRef.current.forEach((m, i) => {
      const night = atmosphereMode === 'cozy-evening';
      m.color.set(i === 0 ? (night ? 0x6b5a3a : 0xf1b84b) : night ? 0x5e3a35 : 0xe06b4a);
      m.opacity = night ? 0.22 : i === 0 ? 0.45 : 0.25;
      m.needsUpdate = true;
    });

    // Window shows the night sky after dark, the campus view by day
    if (glassMatRef.current) {
      const tex = windowTexRef.current;
      glassMatRef.current.map = atmosphereMode === 'cozy-evening' ? tex.night : tex.day;
      glassMatRef.current.needsUpdate = true;
    }

    if (atmosphereMode === 'cozy-evening') {
      scene.background = new THREE.Color('#2A2B45');

      // Dusky fill so the room still reads
      lightsGroup.add(new THREE.HemisphereLight(0x8a8fc4, 0x3a2a22, 0.9));

      // Cool moonlight through the north window
      const moon = new THREE.DirectionalLight(0x9fb2ff, 0.35);
      moon.position.set(-4, 12, -14);
      lightsGroup.add(moon);

      // No extra fixtures here: lamps and string lights glow only if they are items in the room
    } else {
      // Daylight study mode
      scene.background = new THREE.Color('#FBF6EE');

      // Soft sky / bounce fill
      lightsGroup.add(new THREE.HemisphereLight(0xfffaf0, 0xd9c2a3, 1.5));

      // Warm sun pouring in through the north window
      const sun = new THREE.DirectionalLight(0xffe0b8, 2.4);
      sun.position.set(-5, 15, -14);
      sun.target.position.set(0, 0, 0);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 2048;
      sun.shadow.mapSize.height = 2048;
      sun.shadow.camera.left = -13;
      sun.shadow.camera.right = 13;
      sun.shadow.camera.top = 13;
      sun.shadow.camera.bottom = -13;
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 50;
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.03;
      lightsGroup.add(sun);
      lightsGroup.add(sun.target);

      // Gentle front fill from the viewer side (no shadows)
      const fill = new THREE.DirectionalLight(0xfff3e6, 0.6);
      fill.position.set(12, 10, 14);
      lightsGroup.add(fill);
    }
  }, [atmosphereMode]);

  // Walls take the selected style's wall tint (Basic Room keeps the default warm white)
  useEffect(() => {
    const mats = wallMatsRef.current;
    if (!mats) return;
    const theme = DESIGN_THEMES.find(t => t.id === selectedThemeId);
    const wall = theme && !theme.isBasic && theme.palette?.wallColor ? new THREE.Color(theme.palette.wallColor) : new THREE.Color(0xf6f1ea);
    mats.wallMat.color.copy(wall);
    mats.wallCapMat.color.copy(wall).lerp(new THREE.Color(0x1f2244), 0.08);
  }, [selectedThemeId]);

  // Toggle Clearance Zones visibility
  useEffect(() => {
    if (clearanceGroupRef.current) {
      clearanceGroupRef.current.visible = showClearanceZones;
    }
  }, [showClearanceZones]);

  // Camera presets & View mode
  useEffect(() => {
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;

    if (gridRef.current) gridRef.current.visible = viewMode === '2d-floorplan';
    viewModeRef.current = viewMode;
    userMovedCameraRef.current = false; // switching views resets to a framed camera

    controls.enabled = true;
    if (viewMode === '2d-floorplan') {
      // 2D Architectural Plan
      fitFloorPlanRef.current?.();
      controls.enableRotate = false;
    } else if (viewMode === 'walkthrough') {
      // First-person: start just inside the door at eye height, looking at the window.
      // The animation loop drives the camera from walkRef (WASD / arrows + drag to look).
      const walk = walkRef.current;
      walk.pos.set(0, 5.2, ROOM_BOUNDS.length / 2 - 1.2);
      walk.yaw = 0;
      walk.pitch = -0.08;
      walk.keys.clear();
      controls.enabled = false;
      return;
    } else {
      // 3D Dollhouse
      controls.enableRotate = true;
      if (cameraPreset === 'topdown') {
        camera.position.set(0, 22, 0.001);
        camera.lookAt(0, 0, 0);
        controls.target.set(0, 0, 0);
      } else if (cameraPreset === 'bed-a') {
        camera.position.set(4, 5, 2);
        camera.lookAt(-4.3, 2, -3.8);
        controls.target.set(-4.3, 2, -3.8);
      } else if (cameraPreset === 'bed-b') {
        camera.position.set(-4, 5, 2);
        camera.lookAt(4.3, 2, -3.8);
        controls.target.set(4.3, 2, -3.8);
      } else if (cameraPreset === 'window') {
        camera.position.set(0, 4, 6);
        camera.lookAt(0, 4.5, -8);
        controls.target.set(0, 4.5, -8);
      } else {
        // default dollhouse
        frameDefaultRef.current?.();
      }
    }
    controls.update();
  }, [viewMode, cameraPreset]);

  // Synchronize 3D meshes with `roomItems`
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    meshesMapRef.current.forEach((mesh) => scene.remove(mesh));
    meshesMapRef.current.clear();

    const isNight = atmosphereMode === 'cozy-evening';
    const SELECT = 0xf1b84b; // AlmaStyle mustard highlight
    const rb = (w, h, d, r = 0.08) =>
      new RoundedBoxGeometry(w, h, d, 3, Math.max(0.005, Math.min(r, Math.min(w, h, d) / 2 - 0.005)));
    const mat = (color, roughness = 0.8, extra = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness, ...extra });
    const add = (group, mesh, x, y, z, cast = true) => {
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    roomItemsRef.current = roomItems;

    // Bed linens in the room dress the bed (last added wins) instead of being drawn on their own
    const lastOfType = type => [...roomItems].reverse().find(i => i.type === type);
    // Mattress protectors and toppers sit under the sheets, so they never recolor the duvet
    const isUnderLayer = i => /protector|topper/.test(i.catalogId || '');
    const beddingOverride = [...roomItems].reverse().find(i => i.type === 'bedding' && !isUnderLayer(i));
    const throwOverride = lastOfType('throw');

    roomItems.forEach((item) => {
      if (['bedding', 'topper', 'throw'].includes(item.type)) return;

      // Overlap warning: red footprint outline on the floor, the item still stays where the user put it
      if (item.type !== 'rug' && getPlacementIssues(item, roomItems).conflicts.length > 0 && item.mount === 'wall') {
        // Wall items: red outline around the piece on the wall
        const warnEdge = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(item.width + 0.1, item.height + 0.1, (item.depth || 0.1) + 0.1)),
          new THREE.LineBasicMaterial({ color: 0xd94141, toneMapped: false })
        );
        const warnGroup = new THREE.Group();
        warnGroup.position.set(item.x, item.y + item.height / 2, item.z);
        warnGroup.rotation.y = item.rotY || 0;
        warnGroup.userData = { wall: item.wall };
        warnGroup.add(warnEdge);
        scene.add(warnGroup);
        meshesMapRef.current.set(`warn-${item.id}`, warnGroup);
      } else if (item.type !== 'rug' && getPlacementIssues(item, roomItems).conflicts.length > 0) {
        const fp = getFootprint(item);
        const w = fp.maxX - fp.minX;
        const d = fp.maxZ - fp.minZ;
        const warnFill = new THREE.Mesh(
          new THREE.PlaneGeometry(w, d),
          new THREE.MeshBasicMaterial({ color: 0xd94141, transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false })
        );
        warnFill.rotation.x = -Math.PI / 2;
        warnFill.position.set(item.x, 0.03, item.z);
        const warnEdge = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(w, item.height + (item.y || 0), d)),
          new THREE.LineBasicMaterial({ color: 0xd94141, toneMapped: false })
        );
        warnEdge.position.set(item.x, (item.height + (item.y || 0)) / 2, item.z);
        const warnGroup = new THREE.Group();
        warnGroup.add(warnFill, warnEdge);
        scene.add(warnGroup);
        meshesMapRef.current.set(`warn-${item.id}`, warnGroup);
      }

      const itemGroup = new THREE.Group();
      itemGroup.userData = { itemId: item.id, wall: item.mount === 'wall' ? item.wall : undefined };
      itemGroup.position.set(item.x, item.y, item.z);
      itemGroup.rotation.y = item.rotY || 0;

      const isSelected = item.id === selectedItemId;
      const woodLight = isSelected ? SELECT : 0xd8b48c;
      const woodMid = isSelected ? SELECT : 0xc39a72;

      if (item.type === 'bed') {
        const frameMat = mat(woodMid, 0.7);
        add(itemGroup, new THREE.Mesh(rb(item.width, 0.4, item.depth, 0.1), frameMat), 0, 1.4, 0);

        // Bed Legs (34" clearance)
        const legGeo = new THREE.CylinderGeometry(0.09, 0.07, 1.4, 12);
        [
          [-item.width / 2 + 0.15, -item.depth / 2 + 0.15],
          [item.width / 2 - 0.15, -item.depth / 2 + 0.15],
          [-item.width / 2 + 0.15, item.depth / 2 - 0.15],
          [item.width / 2 - 0.15, item.depth / 2 - 0.15]
        ].forEach(([lx, lz]) => add(itemGroup, new THREE.Mesh(legGeo, frameMat), lx, 0.7, lz));

        // Headboard
        add(itemGroup, new THREE.Mesh(rb(item.width, 1.8, 0.2, 0.08), frameMat), 0, 2.1, -item.depth / 2 + 0.1);

        // Mattress
        add(itemGroup, new THREE.Mesh(rb(item.width - 0.1, 0.65, item.depth - 0.1, 0.2), mat(0xfbf8f3, 0.95)), 0, 1.85, 0);

        // Duvet (theme color), slightly puffy
        add(
          itemGroup,
          new THREE.Mesh(rb(item.width + 0.04, 0.38, item.depth * 0.72, 0.17), mat(new THREE.Color(beddingOverride?.color || item.color || '#879782'), 0.95)),
          0, 2.15, item.depth * 0.13
        );
        // Folded throw at the foot (terracotta accent)
        add(itemGroup, new THREE.Mesh(rb(item.width + 0.06, 0.16, 0.7, 0.07), mat(new THREE.Color(throwOverride?.color || '#E06B4A'), 0.95)), 0, 2.38, item.depth / 2 - 0.75);

        // Pillow
        add(itemGroup, new THREE.Mesh(rb(item.width * 0.7, 0.3, 1.2, 0.14), mat(beddingOverride ? new THREE.Color(beddingOverride.color).lerp(new THREE.Color('#FFFFFF'), 0.55) : 0xffffff, 0.95)), 0, 2.3, -item.depth / 2 + 0.95);

      } else if (item.type === 'desk') {
        const deskMat = mat(woodLight, 0.6);
        add(itemGroup, new THREE.Mesh(rb(item.width, 0.15, item.depth, 0.06), deskMat), 0, item.height, 0);
        const sideGeo = rb(0.14, item.height, item.depth, 0.05);
        add(itemGroup, new THREE.Mesh(sideGeo, deskMat), -item.width / 2 + 0.1, item.height / 2, 0);
        add(itemGroup, new THREE.Mesh(sideGeo, deskMat), item.width / 2 - 0.1, item.height / 2, 0);

        // Laptop on desk
        add(itemGroup, new THREE.Mesh(rb(1.2, 0.05, 0.9, 0.02), mat(0xbdbdc4, 0.4, { metalness: 0.3 })), 0, item.height + 0.1, 0);
        const screen = add(
          itemGroup,
          new THREE.Mesh(rb(1.2, 0.8, 0.04, 0.015), mat(0x1f2244, 0.4, { emissive: 0x3d4a8a, emissiveIntensity: 0.5 })),
          0, item.height + 0.5, -0.42
        );
        screen.rotation.x = -0.15;

      } else if (item.type === 'chair') {
        const chairMat = mat(isSelected ? SELECT : 0x4a4c63, 0.85);
        add(itemGroup, new THREE.Mesh(rb(item.width, 0.25, item.depth, 0.1), chairMat), 0, 1.5, 0);
        add(itemGroup, new THREE.Mesh(rb(item.width, 1.2, 0.2, 0.09), chairMat), 0, 2.15, item.depth / 2 - 0.1);
        add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.4, 12), mat(0x2b2d42, 0.5)), 0, 0.7, 0);
        add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 20), mat(0x2b2d42, 0.5)), 0, 0.05, 0);

      } else if (item.type === 'dresser') {
        add(itemGroup, new THREE.Mesh(rb(item.width, item.height, item.depth, 0.08), mat(woodLight, 0.6)), 0, item.height / 2, 0);
        [-0.4, 0, 0.4].forEach((offsetY) => {
          add(itemGroup, new THREE.Mesh(rb(0.6, 0.08, 0.08, 0.03), mat(0x1f2244, 0.4)), 0, item.height / 2 + offsetY, item.depth / 2 + 0.04, false);
        });

      } else if (item.type === 'rug') {
        const rug = add(
          itemGroup,
          new THREE.Mesh(rb(item.width, 0.06, item.depth, 0.03), mat(isSelected ? SELECT : new THREE.Color(item.color || '#F0E2CC'), 1)),
          0, 0.03, 0, false
        );
        rug.receiveShadow = true;

      } else if (item.type === 'fridge') {
        const fridgeMat = mat(isSelected ? SELECT : new THREE.Color(item.color || '#1F2244'), 0.35, { metalness: 0.1 });
        add(itemGroup, new THREE.Mesh(rb(item.width, item.height, item.depth, 0.12), fridgeMat), 0, item.height / 2, 0);
        add(
          itemGroup,
          new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 10), mat(0xd9d4cc, 0.3, { metalness: 0.6 })),
          item.width / 2 - 0.2, item.height * 0.7, item.depth / 2 + 0.05, false
        );

      } else if (item.type === 'microwave') {
        add(itemGroup, new THREE.Mesh(rb(item.width, item.height, item.depth, 0.1), mat(isSelected ? SELECT : 0xf4ede3, 0.5)), 0, item.height / 2, 0);
        add(itemGroup, new THREE.Mesh(rb(item.width * 0.6, item.height * 0.6, 0.03, 0.01), mat(0x2b2d42, 0.2)), -item.width * 0.12, item.height / 2, item.depth / 2 + 0.01, false);

      } else if (item.type === 'cart') {
        const cartMat = mat(isSelected ? SELECT : 0xf4a784, 0.55);
        [0.4, 1.35, 2.3].forEach((basketY) => {
          add(itemGroup, new THREE.Mesh(rb(item.width, 0.25, item.depth, 0.08), cartMat), 0, basketY, 0);
        });
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz2]) => {
          add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 8), cartMat), sx * (item.width / 2 - 0.08), 1.25, sz2 * (item.depth / 2 - 0.08));
        });

      } else if (item.type === 'plant') {
        add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.8, 24), mat(isSelected ? SELECT : 0xe06b4a, 0.85)), 0, 0.4, 0);
        const leafMat = mat(0x6e8f5c, 0.7);
        [[0, 1.55, 0, 0.62], [0.32, 1.95, 0.1, 0.45], [-0.28, 2.1, -0.12, 0.42], [0.05, 2.45, 0.05, 0.36]].forEach(([fx, fy, fz, r]) => {
          add(itemGroup, new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), leafMat), fx, fy, fz);
        });
        add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8), mat(0x5b6f45)), 0, 1.1, 0);

      } else if (item.type === 'lamp') {
        const metal = mat(isSelected ? SELECT : 0x1f2244, 0.4);
        add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 20), metal), 0, 0.03, 0);
        add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, item.height, 10), metal), 0, item.height / 2, 0);
        add(
          itemGroup,
          new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 20, 16),
            new THREE.MeshStandardMaterial({ color: new THREE.Color(item.color || '#F1B84B'), emissive: new THREE.Color(item.color || '#F1B84B'), emissiveIntensity: isNight ? 2.2 : 0.08, toneMapped: !isNight })
          ),
          0, item.height, 0, false
        );
        if (isNight) {
          const glow = new THREE.PointLight(0xffa04d, 7, 14, 1.1);
          glow.position.set(0, item.height + 0.2, 0);
          itemGroup.add(glow);
        }

      } else if (item.type === 'poster' || item.type === 'gallery' || item.type === 'pennant') {
        // Wall art: printed face from a cached canvas texture, frame behind it (back against the wall)
        const tex = getArtTexture(item.type);
        if (item.type === 'pennant') {
          const shape = new THREE.Shape();
          shape.moveTo(-item.width / 2, item.height);
          shape.lineTo(item.width / 2, item.height / 2);
          shape.lineTo(-item.width / 2, 0);
          shape.closePath();
          const flag = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ map: tex, color: isSelected ? SELECT : 0xffffff, roughness: 0.9, side: THREE.DoubleSide }));
          tex.repeat.set(1 / item.width, 1 / item.height);
          tex.offset.set(0.5, 0);
          add(itemGroup, flag, 0, 0, 0, false);
          add(itemGroup, new THREE.Mesh(rb(0.12, item.height + 0.1, 0.06, 0.03), mat(0xf1b84b, 0.6)), -item.width / 2, item.height / 2, 0.01, false);
        } else {
          add(itemGroup, new THREE.Mesh(rb(item.width, item.height, item.depth || 0.08, 0.03), mat(isSelected ? SELECT : 0xc39a72, 0.6)), 0, item.height / 2, 0, false);
          const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
          const face = new THREE.Mesh(new THREE.PlaneGeometry(item.width - 0.16, item.height - 0.16), faceMat);
          add(itemGroup, face, 0, item.height / 2, (item.depth || 0.08) / 2 + 0.005, false);
          const photoUrl = CATALOG_PRODUCTS.find(p => p.id === item.catalogId)?.imageUrl;
          // Real Amazon photos, or the illustrated art of fan-pack posters (SVG data URIs)
          if (photoUrl && (photoUrl.includes('m.media-amazon.com') || photoUrl.startsWith('data:image/svg+xml'))) {
            applyProductPhoto(photoUrl, faceMat, item.width - 0.16, item.height - 0.16);
          }
        }

      } else if (item.type === 'fairylights') {
        // Wall lights in the item's own color: unlit (tinted) by day, glowing at night.
        // Pure white strings glow a warm white so they still read as light.
        const lightColor = new THREE.Color(item.color || '#FFD58A');
        const glowColor = lightColor.getHexString() === 'ffffff' ? new THREE.Color('#FFF1D6') : lightColor;

        if (item.catalogId === 'ts-neon') {
          // Neon sign: one glowing tube drawn as a looping script line
          const pts = [];
          const n = 60;
          for (let i = 0; i <= n; i++) {
            const t = i / n;
            const x = -item.width / 2 + 0.15 + t * (item.width - 0.3);
            const y = item.height * 0.5 + Math.sin(t * Math.PI * 6) * item.height * 0.28 + Math.sin(t * Math.PI * 2) * item.height * 0.08;
            pts.push(new THREE.Vector3(x, y, 0.08 + Math.cos(t * Math.PI * 6) * 0.04));
          }
          const tubeMat = new THREE.MeshStandardMaterial({
            color: isSelected ? SELECT : glowColor,
            emissive: glowColor,
            emissiveIntensity: isNight ? 3.2 : 0.9,
            toneMapped: !isNight
          });
          add(itemGroup, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.045, 10, false), tubeMat), 0, 0, 0, false);
          // Clear acrylic backing plate
          add(itemGroup, new THREE.Mesh(rb(item.width, item.height, 0.04, 0.03), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.2 })), 0, item.height / 2, 0.02, false);
          if (isNight) {
            const glow = new THREE.PointLight(glowColor, 6, 10, 1.3);
            glow.position.set(0, item.height / 2, 0.7);
            itemGroup.add(glow);
          }
        } else if (item.catalogId === 'hp-candles') {
          // Floating candles: white cylinders at varied heights with small flame tips, no string
          const count = Math.max(5, Math.round(item.width * 1.6));
          const waxMat = mat(isSelected ? SELECT : 0xfff8e7, 0.6);
          const flameMat = new THREE.MeshStandardMaterial({
            color: 0xffd58a,
            emissive: 0xffa94d,
            emissiveIntensity: isNight ? 3 : 0.8,
            toneMapped: !isNight
          });
          for (let i = 0; i < count; i++) {
            const x = -item.width / 2 + 0.2 + (i / (count - 1)) * (item.width - 0.4);
            const y = item.height * 0.2 + [0, 0.22, 0.08, 0.3, 0.12][i % 5];
            const z = 0.35 + (i % 2) * 0.25;
            add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.34, 12), waxMat), x, y, z, false);
            add(itemGroup, new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 10), flameMat), x, y + 0.23, z, false);
          }
          if (isNight) {
            const glow = new THREE.PointLight(0xffb066, 5, 10, 1.3);
            glow.position.set(0, item.height / 2, 0.8);
            itemGroup.add(glow);
          }
        } else {
          // String of bulbs drooping along the wall
          const bulbMat = new THREE.MeshStandardMaterial({
            color: isSelected ? SELECT : glowColor.clone().lerp(new THREE.Color('#ffffff'), 0.35),
            emissive: glowColor,
            emissiveIntensity: isNight ? 2.4 : 0.05,
            toneMapped: !isNight
          });
          const wirePts = [];
          const n = 15;
          for (let i = 0; i <= n; i++) {
            const t = i / n;
            const x = -item.width / 2 + t * item.width;
            const y = item.height - Math.sin(t * Math.PI * 2) ** 2 * item.height * 0.8;
            wirePts.push(new THREE.Vector3(x, y, 0));
            add(itemGroup, new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), bulbMat), x, y - 0.08, 0.02, false);
          }
          itemGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wirePts), new THREE.LineBasicMaterial({ color: 0x5c5248 })));
          if (isNight) {
            const glow = new THREE.PointLight(glowColor, 5, 12, 1.2);
            glow.position.set(0, item.height / 2, 0.6);
            itemGroup.add(glow);
          }
        }

      } else if (item.type === 'mirror') {
        add(itemGroup, new THREE.Mesh(rb(item.width, item.height, item.depth || 0.12, 0.06), mat(isSelected ? SELECT : 0xd8b48c, 0.5)), 0, item.height / 2, 0, false);
        add(
          itemGroup,
          new THREE.Mesh(new THREE.PlaneGeometry(item.width - 0.22, item.height - 0.22), mat(0xcfdbe6, 0.08, { metalness: 0.9 })),
          0, item.height / 2, (item.depth || 0.12) / 2 + 0.005, false
        );

      } else if (item.type === 'books') {
        // Small stack of books
        const cols = [item.color || '#1F2244', '#E06B4A', '#F1B84B'];
        const bh = item.height / 3;
        cols.forEach((c, i) => {
          const book = add(itemGroup, new THREE.Mesh(rb(item.width * (1 - i * 0.08), bh * 0.92, item.depth * (1 - i * 0.05), 0.02), mat(isSelected ? SELECT : new THREE.Color(c), 0.7)), 0, bh * (i + 0.5), 0);
          book.rotation.y = (i - 1) * 0.12;
        });

      } else if (item.type === 'laptop') {
        const shell = mat(isSelected ? SELECT : new THREE.Color(item.color || '#BDBDC4'), 0.4, { metalness: 0.3 });
        add(itemGroup, new THREE.Mesh(rb(item.width, 0.05, item.depth, 0.02), shell), 0, 0.03, 0);
        const lid = add(itemGroup, new THREE.Mesh(rb(item.width, item.depth * 0.9, 0.04, 0.015), mat(0x1f2244, 0.4, { emissive: 0x3d4a8a, emissiveIntensity: 0.5 })), 0, item.depth * 0.45, -item.depth / 2);
        lid.rotation.x = -0.15;

      } else if (item.type === 'decor' || item.type === 'figure') {
        // Small decor piece: a rounded base with a figure/shape on top in the item's color
        const c = isSelected ? SELECT : new THREE.Color(item.color || '#8A8798');
        const baseH = Math.min(0.12, item.height * 0.15);
        add(itemGroup, new THREE.Mesh(rb(item.width, baseH, item.depth, 0.03), mat(0x2b2d42, 0.5)), 0, baseH / 2, 0);
        const bodyH = item.height - baseH;
        const r = Math.min(item.width, item.depth) * 0.32;
        add(itemGroup, new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, bodyH - r * 3), 6, 14), mat(c, 0.55)), 0, baseH + (bodyH - r * 1.2) / 2 + r * 0.2, 0);
        add(itemGroup, new THREE.Mesh(new THREE.SphereGeometry(r * 0.85, 16, 12), mat(c, 0.55)), 0, item.height - r * 0.85, 0);

      } else if (item.catalogId === 'bean-bag') {
        // Squashed, slumpy blob
        const blob = add(itemGroup, new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), mat(isSelected ? SELECT : new THREE.Color(item.color || '#4A4C63'), 0.95)), 0, item.height * 0.42, 0);
        blob.scale.set(item.width, item.height * 0.85, item.depth);
        const dent = add(itemGroup, new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), mat(isSelected ? SELECT : new THREE.Color(item.color || '#4A4C63').multiplyScalar(0.85), 0.95)), item.width * 0.08, item.height * 0.72, item.depth * 0.12, false);
        dent.scale.set(item.width * 0.7, item.height * 0.35, item.depth * 0.6);

      } else if (item.catalogId === 'sw-r2d2-bin') {
        // R2-D2: white drum with blue panels and a silver dome
        const r = Math.min(item.width, item.depth) / 2;
        const bodyH = item.height - r;
        add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(r, r, bodyH, 28), mat(isSelected ? SELECT : 0xf2f4f8, 0.5)), 0, bodyH / 2, 0);
        add(itemGroup, new THREE.Mesh(new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xc3c8d8, 0.3, { metalness: 0.5 })), 0, bodyH, 0);
        [0.35, 0.65].forEach(f => add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(r * 1.005, r * 1.005, bodyH * 0.12, 28, 1, true, -0.6, 1.2), mat(0x2b5db8, 0.5)), 0, bodyH * f, 0, false));
        add(itemGroup, new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 12, 10), mat(0x1f1f24, 0.3)), 0, bodyH + r * 0.55, r * 0.75, false);

      } else if (item.catalogId === 'laundry-hamper') {
        // Open mesh basket
        const r = Math.min(item.width, item.depth) / 2;
        const basketMat = mat(isSelected ? SELECT : new THREE.Color(item.color || '#2B2D42'), 0.85, { side: THREE.DoubleSide });
        add(itemGroup, new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, item.height, 28, 1, true), basketMat), 0, item.height / 2, 0);
        add(itemGroup, new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 28), basketMat), 0, 0.02, 0).rotation.x = -Math.PI / 2;
        add(itemGroup, new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 8, 32), mat(0xd8d4cc, 0.6)), 0, item.height, 0, false).rotation.x = Math.PI / 2;

      } else {
        // Generic floor/box items: soft, rounded edges so they read as objects rather than crates
        add(
          itemGroup,
          new THREE.Mesh(rb(item.width, item.height, item.depth, Math.min(item.width, item.height, item.depth) * 0.22), mat(isSelected ? SELECT : new THREE.Color(item.color || '#8A8798'), 0.75)),
          0, item.height / 2, 0
        );
      }

      // Selection: wall items get a mustard outline, floor items a ring on the floor
      if (isSelected && item.mount === 'wall') {
        const outline = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(item.width + 0.16, item.height + 0.16, (item.depth || 0.1) + 0.06)),
          new THREE.LineBasicMaterial({ color: SELECT, toneMapped: false })
        );
        outline.position.set(0, item.height / 2, 0);
        itemGroup.add(outline);
      } else if (isSelected) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(Math.max(item.width, item.depth) * 0.6, Math.max(item.width, item.depth) * 0.68, 48),
          new THREE.MeshBasicMaterial({ color: SELECT, side: THREE.DoubleSide, toneMapped: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.04 - item.y;
        itemGroup.add(ring);
      }

      scene.add(itemGroup);
      meshesMapRef.current.set(item.id, itemGroup);
    });

    // Snap ghost: while dragging near a prime spot, show a faint mustard outline where it would settle
    const dragged = isDraggingRef.current && roomItems.find(i => i.id === draggedItemIdRef.current);
    if (dragged && dragged.mount !== 'wall') {
      const t = nearestSnapTarget(dragged, dragged.x, dragged.z, roomItems, activeLayoutRef.current);
      if (t && t.dist > 0.12 && t.dist < 1.2) {
        const ghost = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(dragged.width, 0.05, dragged.depth)),
          new THREE.LineBasicMaterial({ color: SELECT, transparent: true, opacity: 0.85, toneMapped: false })
        );
        ghost.position.set(t.x, 0.06, t.z);
        ghost.rotation.y = t.rotY || 0;
        scene.add(ghost);
        meshesMapRef.current.set('snap-ghost', ghost);
      }
    }
  }, [roomItems, selectedItemId, atmosphereMode, ghostTick]);

  const activeSelectedItem = roomItems.find(i => i.id === selectedItemId);
  const selectedPlacement = activeSelectedItem ? getPlacementIssues(activeSelectedItem, roomItems) : null;

  return (
    <div className="relative w-full h-full bg-[#FBF6EE] overflow-hidden select-none">
      {/* 3D WebGL Canvas */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Top Bar: Modes & Controls (AlmaStyle warm segmented style) */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        {/* Left: View Mode Switcher */}
        <div className="pointer-events-auto flex items-center bg-white/95 backdrop-blur p-1 rounded-xl border border-[#EADFCF] shadow-[0_4px_16px_rgba(31,34,68,0.08)] text-xs">
          <button
            onClick={() => setViewMode('3d-dollhouse')}
            className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-all ${
              viewMode === '3d-dollhouse'
                ? 'bg-[#1F2244] text-white font-semibold shadow-sm'
                : 'text-[#4A4C63] hover:text-[#1F2244] hover:bg-[#F6EEE2]'
            }`}
          >
            <Layers className="hidden sm:block w-3.5 h-3.5" />
            3D View
          </button>
          <button
            onClick={() => setViewMode('2d-floorplan')}
            className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-all ${
              viewMode === '2d-floorplan'
                ? 'bg-[#1F2244] text-white font-semibold shadow-sm'
                : 'text-[#4A4C63] hover:text-[#1F2244] hover:bg-[#F6EEE2]'
            }`}
          >
            <Compass className="hidden sm:block w-3.5 h-3.5" />
            Floor Plan
          </button>
          <button
            onClick={() => setViewMode('walkthrough')}
            className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-all ${
              viewMode === 'walkthrough'
                ? 'bg-[#1F2244] text-white font-semibold shadow-sm'
                : 'text-[#4A4C63] hover:text-[#1F2244] hover:bg-[#F6EEE2]'
            }`}
          >
            <User className="hidden sm:block w-3.5 h-3.5" />
            Walk In
          </button>
        </div>

        {/* Right: Lighting Mode & Clearance Toggles */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Clearance Zones Overlay Toggle */}
          <button
            onClick={() => setShowClearanceZones(!showClearanceZones)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors shadow-[0_4px_16px_rgba(31,34,68,0.08)] ${
              showClearanceZones
                ? 'bg-[#FBE3D9] text-[#C9573A] border-[#F4A784]'
                : 'bg-white text-[#4A4C63] border-[#EADFCF] hover:text-[#1F2244]'
            }`}
            title="Toggle Door & Closet Clearance Zones"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">Clearance Zones</span>
          </button>

          {/* Lighting Mode: Daylight vs Cozy Evening */}
          <div className="flex items-center bg-white/95 backdrop-blur p-1 rounded-xl border border-[#EADFCF] shadow-[0_4px_16px_rgba(31,34,68,0.08)]">
            <button
              onClick={() => setAtmosphereMode('daylight')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                atmosphereMode === 'daylight'
                  ? 'bg-[#FDF1D6] text-[#C98A12] shadow-sm'
                  : 'text-[#4A4C63] hover:text-[#1F2244] hover:bg-[#F6EEE2]'
              }`}
              title="Daylight Study Light"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setAtmosphereMode('cozy-evening')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                atmosphereMode === 'cozy-evening'
                  ? 'bg-[#1F2244] text-[#F1B84B] shadow-sm'
                  : 'text-[#4A4C63] hover:text-[#1F2244] hover:bg-[#F6EEE2]'
              }`}
              title="Cozy Evening Amber Lamp"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Walk mode hint */}
      {viewMode === 'walkthrough' && (
        <>
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 pointer-events-none bg-[#1F2244]/85 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap pointer-coarse:hidden">
            WASD / arrows to walk · drag to look
          </div>
          {/* Touch screens: hold to walk, drag the room to look around */}
          <div className="absolute bottom-12 right-3 hidden pointer-coarse:grid grid-cols-3 gap-1 touch-none">
            {[['w', ArrowUp, 'Walk forward', 'col-start-2'], ['a', ArrowLeft, 'Step left', 'col-start-1 row-start-2'], ['s', ArrowDown, 'Walk back', 'row-start-2'], ['d', ArrowRight, 'Step right', 'row-start-2']].map(([key, Icon, label, spot]) => (
              <button
                key={key}
                aria-label={label}
                onPointerDown={(e) => { e.preventDefault(); walkRef.current.keys.add(key); walkRef.current.tapped.add(key); }}
                onPointerUp={() => walkRef.current.keys.delete(key)}
                onPointerLeave={() => walkRef.current.keys.delete(key)}
                onPointerCancel={() => walkRef.current.keys.delete(key)}
                onContextMenu={(e) => e.preventDefault()}
                className={`${spot} w-11 h-11 rounded-xl bg-[#1F2244]/85 text-white flex items-center justify-center active:bg-[#E06B4A]`}
              >
                <Icon className="w-5 h-5" />
              </button>
            ))}
          </div>
        </>
      )}

      {/* Selected Item Floating HUD (AlmaStyle card) */}
      {activeSelectedItem && viewMode !== 'walkthrough' && (
        <div className="absolute bottom-16 left-4 pointer-events-auto bg-white p-3.5 rounded-2xl border border-[#EADFCF] shadow-[0_12px_32px_rgba(31,34,68,0.14)] min-w-[280px] text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-[#EADFCF]">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-[#8A8798] font-semibold uppercase tracking-wider">Selected Item</span>
                {activeSelectedItem.isPreOwned && (
                  <span className="bg-[#FDF1D6] text-[#9A6A0C] text-[10px] font-semibold px-1.5 py-0.5 rounded border border-[#F1B84B]/50">
                    Owned ($0)
                  </span>
                )}
              </div>
              <h4 className="text-sm font-bold text-[#1F2244] truncate max-w-[190px] mt-0.5">{activeSelectedItem.name}</h4>
            </div>
            {activeSelectedItem.deletable && (
              <button
                onClick={() => removeItem(activeSelectedItem.id)}
                className="p-1 rounded-md text-[#8A8798] hover:text-[#C9573A] hover:bg-[#FBE3D9] transition-colors"
                title="Remove item"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Placement status: stacking is fine, overlaps are flagged but allowed */}
          {selectedPlacement?.conflicts.length > 0 ? (
            <div className="mt-2 px-2 py-1.5 rounded-lg bg-[#FBE1E1] text-[#B83A3A] text-[11px] font-semibold">
              ⚠ Overlaps {selectedPlacement.conflicts.join(', ')} — drag either one to make room
            </div>
          ) : selectedPlacement?.restingOn.length > 0 ? (
            <div className="mt-2 px-2 py-1.5 rounded-lg bg-[#FDF1D6] text-[#9A6A0C] text-[11px] font-semibold">
              Sitting on top of {selectedPlacement.restingOn.join(', ')}
            </div>
          ) : null}

          {/* D-Pad & 90° Rotate controls */}
          <div className="mt-2.5 flex items-center justify-between">
            <div className="text-[11px] font-mono text-[#4A4C63] space-y-0.5">
              <div>X: {activeSelectedItem.x.toFixed(1)}' | Z: {activeSelectedItem.z.toFixed(1)}'</div>
              <div>{activeSelectedItem.width}' × {activeSelectedItem.depth}'</div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => rotateItem(activeSelectedItem.id, Math.PI / 2)}
                className="p-1.5 rounded-md bg-[#E06B4A] hover:bg-[#C9573A] text-white border border-[#E06B4A] transition-colors"
                title="Rotate 90°"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-3 gap-0.5 bg-[#FBF6EE] p-1 rounded-lg border border-[#EADFCF]">
                <div />
                <button
                  onClick={() => moveItem(activeSelectedItem.id, 0, -0.5)}
                  className="p-1 hover:bg-[#FBE3D9] hover:text-[#C9573A] rounded text-[#1F2244]"
                  title="Move North"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <div />
                <button
                  onClick={() => moveItem(activeSelectedItem.id, -0.5, 0)}
                  className="p-1 hover:bg-[#FBE3D9] hover:text-[#C9573A] rounded text-[#1F2244]"
                  title="Move West"
                >
                  <ArrowLeft className="w-3 h-3" />
                </button>
                <div className="flex items-center justify-center">
                  <Move className="w-2.5 h-2.5 text-[#8A8798]" />
                </div>
                <button
                  onClick={() => moveItem(activeSelectedItem.id, 0.5, 0)}
                  className="p-1 hover:bg-[#FBE3D9] hover:text-[#C9573A] rounded text-[#1F2244]"
                  title="Move East"
                >
                  <ArrowRight className="w-3 h-3" />
                </button>
                <div />
                <button
                  onClick={() => moveItem(activeSelectedItem.id, 0, 0.5)}
                  className="p-1 hover:bg-[#FBE3D9] hover:text-[#C9573A] rounded text-[#1F2244]"
                  title="Move South"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
                <div />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
