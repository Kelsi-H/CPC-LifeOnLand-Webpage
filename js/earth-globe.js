import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  isLandCoordinate,
  classifyLandBiome,
  REGIONS_DATA,
  findNearestRegion
} from './world-land-data.js';

const OCEAN_RADIUS = 2.0;
const ICOSPHERE_SUBDIVISIONS = 16; // 20 * 16^2 = 5,120 crisp low-poly faces

/**
 * Converts (lat, lon) in degrees to 3D Cartesian coordinates on a sphere of radius r.
 * Convention: lon = 0° faces +Z, lon = +90°E faces +X, lat = +90°N faces +Y.
 */
export function latLonToVector3(lat, lon, r = OCEAN_RADIUS) {
  const latRad = THREE.MathUtils.degToRad(lat);
  const lonRad = THREE.MathUtils.degToRad(lon);
  const y = r * Math.sin(latRad);
  const cosLat = Math.cos(latRad);
  const x = r * cosLat * Math.sin(lonRad);
  const z = r * cosLat * Math.cos(lonRad);
  return new THREE.Vector3(x, y, z);
}

/**
 * Converts a 3D point on/near the sphere back to (lat, lon) in degrees.
 */
export function vector3ToLatLon(vec) {
  const n = vec.clone().normalize();
  const lat = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(n.y, -1, 1)));
  const lon = THREE.MathUtils.radToDeg(Math.atan2(n.x, n.z));
  return { lat, lon };
}

/**
 * Deterministic pseudo-random helper in [0, 1).
 */
function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Builds an indexed geodesic icosphere with organic low-poly vertex perturbation.
 */
function buildGeodesicSphere(subdivisions) {
  const t = (1 + Math.sqrt(5)) / 2;
  const baseVerts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize());

  const baseFaces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
  ];

  const vertices = [];
  const vertMap = new Map();

  function addVertex(v) {
    // Quantized key to weld shared subdivided vertices accurately
    const k = `${Math.round(v.x * 1e5)}_${Math.round(v.y * 1e5)}_${Math.round(v.z * 1e5)}`;
    if (vertMap.has(k)) return vertMap.get(k);
    const idx = vertices.length;
    vertices.push(v.clone().normalize());
    vertMap.set(k, idx);
    return idx;
  }

  const faces = [];

  for (const [i0, i1, i2] of baseFaces) {
    const v0 = baseVerts[i0];
    const v1 = baseVerts[i1];
    const v2 = baseVerts[i2];

    // Grid of barycentric points for this icosahedron triangle
    const grid = [];
    for (let r = 0; r <= subdivisions; r++) {
      const row = [];
      for (let c = 0; c <= subdivisions - r; c++) {
        const w1 = r / subdivisions;
        const w2 = c / subdivisions;
        const w0 = 1 - w1 - w2;
        const p = new THREE.Vector3()
          .addScaledVector(v0, w0)
          .addScaledVector(v1, w1)
          .addScaledVector(v2, w2)
          .normalize();
        row.push(addVertex(p));
      }
      grid.push(row);
    }

    for (let r = 0; r < subdivisions; r++) {
      for (let c = 0; c < subdivisions - r; c++) {
        const a = grid[r][c];
        const b = grid[r + 1][c];
        const d = grid[r][c + 1];
        faces.push([a, b, d]);
        if (c < subdivisions - r - 1) {
          const e = grid[r + 1][c + 1];
          faces.push([b, e, d]);
        }
      }
    }
  }

  // Apply gentle organic tangential jitter so facets look handcrafted low-poly
  const up = new THREE.Vector3(0, 1, 0);
  const altUp = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < vertices.length; i++) {
    const v = vertices[i];
    const ref = Math.abs(v.y) > 0.9 ? altUp : up;
    const tangent1 = new THREE.Vector3().crossVectors(v, ref).normalize();
    const tangent2 = new THREE.Vector3().crossVectors(v, tangent1).normalize();
    const j1 = (hash01(i * 3 + 1) - 0.5) * 0.032;
    const j2 = (hash01(i * 3 + 2) - 0.5) * 0.032;
    v.addScaledVector(tangent1, j1).addScaledVector(tangent2, j2).normalize();
  }

  return { vertices, faces };
}

/**
 * Helper to push a triangle with explicit outward normal check and per-triangle color.
 */
function pushColoredTriangle(positions, colors, vA, vB, vC, hexColor, outwardDir = null) {
  let a = vA, b = vB, c = vC;
  if (outwardDir) {
    const ab = new THREE.Vector3().subVectors(b, a);
    const ac = new THREE.Vector3().subVectors(c, a);
    const normal = new THREE.Vector3().crossVectors(ab, ac);
    if (normal.dot(outwardDir) < 0) {
      b = vC;
      c = vB;
    }
  }

  positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);

  const col = new THREE.Color().setHex(hexColor);
  for (let k = 0; k < 3; k++) {
    colors.push(col.r, col.g, col.b);
  }
}

/**
 * Creates the ocean BufferGeometry and raised extruded landmass BufferGeometry.
 */
function createLowPolyEarthMeshes() {
  const { vertices, faces } = buildGeodesicSphere(ICOSPHERE_SUBDIVISIONS);

  // Subtle radial ocean wave variation per vertex
  const oceanVerts = vertices.map((v, i) => {
    const ripple = (hash01(i * 7 + 5) - 0.5) * 0.022;
    return v.clone().multiplyScalar(OCEAN_RADIUS + ripple);
  });

  const oceanPositions = [];
  const oceanColors = [];
  const landFlags = new Array(faces.length).fill(false);
  const faceBiomes = new Array(faces.length).fill(null);

  // Accumulate vertex height averages for smooth, crack-free connected continents
  const vertHeightSum = new Float32Array(vertices.length);
  const vertHeightCount = new Uint16Array(vertices.length);

  // Edge -> list of adjacent face indices for coastline skirt extrusion
  const edgeToFaces = new Map();

  for (let fIdx = 0; fIdx < faces.length; fIdx++) {
    const [ia, ib, ic] = faces[fIdx];

    // Record edges
    const pairs = [[ia, ib], [ib, ic], [ic, ia]];
    for (const [u, v] of pairs) {
      const key = u < v ? `${u}_${v}` : `${v}_${u}`;
      if (!edgeToFaces.has(key)) edgeToFaces.set(key, []);
      edgeToFaces.get(key).push({ faceIdx: fIdx, u, v });
    }

    // Centroid on unit sphere -> (lat, lon)
    const centroid = new THREE.Vector3()
      .add(vertices[ia])
      .add(vertices[ib])
      .add(vertices[ic])
      .divideScalar(3)
      .normalize();

    const { lat, lon } = vector3ToLatLon(centroid);

    // Arctic polar cap (raised ice like reference image) or continent polygon
    const isArcticCap = lat > 76.5;
    const isLand = isArcticCap || isLandCoordinate(lon, lat);

    if (isLand) {
      landFlags[fIdx] = true;
      const biomeInfo = classifyLandBiome(lon, lat, fIdx);
      faceBiomes[fIdx] = biomeInfo;

      vertHeightSum[ia] += biomeInfo.height;
      vertHeightSum[ib] += biomeInfo.height;
      vertHeightSum[ic] += biomeInfo.height;
      vertHeightCount[ia]++;
      vertHeightCount[ib]++;
      vertHeightCount[ic]++;
    }

    // Build ocean triangle underneath all faces (even under land, seamless base)
    const jitter = hash01(fIdx * 13 + 3);
    const latAbs = Math.abs(lat);
    const oceanPalette =
      latAbs < 24
        ? [0x59b6ed, 0x4ca9e3, 0x62bef0, 0x459fd9]
        : [0x4b9fd8, 0x3f91ca, 0x56aadf, 0x3b89c2];
    const oceanColor = oceanPalette[Math.floor(jitter * oceanPalette.length)];

    pushColoredTriangle(
      oceanPositions,
      oceanColors,
      oceanVerts[ia],
      oceanVerts[ib],
      oceanVerts[ic],
      oceanColor,
      centroid
    );
  }

  // Compute final raised land vertex positions
  const landTopVerts = vertices.map((v, i) => {
    if (vertHeightCount[i] === 0) return v.clone().multiplyScalar(OCEAN_RADIUS);
    const avgHeight = vertHeightSum[i] / vertHeightCount[i];
    const microRelief = (hash01(i * 19 + 11) - 0.5) * 0.012;
    return v.clone().multiplyScalar(OCEAN_RADIUS + avgHeight + microRelief);
  });

  const landBaseVerts = vertices.map((v) =>
    v.clone().multiplyScalar(OCEAN_RADIUS - 0.025)
  );

  const landPositions = [];
  const landColors = [];

  // Emit raised continent top triangles
  for (let fIdx = 0; fIdx < faces.length; fIdx++) {
    if (!landFlags[fIdx]) continue;
    const [ia, ib, ic] = faces[fIdx];
    const biomeInfo = faceBiomes[fIdx];
    const centroid = new THREE.Vector3()
      .add(vertices[ia])
      .add(vertices[ib])
      .add(vertices[ic])
      .divideScalar(3)
      .normalize();

    pushColoredTriangle(
      landPositions,
      landColors,
      landTopVerts[ia],
      landTopVerts[ib],
      landTopVerts[ic],
      biomeInfo.color,
      centroid
    );
  }

  // Emit crisp vertical coastline cliff walls where land borders ocean
  for (const adjList of edgeToFaces.values()) {
    if (adjList.length !== 2) continue;
    const [e0, e1] = adjList;
    const land0 = landFlags[e0.faceIdx];
    const land1 = landFlags[e1.faceIdx];
    if (land0 === land1) continue;

    const landEdge = land0 ? e0 : e1;
    const oceanEdge = land0 ? e1 : e0;
    const biomeInfo = faceBiomes[landEdge.faceIdx];

    // Outward normal direction from land face toward ocean face
    const [oa, ob, oc] = faces[oceanEdge.faceIdx];
    const oceanCenter = new THREE.Vector3()
      .add(vertices[oa])
      .add(vertices[ob])
      .add(vertices[oc])
      .divideScalar(3);

    const [la, lb, lc] = faces[landEdge.faceIdx];
    const landCenter = new THREE.Vector3()
      .add(vertices[la])
      .add(vertices[lb])
      .add(vertices[lc])
      .divideScalar(3);

    const cliffOutward = new THREE.Vector3().subVectors(oceanCenter, landCenter).normalize();

    const uTop = landTopVerts[landEdge.u];
    const vTop = landTopVerts[landEdge.v];
    const uBase = landBaseVerts[landEdge.u];
    const vBase = landBaseVerts[landEdge.v];

    pushColoredTriangle(
      landPositions,
      landColors,
      uTop,
      vTop,
      vBase,
      biomeInfo.cliffColor,
      cliffOutward
    );
    pushColoredTriangle(
      landPositions,
      landColors,
      uTop,
      vBase,
      uBase,
      biomeInfo.cliffColor,
      cliffOutward
    );
  }

  // Ocean Mesh
  const oceanGeo = new THREE.BufferGeometry();
  oceanGeo.setAttribute('position', new THREE.Float32BufferAttribute(oceanPositions, 3));
  oceanGeo.setAttribute('color', new THREE.Float32BufferAttribute(oceanColors, 3));
  oceanGeo.computeVertexNormals();

  const oceanMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.62,
    metalness: 0.04
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.name = 'ocean';

  // Raised Landmass Mesh
  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute('position', new THREE.Float32BufferAttribute(landPositions, 3));
  landGeo.setAttribute('color', new THREE.Float32BufferAttribute(landColors, 3));
  landGeo.computeVertexNormals();

  const landMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.78,
    metalness: 0.02
  });
  const landMesh = new THREE.Mesh(landGeo, landMat);
  landMesh.name = 'land';

  return { oceanMesh, landMesh };
}

/**
 * Creates a soft elliptical studio ground shadow texture matching the reference aesthetic.
 */
function createGroundShadowMesh() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(130, 146, 158, 0.30)');
  grad.addColorStop(0.55, 'rgba(155, 170, 180, 0.12)');
  grad.addColorStop(1, 'rgba(155, 170, 180, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  const geo = new THREE.PlaneGeometry(5.6, 4.2);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(-0.35, -2.55, 0.1);
  return mesh;
}

/**
 * Initializes the interactive 3D Low-Poly Earth scene inside #globe-canvas-wrap.
 */
export function initLowPolyEarth({ canvas, container, tooltipEl, onSelectRegion }) {
  const scene = new THREE.Scene();

  const width = container.clientWidth || 680;
  const height = container.clientHeight || 500;

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  // Start facing Europe, Africa & Americas margin with full floating shadow visible
  camera.position.set(0.4, 1.65, 7.2);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  // Bright, soft natural daylight lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcfdad0, 1.35);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff9ee, 1.65);
  sunLight.position.set(5.5, 6.5, 5.2);
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xd9ecfa, 0.55);
  fillLight.position.set(-5.0, -3.0, -4.0);
  scene.add(fillLight);

  // Globe group (Earth + clickable pins)
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  const { oceanMesh, landMesh } = createLowPolyEarthMeshes();
  globeGroup.add(oceanMesh);
  globeGroup.add(landMesh);

  // Soft studio shadow underneath the floating Earth
  const shadowMesh = createGroundShadowMesh();
  scene.add(shadowMesh);

  // Low-poly 3D Hotspot Beacons
  const pinGroup = new THREE.Group();
  globeGroup.add(pinGroup);

  const pinMeshes = [];
  const pinGeo = new THREE.OctahedronGeometry(0.068, 0);
  const ringGeo = new THREE.RingGeometry(0.085, 0.12, 6);

  REGIONS_DATA.forEach((region) => {
    const surfaceRadius = region.type === 'land' ? OCEAN_RADIUS + 0.125 : OCEAN_RADIUS + 0.085;
    const pos = latLonToVector3(region.lat, region.lon, surfaceRadius);
    const normal = pos.clone().normalize();

    const baseColor = region.type === 'land' ? 0xd47e57 : 0x2675a8;
    const pinMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      flatShading: true,
      roughness: 0.45,
      emissive: baseColor,
      emissiveIntensity: 0.18
    });

    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.position.copy(pos);
    pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    pin.userData = {
      regionId: region.id,
      region,
      basePos: pos.clone(),
      normal,
      baseColor
    };

    // Low-poly hexagonal halo ring flat on surface
    const ringMat = new THREE.MeshBasicMaterial({
      color: region.type === 'land' ? 0xf7e3c6 : 0xd6eefc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(latLonToVector3(region.lat, region.lon, surfaceRadius - 0.04));
    ring.lookAt(normal.clone().multiplyScalar(10));
    pin.userData.ring = ring;

    pinGroup.add(pin);
    pinGroup.add(ring);
    pinMeshes.push(pin);
  });

  // Active tap indicator ring (appears wherever the user taps on land or ocean!)
  const tapMarkerGeo = new THREE.RingGeometry(0.075, 0.115, 6);
  const tapMarkerMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.95
  });
  const tapMarker = new THREE.Mesh(tapMarkerGeo, tapMarkerMat);
  tapMarker.visible = false;
  globeGroup.add(tapMarker);

  // OrbitControls for smooth user spinning & zooming
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.minDistance = 3.5;
  controls.maxDistance = 9.5;
  controls.rotateSpeed = 0.72;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.55;

  let isAutoSpinning = true;
  let activeFilter = 'all';
  let activeRegionId = REGIONS_DATA[0].id;
  let cameraTargetPos = null;

  // Raycaster for hover + tap interaction
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;

  function getNormalizedPointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    return rect;
  }

  function getVisiblePins() {
    return pinMeshes.filter((p) => p.visible);
  }

  canvas.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
    // Cancel camera tween if user grabs the globe
    cameraTargetPos = null;
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = getNormalizedPointer(e);
    raycaster.setFromCamera(pointer, camera);

    const pinHits = raycaster.intersectObjects(getVisiblePins(), false);
    if (pinHits.length > 0) {
      const { region } = pinHits[0].object.userData;
      canvas.style.cursor = 'pointer';
      tooltipEl.textContent = `${region.name} (${region.type === 'land' ? 'Land' : 'Ocean'})`;
      tooltipEl.style.left = `${e.clientX - rect.left}px`;
      tooltipEl.style.top = `${e.clientY - rect.top}px`;
      tooltipEl.classList.remove('hidden');
      return;
    }

    const globeHits = raycaster.intersectObjects([landMesh, oceanMesh], false);
    if (globeHits.length > 0) {
      const hit = globeHits[0];
      const hitType = hit.object === landMesh ? 'land' : 'ocean';
      const { lat, lon } = vector3ToLatLon(hit.point);
      const nearest = findNearestRegion(lat, lon, hitType);
      canvas.style.cursor = 'pointer';
      tooltipEl.textContent = `Tap to inspect: ${nearest.name}`;
      tooltipEl.style.left = `${e.clientX - rect.left}px`;
      tooltipEl.style.top = `${e.clientY - rect.top}px`;
      tooltipEl.classList.remove('hidden');
    } else {
      canvas.style.cursor = 'grab';
      tooltipEl.classList.add('hidden');
    }
  });

  canvas.addEventListener('pointerleave', () => {
    tooltipEl.classList.add('hidden');
  });

  canvas.addEventListener('pointerup', (e) => {
    const moveDist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moveDist > 6) return; // Ignore drag gestures

    getNormalizedPointer(e);
    raycaster.setFromCamera(pointer, camera);

    // 1. Check direct pin click
    const pinHits = raycaster.intersectObjects(getVisiblePins(), false);
    if (pinHits.length > 0) {
      const region = pinHits[0].object.userData.region;
      selectRegion(region, pinHits[0].object.userData.basePos, false);
      return;
    }

    // 2. Check click anywhere on Land or Ocean mesh
    const globeHits = raycaster.intersectObjects([landMesh, oceanMesh], false);
    if (globeHits.length > 0) {
      const hit = globeHits[0];
      const hitType = hit.object === landMesh ? 'land' : 'ocean';
      const { lat, lon } = vector3ToLatLon(hit.point);
      const nearest = findNearestRegion(lat, lon, hitType);
      selectRegion(nearest, hit.point, false);
    }
  });

  function placeTapMarker(point, type) {
    const normal = point.clone().normalize();
    const r = type === 'land' ? OCEAN_RADIUS + 0.095 : OCEAN_RADIUS + 0.035;
    tapMarker.position.copy(normal.clone().multiplyScalar(r));
    tapMarker.lookAt(normal.clone().multiplyScalar(12));
    tapMarkerMat.color.setHex(type === 'land' ? 0xfff5dc : 0xe3f6ff);
    tapMarker.visible = true;
  }

  function selectRegion(region, hitPoint = null, focusCamera = true) {
    activeRegionId = region.id;

    pinMeshes.forEach((pin) => {
      const isSelected = pin.userData.regionId === region.id;
      pin.scale.setScalar(isSelected ? 1.55 : 1.0);
      pin.material.emissiveIntensity = isSelected ? 0.55 : 0.16;
      pin.userData.ring.scale.setScalar(isSelected ? 1.45 : 1.0);
    });

    const markerPos = hitPoint || latLonToVector3(region.lat, region.lon, OCEAN_RADIUS + 0.1);
    placeTapMarker(markerPos, region.type);

    if (focusCamera) {
      const dist = camera.position.length();
      const targetDir = latLonToVector3(region.lat, region.lon, 1).normalize();
      cameraTargetPos = targetDir.multiplyScalar(Math.max(5.4, Math.min(dist, 7.2)));
    }

    onSelectRegion(region);
  }

  function setFilter(filter) {
    activeFilter = filter;
    pinMeshes.forEach((pin) => {
      const match = filter === 'all' || pin.userData.region.type === filter;
      pin.visible = match;
      pin.userData.ring.visible = match;
    });
  }

  function setAutoSpin(enabled) {
    isAutoSpinning = enabled;
    controls.autoRotate = enabled;
  }

  function resetView() {
    cameraTargetPos = new THREE.Vector3(0.4, 1.65, 7.2);
  }

  // Responsive resize observer
  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  resizeObserver.observe(container);

  // Render loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // Gentle floating bob on active beacon & subtle idle globe float
    globeGroup.position.y = Math.sin(elapsed * 1.1) * 0.035;

    pinMeshes.forEach((pin, idx) => {
      if (!pin.visible) return;
      const isSelected = pin.userData.regionId === activeRegionId;
      const bob = Math.sin(elapsed * 2.6 + idx) * (isSelected ? 0.025 : 0.01);
      pin.position.copy(pin.userData.basePos).addScaledVector(pin.userData.normal, bob);
      pin.rotation.y = elapsed * (isSelected ? 1.6 : 0.7);
    });

    if (tapMarker.visible) {
      const pulse = 1 + Math.sin(elapsed * 4.5) * 0.14;
      tapMarker.scale.setScalar(pulse);
    }

    if (cameraTargetPos) {
      camera.position.lerp(cameraTargetPos, 0.075);
      if (camera.position.distanceTo(cameraTargetPos) < 0.04) {
        cameraTargetPos = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  return {
    focusRegion: (region) => selectRegion(region, null, true),
    setFilter,
    setAutoSpin,
    isAutoSpinning: () => isAutoSpinning,
    resetView
  };
}
