// RoomCanvas3D.jsx - Interactive Three.js 3D & 2D Floor Plan Visualizer with Hybrid Drag & Snap
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useDorm } from '../context/DormContext';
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

  // Dragging state refs (avoids re-triggering useEffect)
  const isDraggingRef = useRef(false);
  const draggedItemIdRef = useRef(null);
  const dragPlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const planeIntersectPointRef = useRef(new THREE.Vector3());
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());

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
    scene.background = new THREE.Color('#080C15');
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 100);
    camera.position.set(13, 14, 16);
    camera.lookAt(0, 2, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 4;
    controls.maxDistance = 35;
    controls.target.set(0, 2, 0);
    controlsRef.current = controls;

    // Lights Group
    const lightsGroup = new THREE.Group();
    lightsGroup.name = 'lights_group';
    scene.add(lightsGroup);
    lightsGroupRef.current = lightsGroup;

    // ----------------------------------------------------
    // BUILD ROOM ARCHITECTURE (Bentley Miller Hall 12ft x 16ft)
    // ----------------------------------------------------
    const roomGroup = new THREE.Group();
    roomGroup.name = 'room_architecture';

    const roomW = 12; // feet
    const roomL = 16; // feet
    const roomH = 8.5; // feet

    // Floor (Warm Oak Laminate)
    const floorGeo = new THREE.PlaneGeometry(roomW, roomL);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xc4a482,
      roughness: 0.65,
      metalness: 0.05
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.name = 'floor';
    roomGroup.add(floor);
    floorRef.current = floor;

    // Floor Grid (1 foot main grid, 6-inch subtle snap lines)
    const gridHelper = new THREE.GridHelper(16, 32, 0x818cf8, 0x334155);
    gridHelper.position.y = 0.005;
    gridHelper.scale.set(roomW / 16, 1, 1);
    roomGroup.add(gridHelper);

    // North Wall with Window (Daylight / Bentley lawn view)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xedebe4, roughness: 0.85 });
    const northWallGeo = new THREE.BoxGeometry(roomW, roomH, 0.2);
    const northWall = new THREE.Mesh(northWallGeo, wallMat);
    northWall.position.set(0, roomH / 2, -roomL / 2 - 0.1);
    northWall.receiveShadow = true;
    roomGroup.add(northWall);

    // Window Frame
    const windowFrameGeo = new THREE.BoxGeometry(4.5, 4.0, 0.25);
    const windowFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const windowFrame = new THREE.Mesh(windowFrameGeo, windowFrameMat);
    windowFrame.position.set(0, 4.8, -roomL / 2);
    roomGroup.add(windowFrame);

    // Scenic Bentley Campus Canvas Texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 320);
    skyGrad.addColorStop(0, '#38BDF8');
    skyGrad.addColorStop(1, '#BAE6FD');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 512, 512);
    // Green campus lawn & trees
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(140, 440, 170, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(380, 420, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(0, 380, 512, 132);

    const glassTex = new THREE.CanvasTexture(canvas);
    const glassMat = new THREE.MeshBasicMaterial({ map: glassTex });
    const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.7), glassMat);
    windowGlass.position.set(0, 4.8, -roomL / 2 + 0.13);
    roomGroup.add(windowGlass);

    // Heating Radiator under window
    const radGeo = new THREE.BoxGeometry(4.2, 1.4, 0.6);
    const radMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.4 });
    const radiator = new THREE.Mesh(radGeo, radMat);
    radiator.position.set(0, 0.7, -roomL / 2 + 0.35);
    roomGroup.add(radiator);

    // West Wall
    const westWallGeo = new THREE.BoxGeometry(0.2, roomH, roomL);
    const westWall = new THREE.Mesh(westWallGeo, wallMat);
    westWall.position.set(-roomW / 2 - 0.1, roomH / 2, 0);
    westWall.receiveShadow = true;
    roomGroup.add(westWall);

    // East Wall
    const eastWall = new THREE.Mesh(westWallGeo, wallMat);
    eastWall.position.set(roomW / 2 + 0.1, roomH / 2, 0);
    eastWall.receiveShadow = true;
    roomGroup.add(eastWall);

    // East Built-in Closets (Miller Hall signature)
    const closetGeo = new THREE.BoxGeometry(2.0, 7.0, 3.2);
    const closetMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.7 });
    const closet = new THREE.Mesh(closetGeo, closetMat);
    closet.position.set(roomW / 2 - 1.0, 3.5, 5.8);
    closet.castShadow = true;
    closet.receiveShadow = true;
    roomGroup.add(closet);

    // South Wall Door Frame (Cutaway front so we can look inside)
    const doorFrameGeo = new THREE.BoxGeometry(3.0, 7.0, 0.15);
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x475569 });
    const door = new THREE.Mesh(doorFrameGeo, doorMat);
    door.position.set(-3.5, 3.5, roomL / 2);
    roomGroup.add(door);

    // Silver Door Lever Handle
    const leverStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 })
    );
    leverStem.rotation.x = Math.PI / 2;
    leverStem.position.set(-2.4, 3.2, roomL / 2 - 0.1);
    roomGroup.add(leverStem);

    const leverBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.1 })
    );
    leverBar.rotation.z = Math.PI / 2;
    leverBar.position.set(-2.6, 3.2, roomL / 2 - 0.18);
    roomGroup.add(leverBar);

    // Bentley Collegiate Pennant / Framed Art on West Wall
    const artFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 2.4, 3.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    artFrame.position.set(-roomW / 2 + 0.05, 5.0, 0);
    roomGroup.add(artFrame);

    const artCanvas = document.createElement('canvas');
    artCanvas.width = 512;
    artCanvas.height = 360;
    const aCtx = artCanvas.getContext('2d');
    aCtx.fillStyle = '#002D62'; // Bentley Navy
    aCtx.fillRect(0, 0, 512, 360);
    aCtx.fillStyle = '#FFFFFF';
    aCtx.font = 'bold 36px sans-serif';
    aCtx.textAlign = 'center';
    aCtx.fillText('BENTLEY UNIVERSITY', 256, 140);
    aCtx.font = 'bold 20px sans-serif';
    aCtx.fillStyle = '#41748D';
    aCtx.fillText('NATHAN R. MILLER HALL • ROOM 204', 256, 185);
    aCtx.fillStyle = '#D9D9D6';
    aCtx.fillRect(70, 210, 372, 4);
    aCtx.fillStyle = '#60A5FA';
    aCtx.font = '16px monospace';
    aCtx.fillText('FALCONS • CLASS OF 2029', 256, 250);

    const artTex = new THREE.CanvasTexture(artCanvas);
    const artPoster = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 2.2),
      new THREE.MeshBasicMaterial({ map: artTex })
    );
    artPoster.rotation.y = Math.PI / 2;
    artPoster.position.set(-roomW / 2 + 0.08, 5.0, 0);
    roomGroup.add(artPoster);

    // Horizontal Blinds across North Window
    const blindsMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
    for (let b = 0; b < 10; b++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.08, 0.05), blindsMat);
      slat.position.set(0, 6.5 - b * 0.16, -roomL / 2 + 0.15);
      slat.rotation.x = 0.22;
      roomGroup.add(slat);
    }

    scene.add(roomGroup);

    // ----------------------------------------------------
    // ARCHITECTURAL CLEARANCE ZONES GROUP
    // ----------------------------------------------------
    const clearanceGroup = new THREE.Group();
    clearanceGroup.name = 'clearance_zones';

    // 1. Entrance Door Swing Arc (3.0 ft swing radius)
    const swingGeo = new THREE.RingGeometry(0.2, 3.0, 32, 1, 0, Math.PI / 2);
    const swingMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });
    const doorSwing = new THREE.Mesh(swingGeo, swingMat);
    doorSwing.rotation.x = -Math.PI / 2;
    doorSwing.rotation.z = Math.PI;
    doorSwing.position.set(-2.0, 0.012, roomL / 2);
    clearanceGroup.add(doorSwing);

    // 2. Closet Door Clearance Zone (2ft depth in front of closet)
    const closetZoneGeo = new THREE.PlaneGeometry(2.2, 3.2);
    const closetZoneMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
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
      meshesMapRef.current.forEach((mesh) => interactiveMeshes.push(mesh));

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
        moveItem(draggedItemIdRef.current, pt.x, pt.z, true); // absolute position with 6-inch snap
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
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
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
      scene.background = new THREE.Color('#05070D');

      // Soft amber ambient
      const ambient = new THREE.AmbientLight(0xffa726, 0.55);
      lightsGroup.add(ambient);

      // Warm sunset lamp spotlight projecting golden halo
      const sunsetSpot = new THREE.SpotLight(0xff5722, 2.8, 18, Math.PI / 4, 0.5, 1);
      sunsetSpot.position.set(-4.0, 3.5, 1.8);
      sunsetSpot.target.position.set(0, 3.5, -7.5);
      sunsetSpot.castShadow = true;
      lightsGroup.add(sunsetSpot);
      lightsGroup.add(sunsetSpot.target);

      // Warm fairy light string
      const fairyLight = new THREE.PointLight(0xffb74d, 1.2, 12);
      fairyLight.position.set(0, 6.5, -7.5);
      lightsGroup.add(fairyLight);

    } else {
      // Daylight study mode
      scene.background = new THREE.Color('#080C15');

      const ambient = new THREE.AmbientLight(0xffffff, 0.9);
      lightsGroup.add(ambient);

      // North window directional daylight
      const sun = new THREE.DirectionalLight(0xfff5e6, 1.4);
      sun.position.set(0, 8, -9);
      sun.target.position.set(0, 0, 0);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      lightsGroup.add(sun);
      lightsGroup.add(sun.target);

      // Interior ceiling fixture
      const ceiling = new THREE.PointLight(0xffe8d6, 0.8, 25);
      ceiling.position.set(0, 7.5, 0);
      lightsGroup.add(ceiling);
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

    if (viewMode === '2d-floorplan') {
      // 2D Architectural Plan
      camera.position.set(0, 24, 0.001);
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
        camera.position.set(13, 14, 16);
        camera.lookAt(0, 2, 0);
        controls.target.set(0, 2, 0);
      }
    }
    controls.update();
  }, [viewMode, cameraPreset]);

  // Camera smooth focus on selected item
  useEffect(() => {
    if (!selectedItemId || !controlsRef.current || viewMode === '2d-floorplan') return;
    const targetItem = roomItems.find(i => i.id === selectedItemId);
    if (targetItem) {
      controlsRef.current.target.set(targetItem.x, targetItem.y + 1.0, targetItem.z);
      controlsRef.current.update();
    }
  }, [selectedItemId]);

  // Synchronize 3D meshes with `roomItems`
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    meshesMapRef.current.forEach((mesh) => scene.remove(mesh));
    meshesMapRef.current.clear();

    roomItems.forEach((item) => {
      const itemGroup = new THREE.Group();
      itemGroup.userData = { itemId: item.id };
      itemGroup.position.set(item.x, item.y, item.z);
      itemGroup.rotation.y = item.rotY || 0;

      const isSelected = item.id === selectedItemId;

      if (item.type === 'bed') {
        // Twin XL Bed Frame
        const frameMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x6366f1 : 0x6d4c41,
          roughness: 0.7
        });
        const frameGeo = new THREE.BoxGeometry(item.width, 0.4, item.depth);
        const bedFrame = new THREE.Mesh(frameGeo, frameMat);
        bedFrame.position.y = 1.4;
        bedFrame.castShadow = true;
        bedFrame.receiveShadow = true;
        itemGroup.add(bedFrame);

        // Bed Legs (34" clearance)
        const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8);
        [
          [-item.width / 2 + 0.15, 0.7, -item.depth / 2 + 0.15],
          [item.width / 2 - 0.15, 0.7, -item.depth / 2 + 0.15],
          [-item.width / 2 + 0.15, 0.7, item.depth / 2 - 0.15],
          [item.width / 2 - 0.15, 0.7, item.depth / 2 - 0.15]
        ].forEach(([lx, ly, lz]) => {
          const leg = new THREE.Mesh(legGeo, frameMat);
          leg.position.set(lx, ly, lz);
          leg.castShadow = true;
          itemGroup.add(leg);
        });

        // Headboard
        const headboard = new THREE.Mesh(new THREE.BoxGeometry(item.width, 1.8, 0.15), frameMat);
        headboard.position.set(0, 2.1, -item.depth / 2 + 0.08);
        itemGroup.add(headboard);

        // Mattress
        const mattress = new THREE.Mesh(
          new THREE.BoxGeometry(item.width - 0.1, 0.65, item.depth - 0.1),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
        );
        mattress.position.y = 1.8;
        mattress.castShadow = true;
        itemGroup.add(mattress);

        // Duvet / Bedding Cover (Theme Color)
        const duvetMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(item.color || '#879782'),
          roughness: 0.8
        });
        const duvet = new THREE.Mesh(
          new THREE.BoxGeometry(item.width - 0.08, 0.35, item.depth * 0.72),
          duvetMat
        );
        duvet.position.set(0, 2.15, item.depth * 0.12);
        itemGroup.add(duvet);

        // Pillow
        const pillow = new THREE.Mesh(
          new THREE.BoxGeometry(item.width * 0.7, 0.25, 1.3),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
        );
        pillow.position.set(0, 2.25, -item.depth / 2 + 1.0);
        itemGroup.add(pillow);

      } else if (item.type === 'desk') {
        const deskMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x6366f1 : 0xa27b5c,
          roughness: 0.6
        });
        const topGeo = new THREE.BoxGeometry(item.width, 0.15, item.depth);
        const deskTop = new THREE.Mesh(topGeo, deskMat);
        deskTop.position.y = item.height;
        deskTop.castShadow = true;
        itemGroup.add(deskTop);

        const sideGeo = new THREE.BoxGeometry(0.12, item.height, item.depth);
        const leftSide = new THREE.Mesh(sideGeo, deskMat);
        leftSide.position.set(-item.width / 2 + 0.1, item.height / 2, 0);
        leftSide.castShadow = true;
        itemGroup.add(leftSide);

        const rightSide = new THREE.Mesh(sideGeo, deskMat);
        rightSide.position.set(item.width / 2 - 0.1, item.height / 2, 0);
        rightSide.castShadow = true;
        itemGroup.add(rightSide);

        // Laptop on desk
        const laptop = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 0.04, 0.9),
          new THREE.MeshStandardMaterial({ color: 0x1e293b })
        );
        laptop.position.set(0, item.height + 0.1, 0);
        itemGroup.add(laptop);

        const screen = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 0.8, 0.04),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        screen.position.set(0, item.height + 0.45, -0.4);
        screen.rotation.x = -0.15;
        itemGroup.add(screen);

      } else if (item.type === 'chair') {
        const chairMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x6366f1 : 0x334155,
          roughness: 0.7
        });
        const seat = new THREE.Mesh(new THREE.BoxGeometry(item.width, 0.15, item.depth), chairMat);
        seat.position.y = 1.5;
        itemGroup.add(seat);

        const back = new THREE.Mesh(new THREE.BoxGeometry(item.width, 1.2, 0.15), chairMat);
        back.position.set(0, 2.1, item.depth / 2 - 0.1);
        itemGroup.add(back);

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
        pole.position.y = 0.7;
        itemGroup.add(pole);

      } else if (item.type === 'dresser') {
        const dresserMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x6366f1 : 0xa27b5c,
          roughness: 0.6
        });
        const dBody = new THREE.Mesh(new THREE.BoxGeometry(item.width, item.height, item.depth), dresserMat);
        dBody.position.y = item.height / 2;
        dBody.castShadow = true;
        itemGroup.add(dBody);

        [-0.4, 0, 0.4].forEach((offsetY) => {
          const handle = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.06, 0.06),
            new THREE.MeshStandardMaterial({ color: 0x0f172a })
          );
          handle.position.set(0, item.height / 2 + offsetY, item.depth / 2 + 0.04);
          itemGroup.add(handle);
        });

      } else if (item.type === 'rug') {
        const rug = new THREE.Mesh(
          new THREE.BoxGeometry(item.width, 0.03, item.depth),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color || '#A5B69F'),
            roughness: 0.95
          })
        );
        rug.position.y = 0.015;
        rug.receiveShadow = true;
        itemGroup.add(rug);

      } else if (item.type === 'fridge') {
        const fridgeMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x6366f1 : new THREE.Color(item.color || '#1e293b'),
          roughness: 0.3,
          metalness: 0.2
        });
        const fBody = new THREE.Mesh(new THREE.BoxGeometry(item.width, item.height, item.depth), fridgeMat);
        fBody.position.y = item.height / 2;
        fBody.castShadow = true;
        itemGroup.add(fBody);

        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.03, 0.7),
          new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9 })
        );
        handle.position.set(item.width / 2 - 0.2, item.height * 0.7, item.depth / 2 + 0.04);
        itemGroup.add(handle);

      } else if (item.type === 'microwave') {
        const mw = new THREE.Mesh(
          new THREE.BoxGeometry(item.width, item.height, item.depth),
          new THREE.MeshStandardMaterial({ color: isSelected ? 0x6366f1 : 0x334155, roughness: 0.4 })
        );
        mw.position.y = item.height / 2;
        mw.castShadow = true;
        itemGroup.add(mw);

      } else if (item.type === 'cart') {
        const cartMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x6366f1 : 0xf1f5f9,
          roughness: 0.5
        });
        [0.4, 1.4, 2.3].forEach((basketY) => {
          const basket = new THREE.Mesh(new THREE.BoxGeometry(item.width, 0.25, item.depth), cartMat);
          basket.position.y = basketY;
          basket.castShadow = true;
          itemGroup.add(basket);
        });

      } else if (item.type === 'plant') {
        const pot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.4, 0.3, 0.8, 16),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 })
        );
        pot.position.y = 0.4;
        pot.castShadow = true;
        itemGroup.add(pot);

        const foliage = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.7, 1),
          new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
        );
        foliage.position.y = 1.4;
        foliage.castShadow = true;
        itemGroup.add(foliage);

      } else if (item.type === 'lamp') {
        const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
        lampBase.position.y = 0.025;
        itemGroup.add(lampBase);

        const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, item.height), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
        lampStem.position.y = item.height / 2;
        itemGroup.add(lampStem);

        const lampHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
        lampHead.position.y = item.height;
        itemGroup.add(lampHead);

      } else {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(item.width, item.height, item.depth),
          new THREE.MeshStandardMaterial({
            color: isSelected ? 0x6366f1 : new THREE.Color(item.color || '#64748B'),
            roughness: 0.5
          })
        );
        box.position.y = item.height / 2;
        box.castShadow = true;
        itemGroup.add(box);
      }

      // Selection Ring
      if (isSelected) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(Math.max(item.width, item.depth) * 0.6, Math.max(item.width, item.depth) * 0.68, 32),
          new THREE.MeshBasicMaterial({ color: 0x6366f1, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.02;
        itemGroup.add(ring);
      }

      scene.add(itemGroup);
      meshesMapRef.current.set(item.id, itemGroup);
    });
  }, [roomItems, selectedItemId]);

  const activeSelectedItem = roomItems.find(i => i.id === selectedItemId);

  return (
    <div className="relative w-full h-full bg-[#07090E] overflow-hidden select-none">
      {/* 3D WebGL Canvas */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Top Bar: Modes & Controls (Robinhood/Polymarket Segmented Style) */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        {/* Left: View Mode Switcher */}
        <div className="pointer-events-auto flex items-center bg-[#0B0E14] p-1 rounded-lg border border-neutral-800 shadow-md text-xs">
          <button
            onClick={() => setViewMode('3d-dollhouse')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              viewMode === '3d-dollhouse'
                ? 'bg-neutral-800 text-white font-semibold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            3D Dollhouse
          </button>
          <button
            onClick={() => setViewMode('2d-floorplan')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              viewMode === '2d-floorplan'
                ? 'bg-neutral-800 text-white font-semibold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            2D Floor Plan
          </button>
          <button
            onClick={() => setViewMode('walkthrough')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              viewMode === 'walkthrough'
                ? 'bg-neutral-800 text-white font-semibold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Walk Inside
          </button>
        </div>

        {/* Right: Lighting Mode & Clearance Toggles */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Clearance Zones Overlay Toggle */}
          <button
            onClick={() => setShowClearanceZones(!showClearanceZones)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors shadow-md ${
              showClearanceZones
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : 'bg-[#0B0E14] text-neutral-400 border-neutral-800 hover:text-white'
            }`}
            title="Toggle Door & Closet Clearance Zones"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Clearance Zones</span>
          </button>

          {/* Lighting Mode: Daylight vs Cozy Evening */}
          <div className="flex items-center bg-[#0B0E14] p-1 rounded-lg border border-neutral-800 shadow-md">
            <button
              onClick={() => setAtmosphereMode('daylight')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                atmosphereMode === 'daylight'
                  ? 'bg-neutral-800 text-amber-400 shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Daylight Study Light"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setAtmosphereMode('cozy-evening')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                atmosphereMode === 'cozy-evening'
                  ? 'bg-neutral-800 text-indigo-400 shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Cozy Evening Amber Lamp"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Selected Item Floating HUD (Robinhood high-contrast precision) */}
      {activeSelectedItem && (
        <div className="absolute bottom-16 left-4 pointer-events-auto bg-[#0E121B] p-3.5 rounded-xl border border-neutral-700/80 shadow-2xl min-w-[280px] text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">Selected Item</span>
                {activeSelectedItem.isPreOwned && (
                  <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold px-1.5 py-0.2 rounded border border-emerald-500/20">
                    Owned ($0)
                  </span>
                )}
              </div>
              <h4 className="text-xs font-bold text-white truncate max-w-[190px] mt-0.5">{activeSelectedItem.name}</h4>
            </div>
            {activeSelectedItem.deletable && (
              <button
                onClick={() => removeItem(activeSelectedItem.id)}
                className="p-1 rounded-md text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Remove item"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* D-Pad & 90° Rotate controls */}
          <div className="mt-2.5 flex items-center justify-between">
            <div className="text-[11px] font-mono text-neutral-400 space-y-0.5">
              <div>X: {activeSelectedItem.x.toFixed(1)}' | Z: {activeSelectedItem.z.toFixed(1)}'</div>
              <div>{activeSelectedItem.width}' × {activeSelectedItem.depth}'</div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => rotateItem(activeSelectedItem.id, Math.PI / 2)}
                className="p-1.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 transition-colors"
                title="Rotate 90°"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-3 gap-0.5 bg-neutral-900 p-1 rounded-lg border border-neutral-800">
                <div />
                <button
                  onClick={() => moveItem(activeSelectedItem.id, 0, -0.5)}
                  className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
                  title="Move North"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <div />
                <button
                  onClick={() => moveItem(activeSelectedItem.id, -0.5, 0)}
                  className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
                  title="Move West"
                >
                  <ArrowLeft className="w-3 h-3" />
                </button>
                <div className="flex items-center justify-center">
                  <Move className="w-2.5 h-2.5 text-neutral-500" />
                </div>
                <button
                  onClick={() => moveItem(activeSelectedItem.id, 0.5, 0)}
                  className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
                  title="Move East"
                >
                  <ArrowRight className="w-3 h-3" />
                </button>
                <div />
                <button
                  onClick={() => moveItem(activeSelectedItem.id, 0, 0.5)}
                  className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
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
