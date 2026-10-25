// RoomCanvas3D.jsx - Interactive Three.js 3D & 2D Floor Plan Visualizer with free drag placement
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { useDorm } from '../context/DormContext';
import { getPlacementIssues, getFootprint } from '../utils/roomPhysics';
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

  const {
    roomItems,
    selectedItemId,
    setSelectedItemId,
    moveItem,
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
    shoppingList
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
    frameDefaultRef.current = () => {
      const aspect = camera.aspect || 1;
      const roomRadius = 10.6;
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

    const roomW = 12; // feet
    const roomL = 16; // feet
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
    const gridHelper = new THREE.GridHelper(16, 16, 0x1f2244, 0x1f2244);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.14;
    gridHelper.position.y = 0.01;
    gridHelper.scale.set(roomW / 16, 1, 1);
    gridHelper.visible = false;
    roomGroup.add(gridHelper);
    gridRef.current = gridHelper;

    // Walls: each wall is a group that hides when the camera is outside it (dollhouse cutaway),
    // with a short stub that always stays visible so the plan outline reads clearly.
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf6f1ea, roughness: 0.92 });
    const wallCapMat = new THREE.MeshStandardMaterial({ color: 0xeadfcf, roughness: 0.95 });
    const wallGroups = [];
    const makeWall = (normal, point) => {
      const group = new THREE.Group();
      const stub = new THREE.Group();
      roomGroup.add(group);
      roomGroup.add(stub);
      wallGroups.push({ group, normal, point });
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
    const northWall = makeWall(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, -roomL / 2));
    const southWall = makeWall(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, roomL / 2));
    const westWall = makeWall(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(-roomW / 2, 0, 0));
    const eastWall = makeWall(new THREE.Vector3(1, 0, 0), new THREE.Vector3(roomW / 2, 0, 0));

    // North wall with window opening (window 4.5 wide, from y=2.8 to 6.8)
    const nz = -roomL / 2 - wallT / 2;
    const winHalf = 2.25;
    addWallSegment(northWall, (-fullW / 2 - winHalf) / 2, nz, fullW / 2 - winHalf, wallT, 0, roomH);
    addWallSegment(northWall, (fullW / 2 + winHalf) / 2, nz, fullW / 2 - winHalf, wallT, 0, roomH);
    addWallSegment(northWall, 0, nz, winHalf * 2, wallT, 0, 2.8);
    addWallSegment(northWall, 0, nz, winHalf * 2, wallT, 6.8, roomH);

    // South wall with door opening (door 3ft wide centered at x=-3.5)
    const sz = roomL / 2 + wallT / 2;
    const doorL = -5.0, doorR = -2.0;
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
    const glassMat = new THREE.MeshBasicMaterial({ map: glassTex, side: THREE.DoubleSide, toneMapped: false });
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
      new RoundedBoxGeometry(4.2, 1.4, 0.5, 2, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xf2ece3, roughness: 0.5 })
    );
    radiator.position.set(0, 0.85, -roomL / 2 + 0.3);
    radiator.castShadow = true;
    radiator.receiveShadow = true;
    northWall.group.add(radiator);

    // East Built-in Closets (Miller Hall signature) - cut away with the east wall, footprint stays
    const closetMat = new THREE.MeshStandardMaterial({ color: 0xece4d8, roughness: 0.8 });
    const closet = new THREE.Mesh(new RoundedBoxGeometry(2.0, 7.0, 3.2, 2, 0.06), closetMat);
    closet.position.set(roomW / 2 - 1.0, 3.5, 5.8);
    closet.castShadow = true;
    closet.receiveShadow = true;
    eastWall.group.add(closet);
    const closetStub = new THREE.Mesh(new THREE.BoxGeometry(2.0, stubH, 3.2), wallCapMat);
    closetStub.position.set(roomW / 2 - 1.0, stubH / 2, 5.8);
    closetStub.receiveShadow = true;
    eastWall.stub.add(closetStub);
    const closetLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 6.6, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xc9b9a3 })
    );
    closetLine.position.set(roomW / 2 - 2.01, 3.5, 5.8);
    eastWall.group.add(closetLine);
    [5.55, 6.05].forEach((zz) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshStandardMaterial({ color: 0x1f2244, roughness: 0.4 }));
      knob.position.set(roomW / 2 - 2.04, 3.6, zz);
      eastWall.group.add(knob);
    });

    // South wall door (wood) + lever handle
    const doorMat = new THREE.MeshStandardMaterial({ color: 0xd9bf9b, roughness: 0.7 });
    const door = new THREE.Mesh(new RoundedBoxGeometry(2.9, 6.95, 0.15, 2, 0.04), doorMat);
    door.position.set(-3.5, 3.48, roomL / 2 + 0.02);
    door.castShadow = true;
    southWall.group.add(door);

    const leverMat = new THREE.MeshStandardMaterial({ color: 0x1f2244, metalness: 0.4, roughness: 0.35 });
    const leverStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2), leverMat);
    leverStem.rotation.x = Math.PI / 2;
    leverStem.position.set(-2.4, 3.2, roomL / 2 - 0.1);
    southWall.group.add(leverStem);
    const leverBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5), leverMat);
    leverBar.rotation.z = Math.PI / 2;
    leverBar.position.set(-2.6, 3.2, roomL / 2 - 0.18);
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
    const swingGeo = new THREE.RingGeometry(0.2, 3.0, 32, 1, 0, Math.PI / 2);
    const swingMat = new THREE.MeshBasicMaterial({
      color: 0xf1b84b,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    const doorSwing = new THREE.Mesh(swingGeo, swingMat);
    doorSwing.rotation.x = -Math.PI / 2;
    doorSwing.position.set(-5.0, 0.012, roomL / 2); // hinge at the door's west edge, swinging into the room
    clearanceGroup.add(doorSwing);

    // 2. Closet Door Clearance Zone (2ft depth in front of closet)
    const closetZoneGeo = new THREE.PlaneGeometry(2.2, 3.2);
    const closetZoneMat = new THREE.MeshBasicMaterial({
      color: 0xe06b4a,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    });
    const closetZone = new THREE.Mesh(closetZoneGeo, closetZoneMat);
    closetZone.rotation.x = -Math.PI / 2;
    closetZone.position.set(roomW / 2 - 2.1, 0.012, 5.8);
    clearanceGroup.add(closetZone);

    scene.add(clearanceGroup);
    clearanceGroupRef.current = clearanceGroup;

    // ----------------------------------------------------
    // HYBRID DIRECT DRAG & SNAP POINTER EVENT LISTENERS
    // ----------------------------------------------------
    const domElement = renderer.domElement;

    const handlePointerDown = (event) => {
      const rect = domElement.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, camera);

      const interactiveMeshes = [];
      meshesMapRef.current.forEach((mesh, key) => { if (!String(key).startsWith('warn-')) interactiveMeshes.push(mesh); });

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
          const hit = new THREE.Vector3();
          if (grabbed && raycasterRef.current.ray.intersectPlane(dragPlaneRef.current, hit)) {
            dragOffsetRef.current = { x: grabbed.x - hit.x, z: grabbed.z - hit.z };
          } else {
            dragOffsetRef.current = { x: 0, z: 0 };
          }
          controls.enabled = false; // Disable orbit camera while dragging
        }
      }
    };

    const handlePointerMove = (event) => {
      if (!isDraggingRef.current || !draggedItemIdRef.current) return;

      const rect = domElement.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, camera);

      // Raycast against ground plane
      if (raycasterRef.current.ray.intersectPlane(dragPlaneRef.current, planeIntersectPointRef.current)) {
        const pt = planeIntersectPointRef.current;
        moveItem(draggedItemIdRef.current, pt.x + dragOffsetRef.current.x, pt.z + dragOffsetRef.current.z, true);
      }
    };

    const handlePointerUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        draggedItemIdRef.current = null;
        controls.enabled = true; // Re-enable orbit camera
      }
    };

    domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    // Animation Loop
    let animationFrameId;
    const tmpVec = new THREE.Vector3();
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      // Dollhouse cutaway: hide any wall the camera is standing outside of
      wallGroupsRef.current.forEach(({ group, normal, point }) => {
        tmpVec.subVectors(camera.position, point);
        group.visible = tmpVec.dot(normal) <= 0.2;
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

    if (atmosphereMode === 'cozy-evening') {
      scene.background = new THREE.Color('#2A2B45');

      // Dusky fill so the room still reads
      lightsGroup.add(new THREE.HemisphereLight(0x8a8fc4, 0x3a2a22, 0.7));

      // Cool moonlight through the north window
      const moon = new THREE.DirectionalLight(0x9fb2ff, 0.35);
      moon.position.set(-4, 12, -14);
      lightsGroup.add(moon);

      // Warm sunset projection glow on the north wall
      const sunsetSpot = new THREE.SpotLight(0xff8a50, 40, 20, Math.PI / 4.5, 0.6, 1.2);
      sunsetSpot.position.set(-4.0, 3.5, 1.8);
      sunsetSpot.target.position.set(0, 4.5, -8);
      lightsGroup.add(sunsetSpot);
      lightsGroup.add(sunsetSpot.target);

      // Fairy light string along the top of the north wall
      const fairyLight = new THREE.PointLight(0xffc27a, 6, 16, 1);
      fairyLight.position.set(0, 7.2, -7.2);
      lightsGroup.add(fairyLight);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd58a, toneMapped: false });
      for (let i = 0; i < 17; i++) {
        const t = i / 16;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), bulbMat);
        bulb.position.set(-5.6 + t * 11.2, 7.6 - Math.sin(t * Math.PI * 3) ** 2 * 0.35, -7.85);
        lightsGroup.add(bulb);
      }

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

    if (viewMode === '2d-floorplan') {
      // 2D Architectural Plan
      const halfV = THREE.MathUtils.degToRad(camera.fov / 2);
      const fitH = 9.5 / Math.tan(halfV); // 16ft room length + margin
      const fitW = 7.5 / (Math.tan(halfV) * camera.aspect); // 12ft room width + margin
      camera.position.set(0, Math.max(fitH, fitW), 0.001);
      camera.lookAt(0, 0, 0);
      controls.target.set(0, 0, 0);
      controls.enableRotate = false;
    } else if (viewMode === 'walkthrough') {
      // First Person Eye-Level Walk Inside Room
      controls.enableRotate = true;
      camera.position.set(0, 5.2, 5.5);
      camera.lookAt(0, 4.5, -8);
      controls.target.set(0, 4.5, -8);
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

    roomItems.forEach((item) => {
      // Overlap warning: red footprint outline on the floor, the item still stays where the user put it
      if (item.type !== 'rug' && getPlacementIssues(item, roomItems).conflicts.length > 0) {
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
      itemGroup.userData = { itemId: item.id };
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
          new THREE.Mesh(rb(item.width + 0.04, 0.38, item.depth * 0.72, 0.17), mat(new THREE.Color(item.color || '#879782'), 0.95)),
          0, 2.15, item.depth * 0.13
        );
        // Folded throw at the foot (terracotta accent)
        add(itemGroup, new THREE.Mesh(rb(item.width + 0.06, 0.16, 0.7, 0.07), mat(0xe06b4a, 0.95)), 0, 2.38, item.depth / 2 - 0.75);

        // Pillow
        add(itemGroup, new THREE.Mesh(rb(item.width * 0.7, 0.3, 1.2, 0.14), mat(0xffffff, 0.95)), 0, 2.3, -item.depth / 2 + 0.95);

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
            new THREE.MeshStandardMaterial({ color: 0xf1b84b, emissive: 0xf1b84b, emissiveIntensity: isNight ? 2.2 : 0.6, toneMapped: !isNight })
          ),
          0, item.height, 0, false
        );
        if (isNight) {
          const glow = new THREE.PointLight(0xffa04d, 7, 14, 1.1);
          glow.position.set(0, item.height + 0.2, 0);
          itemGroup.add(glow);
        }

      } else {
        add(
          itemGroup,
          new THREE.Mesh(rb(item.width, item.height, item.depth, 0.08), mat(isSelected ? SELECT : new THREE.Color(item.color || '#8A8798'), 0.6)),
          0, item.height / 2, 0
        );
      }

      // Selection Ring (mustard)
      if (isSelected) {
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
  }, [roomItems, selectedItemId, atmosphereMode]);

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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              viewMode === '3d-dollhouse'
                ? 'bg-[#1F2244] text-white font-semibold shadow-sm'
                : 'text-[#4A4C63] hover:text-[#1F2244] hover:bg-[#F6EEE2]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            3D View
          </button>
          <button
            onClick={() => setViewMode('2d-floorplan')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              viewMode === '2d-floorplan'
                ? 'bg-[#1F2244] text-white font-semibold shadow-sm'
                : 'text-[#4A4C63] hover:text-[#1F2244] hover:bg-[#F6EEE2]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Floor Plan
          </button>
          <button
            onClick={() => setViewMode('walkthrough')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              viewMode === 'walkthrough'
                ? 'bg-[#1F2244] text-white font-semibold shadow-sm'
                : 'text-[#4A4C63] hover:text-[#1F2244] hover:bg-[#F6EEE2]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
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

      {/* Selected Item Floating HUD (AlmaStyle card) */}
      {activeSelectedItem && (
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
