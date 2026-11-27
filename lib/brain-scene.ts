// Escena 3D de la pantalla «Analizando».
//
// Un cerebro aparece y gira; una franja lo "escanea" y de él salen 9 líneas,
// una por cada señal que mide el modelo (app/ml/features.py en el backend).
// Por las líneas viaja información hacia una hoja de test, cuyas 3 filas
// (vocabulario, fluidez y detalles: los mismos grupos del resultado) se van
// completando. Cuando las 3 están completas aparecen las marcas y vuelve a
// empezar, porque el análisis puede tardar más que una vuelta.
//
// Todo es geometría propia, hecha con código: no hay modelos 3D descargados
// (ni licencias de terceros) y la escena no pesa más que este archivo.
// Este módulo no sabe nada de React: lo monta components/screening/BrainScene.tsx.

import {
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CubicBezierCurve3,
  CylinderGeometry,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Timer,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

export type BrainSceneHandle = { dispose: () => void };

// Cuántas señales alimentan cada fila de la hoja: vocabulario, fluidez y
// detalles de la imagen (los grupos de app/ml/features.py en el backend).
const SIGNALS_PER_ROW = [1, 3, 5] as const;
const PULSES_PER_LINE = 2;
// Cuánto llena una fila cada pulso que llega. Repartido entre las líneas de la
// fila, para que las 3 filas tarden lo mismo (unos 3 segundos).
const ROW_FILL_PER_ARRIVAL = 0.24;
const HOLD_WHEN_COMPLETE_SECONDS = 1.4;

// Línea de tiempo (en segundos). Corta a propósito: con Groq, el análisis
// suele tardar pocos segundos y la persona tiene que llegar a ver la hoja.
const BRAIN_APPEARS_IN = 0.8;
const CARD_APPEARS_AT = 0.3;
const LINES_START_AT = 0.8;
const LINE_STAGGER = 0.08;
const LINE_DRAW_SECONDS = 0.6;
const PULSE_SPEED = 0.7; // vueltas por segundo: cada pulso tarda ~1,4 s en llegar

type Layout = "horizontal" | "vertical";

type Palette = {
  ink: Color;
  brain: Color;
  card: Color;
  cardEdge: Color;
  faint: Color;
  track: Color;
};

// ---------------------------------------------------------------------------
// Colores: salen de los tokens de la marca (app/globals.css), así la escena
// sigue el modo claro u oscuro igual que el resto de la página.
// ---------------------------------------------------------------------------

function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => new Color(style.getPropertyValue(name).trim() || fallback);
  const ink = read("--color-ink", "#000080");
  const paper = read("--color-paper", "#f0f4f8");
  // Mezcla en sRGB, como los tokens de la marca (--color-ink-faint es un 40%
  // de tinta sobre papel). Three.js mezcla en espacio lineal y los tonos
  // intermedios salían demasiado claros.
  const paperRgb = paper.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
  const inkRgb = ink.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
  const mix = (amount: number) =>
    new Color().setRGB(
      MathUtils.lerp(paperRgb.r, inkRgb.r, amount),
      MathUtils.lerp(paperRgb.g, inkRgb.g, amount),
      MathUtils.lerp(paperRgb.b, inkRgb.b, amount),
      SRGBColorSpace,
    );
  // En modo claro la hoja es blanca, para que se despegue del fondo papel;
  // en modo oscuro, un azul apenas más claro que el fondo.
  const paperIsLight = paper.getHSL({ h: 0, s: 0, l: 0 }).l > 0.5;
  return {
    ink,
    brain: mix(0.5),
    card: paperIsLight ? new Color("#ffffff") : mix(0.08),
    cardEdge: mix(0.3),
    faint: mix(0.3),
    track: mix(paperIsLight ? 0.1 : 0.2),
  };
}

// ---------------------------------------------------------------------------
// Ruido 3D (Perlin) para dibujar los surcos del cerebro. Con semilla fija:
// el cerebro es siempre el mismo.
// ---------------------------------------------------------------------------

function createNoise(seed: number) {
  const values = Array.from({ length: 256 }, (_, index) => index);
  let state = seed;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  const p = new Uint8Array(512);
  for (let i = 0; i < 512; i++) p[i] = values[i & 255];

  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + t * (b - a);
  const grad = (hash: number, x: number, y: number, z: number) => {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  };

  return (x: number, y: number, z: number) => {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const Z = Math.floor(z) & 255;
    x -= Math.floor(x);
    y -= Math.floor(y);
    z -= Math.floor(z);
    const u = fade(x);
    const v = fade(y);
    const w = fade(z);
    const A = p[X] + Y;
    const AA = p[A] + Z;
    const AB = p[A + 1] + Z;
    const B = p[X + 1] + Y;
    const BA = p[B] + Z;
    const BB = p[B + 1] + Z;
    return lerp(
      lerp(
        lerp(grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z), u),
        lerp(grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z), u),
        v,
      ),
      lerp(
        lerp(grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1), u),
        lerp(grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1), u),
        v,
      ),
      w,
    );
  };
}

// ---------------------------------------------------------------------------
// Cerebro
// ---------------------------------------------------------------------------

/** Una esfera con vértices compartidos (para que las normales queden suaves al deformarla). */
function smoothSphere(detail: number): BufferGeometry {
  const geometry = new IcosahedronGeometry(1, detail);
  geometry.deleteAttribute("normal");
  geometry.deleteAttribute("uv");
  const merged = mergeVertices(geometry);
  geometry.dispose();
  return merged;
}

/** Corteza: más larga de adelante hacia atrás, base plana, cisura en el medio y surcos. */
function buildCortex(noise: ReturnType<typeof createNoise>): BufferGeometry {
  const geometry = smoothSphere(64);
  const position = geometry.getAttribute("position") as BufferAttribute;
  const point = new Vector3();

  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).normalize();
    let x = point.x * 0.98;
    let y = point.y * 0.8;
    const z = point.z * 1.22;
    if (y < -0.22) y = -0.22 + (y + 0.22) * 0.5; // la base del cerebro es más plana

    // Cisura entre los dos hemisferios: un surco profundo arriba, en el medio.
    const fissure = Math.exp(-((point.x / 0.075) ** 2)) * MathUtils.smoothstep(point.y, -0.45, 0.25);
    // Surcos: líneas finas donde el ruido pasa por cero, en dos tamaños.
    const coarse = noise(point.x * 2.4 + 3.1, point.y * 2.4, point.z * 2.4);
    const fine = noise(point.x * 5.1, point.y * 5.1 + 7.3, point.z * 5.1);
    const sulci = 0.055 * Math.exp(-((coarse / 0.09) ** 2)) + 0.025 * Math.exp(-((fine / 0.1) ** 2));
    const scale = (1 - 0.16 * fissure) * (1 - sulci);

    x *= scale;
    position.setXYZ(i, x, y * scale, z * scale);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Cerebelo: más chico, abajo y atrás, con pliegues horizontales finos. */
function buildCerebellum(): BufferGeometry {
  const geometry = smoothSphere(40);
  const position = geometry.getAttribute("position") as BufferAttribute;
  const point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).normalize();
    const folds = 1 - 0.06 * Math.exp(-((Math.sin(point.y * 22) / 0.3) ** 2));
    position.setXYZ(i, point.x * 0.62 * folds, point.y * 0.34 * folds, point.z * 0.46 * folds);
  }
  geometry.computeVertexNormals();
  return geometry;
}

type Brain = {
  group: Group;
  scanPoints: Points;
  scanAlpha: Float32Array;
  scanHeights: Float32Array;
  ring: Mesh;
  materials: { body: MeshStandardMaterial; points: PointsMaterial; ring: MeshBasicMaterial };
};

function buildBrain(palette: Palette): Brain {
  const group = new Group();
  const body = new MeshStandardMaterial({ color: palette.brain, roughness: 0.62, metalness: 0.06 });

  const cortexGeometry = buildCortex(createNoise(2026));
  group.add(new Mesh(cortexGeometry, body));

  const cerebellum = new Mesh(buildCerebellum(), body);
  cerebellum.position.set(0, -0.5, -0.74);
  group.add(cerebellum);

  const stem = new Mesh(new CylinderGeometry(0.15, 0.11, 0.6, 24), body);
  stem.position.set(0, -0.78, -0.4);
  stem.rotation.x = 0.38;
  group.add(stem);

  // Puntos sobre la corteza que se encienden cuando pasa la franja de escaneo.
  const cortexPositions = cortexGeometry.getAttribute("position") as BufferAttribute;
  const pointCount = Math.floor(cortexPositions.count / 7);
  const positions = new Float32Array(pointCount * 3);
  const colors = new Float32Array(pointCount * 4);
  const scanHeights = new Float32Array(pointCount);
  for (let i = 0; i < pointCount; i++) {
    const source = i * 7;
    const nx = cortexPositions.getX(source);
    const ny = cortexPositions.getY(source);
    const nz = cortexPositions.getZ(source);
    const length = Math.hypot(nx, ny, nz) || 1;
    // Un poco por fuera de la superficie, para que no queden tapados.
    positions.set([nx * (1 + 0.025 / length), ny * (1 + 0.025 / length), nz * (1 + 0.025 / length)], i * 3);
    scanHeights[i] = ny;
  }
  const pointGeometry = new BufferGeometry();
  pointGeometry.setAttribute("position", new BufferAttribute(positions, 3));
  pointGeometry.setAttribute("color", new BufferAttribute(colors, 4));
  const pointsMaterial = new PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  });
  const scanPoints = new Points(pointGeometry, pointsMaterial);
  group.add(scanPoints);

  // Anillo que acompaña a la franja de escaneo (no gira con el cerebro).
  const ringMaterial = new MeshBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.45 });
  const ring = new Mesh(new TorusGeometry(1, 0.007, 8, 160), ringMaterial);
  ring.rotation.x = Math.PI / 2;

  return {
    group,
    scanPoints,
    scanAlpha: colors,
    scanHeights,
    ring,
    materials: { body, points: pointsMaterial, ring: ringMaterial },
  };
}

// ---------------------------------------------------------------------------
// Hoja de test
// ---------------------------------------------------------------------------

type TestRow = {
  /** Punto (en coordenadas de la hoja) donde llegan las líneas de esta fila. */
  anchor: Vector3;
  fill: Mesh;
  check: Group;
};

type TestCard = {
  group: Group;
  rows: TestRow[];
  materials: {
    card: MeshBasicMaterial;
    edge: MeshStandardMaterial;
    ink: MeshBasicMaterial;
    faint: MeshBasicMaterial;
    track: MeshBasicMaterial;
  };
};

function flatBar(width: number, height: number, material: Material, fromLeft = false) {
  const geometry = new BoxGeometry(width, height, 0.02);
  if (fromLeft) geometry.translate(width / 2, 0, 0); // crece desde la izquierda al escalar
  return new Mesh(geometry, material);
}

function buildTestCard(palette: Palette): TestCard {
  const group = new Group();
  const materials = {
    // Sin sombreado: la hoja se ve del color exacto, como un papel.
    card: new MeshBasicMaterial({ color: palette.card }),
    edge: new MeshStandardMaterial({ color: palette.cardEdge, roughness: 0.9 }),
    ink: new MeshBasicMaterial({ color: palette.ink }),
    faint: new MeshBasicMaterial({ color: palette.faint }),
    track: new MeshBasicMaterial({ color: palette.track }),
  };

  const sheet = new Mesh(new RoundedBoxGeometry(2, 2.6, 0.08, 4, 0.1), materials.card);
  const edge = new Mesh(new RoundedBoxGeometry(2.07, 2.67, 0.05, 4, 0.12), materials.edge);
  edge.position.z = -0.03;
  group.add(edge, sheet);

  const front = 0.05;
  const title = flatBar(0.95, 0.12, materials.ink, true);
  title.position.set(-0.78, 1.0, front);
  const subtitle = flatBar(0.62, 0.06, materials.faint, true);
  subtitle.position.set(-0.78, 0.8, front);
  group.add(title, subtitle);

  const rows: TestRow[] = SIGNALS_PER_ROW.map((_, index) => {
    const y = 0.32 - index * 0.56;

    const bullet = new Mesh(new TorusGeometry(0.06, 0.018, 8, 32), materials.ink);
    bullet.position.set(-0.78, y, front);
    const label = flatBar(0.5, 0.055, materials.faint, true);
    label.position.set(-0.6, y + 0.09, front);
    const track = flatBar(1.2, 0.09, materials.track, true);
    track.position.set(-0.6, y - 0.07, front);
    const fill = flatBar(1.2, 0.09, materials.ink, true);
    fill.position.set(-0.6, y - 0.07, front + 0.012);
    fill.scale.x = 0.0001;

    // Marca de "listo" (✓) hecha con dos barras.
    const check = new Group();
    const short = flatBar(0.1, 0.035, materials.ink);
    short.position.set(-0.035, -0.02, 0);
    short.rotation.z = -Math.PI / 4;
    const long = flatBar(0.2, 0.035, materials.ink);
    long.position.set(0.045, 0.025, 0);
    long.rotation.z = Math.PI / 3.6;
    check.add(short, long);
    check.position.set(0.8, y + 0.02, front + 0.01);
    check.scale.setScalar(0.0001);

    group.add(bullet, label, track, fill, check);
    return { anchor: new Vector3(-0.78, y, front), fill, check };
  });

  return { group, rows, materials };
}

// ---------------------------------------------------------------------------
// Líneas de información
// ---------------------------------------------------------------------------

type InfoLine = {
  curve: CubicBezierCurve3;
  tube: Mesh<TubeGeometry, MeshBasicMaterial>;
  pulses: Mesh[];
  previousPhase: number[];
  row: number;
  delay: number;
};

const TUBE_SEGMENTS = 90;
const TUBE_SIDES = 6;

function buildLines(
  brainCenter: Vector3,
  card: TestCard,
  layout: Layout,
  lineMaterial: MeshBasicMaterial,
  pulseGeometry: SphereGeometry,
  pulseMaterial: MeshBasicMaterial,
): InfoLine[] {
  card.group.updateMatrixWorld(true);
  const lines: InfoLine[] = [];
  let index = 0;

  SIGNALS_PER_ROW.forEach((count, row) => {
    const end = card.rows[row].anchor.clone().applyMatrix4(card.group.matrixWorld);
    for (let signal = 0; signal < count; signal++, index++) {
      const towardCard = end.clone().sub(brainCenter).normalize();
      const spread = (signal - (count - 1) / 2) * 0.22;
      const depth = ((index % 3) - 1) * 0.32;

      // Nace adentro del cerebro (el cerebro es opaco y tapa ese tramo), del lado que mira a la hoja.
      const start = brainCenter
        .clone()
        .addScaledVector(towardCard, 0.5)
        .add(new Vector3(layout === "vertical" ? spread : 0, layout === "horizontal" ? spread + (row - 1) * 0.28 : 0, depth));
      const control1 = start
        .clone()
        .addScaledVector(towardCard, 1.05)
        .add(new Vector3(0, layout === "horizontal" ? spread * 1.6 + (row - 1) * 0.35 : 0, 0.55 + 0.3 * (index % 3)));
      const control2 = end
        .clone()
        .add(layout === "horizontal" ? new Vector3(-0.95, 0, 0.3) : new Vector3(-0.85, 0.45, 0.3));
      const curve = new CubicBezierCurve3(start, control1, control2, end);

      const tube = new Mesh(new TubeGeometry(curve, TUBE_SEGMENTS, 0.011, TUBE_SIDES, false), lineMaterial);
      tube.geometry.setDrawRange(0, 0);

      const pulses = Array.from({ length: PULSES_PER_LINE }, () => {
        const pulse = new Mesh(pulseGeometry, pulseMaterial);
        pulse.visible = false;
        return pulse;
      });
      lines.push({ curve, tube, pulses, previousPhase: pulses.map(() => 0), row, delay: index * LINE_STAGGER });
    }
  });
  return lines;
}

// ---------------------------------------------------------------------------
// Escena completa
// ---------------------------------------------------------------------------

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutBack = (t: number) => {
  const overshoot = 1.6;
  return 1 + (overshoot + 1) * (t - 1) ** 3 + overshoot * (t - 1) ** 2;
};

export function createBrainScene(container: HTMLElement): BrainSceneHandle {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 100);

  scene.add(new AmbientLight(0xffffff, 0.9));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 6);
  const rim = new DirectionalLight(0xffffff, 1.6);
  rim.position.set(-4, 2, -5);
  scene.add(key, rim);

  let palette = readPalette();
  const brain = buildBrain(palette);
  const card = buildTestCard(palette);
  scene.add(brain.group, brain.ring, card.group);

  const lineMaterial = new MeshBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.5 });
  const pulseMaterial = new MeshBasicMaterial({ color: palette.ink });
  const pulseGeometry = new SphereGeometry(0.038, 14, 10);
  const linesGroup = new Group();
  scene.add(linesGroup);

  let layout: Layout = "horizontal";
  let lines: InfoLine[] = [];
  const brainCenter = new Vector3();

  function applyLayout(width: number, height: number) {
    const aspect = width / Math.max(height, 1);
    layout = aspect >= 1.05 ? "horizontal" : "vertical";

    if (layout === "horizontal") {
      brainCenter.set(-1.75, 0.05, 0);
      card.group.position.set(1.85, 0, 0);
      card.group.rotation.set(0.04, -0.32, 0);
      card.group.scale.setScalar(1);
    } else {
      brainCenter.set(0, 1.45, 0);
      card.group.position.set(0.05, -1.6, 0);
      card.group.rotation.set(-0.12, -0.18, 0);
      card.group.scale.setScalar(0.88);
    }
    brain.group.position.copy(brainCenter);

    // Encuadre: que todo entre con un margen, sea cual sea la forma del recuadro.
    const [contentWidth, contentHeight] = layout === "horizontal" ? [6.4, 3.3] : [3.1, 6.2];
    const halfFov = MathUtils.degToRad(camera.fov / 2);
    const distanceForHeight = contentHeight / 2 / Math.tan(halfFov);
    const distanceForWidth = contentWidth / 2 / (Math.tan(halfFov) * aspect);
    camera.aspect = aspect;
    camera.position.set(0, 0.35, Math.max(distanceForHeight, distanceForWidth) * 1.08);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    // Las líneas dependen de dónde quedó cada cosa: se rehacen.
    for (const line of lines) {
      line.tube.geometry.dispose();
      linesGroup.remove(line.tube, ...line.pulses);
    }
    lines = buildLines(brainCenter, card, layout, lineMaterial, pulseGeometry, pulseMaterial);
    for (const line of lines) linesGroup.add(line.tube, ...line.pulses);
  }

  function applyPalette() {
    palette = readPalette();
    brain.materials.body.color.copy(palette.brain);
    brain.materials.ring.color.copy(palette.ink);
    card.materials.card.color.copy(palette.card);
    card.materials.edge.color.copy(palette.cardEdge);
    card.materials.ink.color.copy(palette.ink);
    card.materials.faint.color.copy(palette.faint);
    card.materials.track.color.copy(palette.track);
    lineMaterial.color.copy(palette.ink);
    pulseMaterial.color.copy(palette.ink);
    const colors = brain.scanPoints.geometry.getAttribute("color") as BufferAttribute;
    for (let i = 0; i < colors.count; i++) colors.setXYZ(i, palette.ink.r, palette.ink.g, palette.ink.b);
    colors.needsUpdate = true;
  }

  // --- Estado de la animación ---
  const rowTarget = [0, 0, 0];
  const rowFill = [0, 0, 0];
  let completedAt: number | null = null;
  let previousElapsed = 0;

  function update(elapsed: number) {
    const delta = Math.min(0.1, Math.max(0, elapsed - previousElapsed));
    previousElapsed = elapsed;

    // 1. Aparece el cerebro y empieza a girar.
    const appear = MathUtils.clamp(elapsed / BRAIN_APPEARS_IN, 0, 1);
    brain.group.scale.setScalar(Math.max(0.0001, easeOutBack(appear)));
    brain.group.rotation.set(0.14 + 0.05 * Math.sin(elapsed * 0.7), -0.9 + elapsed * 0.45, 0);
    brain.group.position.y = brainCenter.y + 0.05 * Math.sin(elapsed * 1.1);

    // 2. Franja de escaneo que sube y baja.
    const scanY = 0.08 + 0.72 * Math.sin(elapsed * 1.25);
    const showScan = MathUtils.clamp((elapsed - BRAIN_APPEARS_IN * 0.7) / 0.6, 0, 1);
    for (let i = 0; i < brain.scanHeights.length; i++) {
      brain.scanAlpha[i * 4 + 3] = showScan * Math.exp(-(((brain.scanHeights[i] - scanY) / 0.07) ** 2));
    }
    (brain.scanPoints.geometry.getAttribute("color") as BufferAttribute).needsUpdate = true;
    const ringRadius = 1.28 * Math.sqrt(Math.max(0.05, 1 - (scanY / 0.95) ** 2)) + 0.1;
    brain.ring.position.set(brainCenter.x, brain.group.position.y + scanY, brainCenter.z);
    brain.ring.scale.set(ringRadius, ringRadius * 1.22, 1);
    brain.materials.ring.opacity = 0.45 * showScan * easeOutCubic(appear);

    // 3. Aparece la hoja de test.
    const cardAppear = easeOutCubic(MathUtils.clamp((elapsed - CARD_APPEARS_AT) / 0.8, 0, 1));
    card.group.visible = cardAppear > 0.001;
    const baseScale = layout === "horizontal" ? 1 : 0.88;
    card.group.scale.setScalar(baseScale * (0.85 + 0.15 * cardAppear));

    // 4. Se dibujan las líneas, una tras otra, y empieza a viajar la información.
    for (const line of lines) {
      const draw = MathUtils.clamp((elapsed - LINES_START_AT - line.delay) / LINE_DRAW_SECONDS, 0, 1);
      line.tube.geometry.setDrawRange(0, Math.floor(easeOutCubic(draw) * TUBE_SEGMENTS) * TUBE_SIDES * 6);

      const flowingFor = elapsed - LINES_START_AT - line.delay - LINE_DRAW_SECONDS;
      line.pulses.forEach((pulse, index) => {
        // Cada pulso de la misma línea sale un poco después que el anterior.
        const travelled = flowingFor * PULSE_SPEED - index / PULSES_PER_LINE;
        if (travelled <= 0) {
          pulse.visible = false;
          return;
        }
        const phase = travelled % 1;
        // Si la fase "dio la vuelta", el pulso llegó a la hoja: suma a su fila.
        if (phase < line.previousPhase[index] && completedAt === null) {
          rowTarget[line.row] = Math.min(1, rowTarget[line.row] + ROW_FILL_PER_ARRIVAL / SIGNALS_PER_ROW[line.row]);
        }
        line.previousPhase[index] = phase;
        pulse.visible = true;
        pulse.position.copy(line.curve.getPointAt(phase));
        pulse.scale.setScalar(Math.sin(Math.PI * phase) ** 0.5);
      });
    }

    // 5. Se llenan las filas; con las 3 completas aparecen las marcas y se vuelve a empezar.
    rowFill.forEach((value, row) => {
      rowFill[row] = value + (rowTarget[row] - value) * Math.min(1, delta * 4);
      card.rows[row].fill.scale.x = Math.max(0.0001, rowFill[row]);
    });
    if (completedAt === null && rowFill.every((value) => value > 0.985)) completedAt = elapsed;
    const checkProgress = completedAt === null ? 0 : MathUtils.clamp((elapsed - completedAt) / 0.35, 0, 1);
    card.rows.forEach((row, index) => {
      const local = MathUtils.clamp(checkProgress * 1.6 - index * 0.3, 0, 1);
      row.check.scale.setScalar(Math.max(0.0001, easeOutBack(local)));
    });
    if (completedAt !== null && elapsed - completedAt > HOLD_WHEN_COMPLETE_SECONDS) {
      completedAt = null;
      rowTarget.fill(0);
    }
  }

  /** Con "reducir movimiento": una sola imagen quieta, con todo a la vista. */
  function renderStill() {
    update(0);
    brain.group.scale.setScalar(1);
    brain.group.rotation.set(0.14, -0.55, 0);
    brain.materials.ring.opacity = 0;
    for (let i = 3; i < brain.scanAlpha.length; i += 4) brain.scanAlpha[i] = 0; // solo la transparencia
    (brain.scanPoints.geometry.getAttribute("color") as BufferAttribute).needsUpdate = true;
    card.group.visible = true;
    card.group.scale.setScalar(layout === "horizontal" ? 1 : 0.88);
    for (const line of lines) {
      line.tube.geometry.setDrawRange(0, Infinity);
      line.pulses.forEach((pulse) => (pulse.visible = false));
    }
    [0.9, 0.65, 0.4].forEach((value, row) => (card.rows[row].fill.scale.x = value));
    renderer.render(scene, camera);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    applyLayout(width, height);
    if (reducedMotion.matches) renderStill();
  }

  applyPalette();
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  // Si cambia el tema (botón de la web o el del sistema), la escena cambia de colores.
  const onThemeChange = () => {
    applyPalette();
    if (reducedMotion.matches) renderStill();
  };
  const themeObserver = new MutationObserver(onThemeChange);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  darkScheme.addEventListener("change", onThemeChange);

  const timer = new Timer();
  timer.connect(document); // se pausa sola si la pestaña queda en segundo plano

  function startOrStop() {
    if (reducedMotion.matches) {
      renderer.setAnimationLoop(null);
      renderStill();
      return;
    }
    renderer.setAnimationLoop((timestamp: number) => {
      timer.update(timestamp);
      update(timer.getElapsed());
      renderer.render(scene, camera);
    });
  }
  startOrStop();
  reducedMotion.addEventListener("change", startOrStop);

  return {
    dispose() {
      renderer.setAnimationLoop(null);
      reducedMotion.removeEventListener("change", startOrStop);
      darkScheme.removeEventListener("change", onThemeChange);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      timer.dispose();

      const materials = new Set<Material>();
      scene.traverse((object) => {
        if (object instanceof Mesh || object instanceof Points) {
          object.geometry.dispose();
          const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
          objectMaterials.forEach((material: Material) => materials.add(material));
        }
      });
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
