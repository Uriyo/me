'use client';

import { RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AGENT_COUNT, CELL_COUNT, GRID_H, GRID_W, GridSim } from './sim';

/** What a click on the grid does. */
export type Tool = 'reward' | 'wall';

/** Page background. The fog fades far tiles into it, so keep the two in sync. */
const INK = '#07171c';
const WALL_COLOR = '#6c898e';
const AGENT_COLOR = '#fff7d1';
const REWARD_COLOR = '#fde725';
const WALL_MARKER_COLOR = '#f1f0e4';

/** Value ramp, low to high: dark teal through green to yellow. */
const VALUE_RAMP = [
  '#0a2530', '#0f3a4a', '#185468', '#1f6f80', '#22898a',
  '#27a384', '#48bb72', '#86cf52', '#c4df33', '#fde725',
];

const TILE = 0.88;
const PEAK_HEIGHT = 7.5;
const FLOOR_HEIGHT = 0.12;
const WALL_HEIGHT = 1;
const LUT_SIZE = 256;

/** VALUE_RAMP sampled into a flat r,g,b table so tiles can be coloured without allocating. */
function buildColorLut(): Float32Array {
  const stops = VALUE_RAMP.map((hex) => new THREE.Color(hex));
  const lut = new Float32Array(LUT_SIZE * 3);
  const c = new THREE.Color();
  for (let i = 0; i < LUT_SIZE; i++) {
    const f = (i / (LUT_SIZE - 1)) * (stops.length - 1);
    const a = Math.min(stops.length - 2, Math.floor(f));
    c.copy(stops[a]).lerp(stops[a + 1], f - a);
    lut[i * 3] = c.r;
    lut[i * 3 + 1] = c.g;
    lut[i * 3 + 2] = c.b;
  }
  return lut;
}

const VALUE_LUT = buildColorLut();
const WALL_RGB = new THREE.Color(WALL_COLOR);

/**
 * Value falls off exponentially with distance from the reward. Height follows
 * it almost directly, so the reward reads as a peak; colour is compressed more,
 * so tiles far from the reward still show a gradient.
 */
const heightOf = (v: number) => Math.pow(Math.min(1, Math.max(0, v)), 0.9);
const toneOf = (v: number) => Math.pow(Math.min(1, Math.max(0, v)), 0.55);

const cellX = (c: number) => (c % GRID_W) - GRID_W / 2 + 0.5;
const cellZ = (c: number) => Math.floor(c / GRID_W) - GRID_H / 2 + 0.5;

/** Where the camera sits at the top of the page, and once scrolled overhead. */
const OBLIQUE = new THREE.Vector3(-10, 34, 40).normalize();
const OVERHEAD = new THREE.Vector3(0, 1, 0.1).normalize();
/** Scratch vector for the camera, reused every frame. */
const viewDirection = new THREE.Vector3();

/**
 * Frames the grid, and sweeps from the oblique view to straight overhead as
 * `scroll` goes 0 to 1. Overhead, height disappears and the grid reads as a
 * heatmap of the value function.
 */
function Camera({ beside, scroll }: { beside: boolean; scroll: RefObject<number> }) {
  const fog = useRef<THREE.Fog>(null!);
  const eased = useRef(0);

  useFrame((state, delta) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const { width, height } = state.size;
    const aspect = width / height;

    // The sweep only happens when the headline sits beside the grid.
    const target = beside ? scroll.current : 0;
    eased.current += (target - eased.current) * (1 - Math.exp(-Math.min(delta, 0.05) * 9));
    const t = eased.current;
    const p = t * t * (3 - 2 * t);

    // Distances that keep the whole grid in frame. Beside the headline the
    // grid only gets about 60% of the width; overhead it is centred.
    const start = beside ? Math.max(82, 168 / aspect) : Math.max(62, 96 / aspect);
    const end = Math.max(86, 112 / aspect);
    const distance = start + (end - start) * p;

    viewDirection.copy(OBLIQUE).lerp(OVERHEAD, p).normalize();
    cam.position.copy(viewDirection).multiplyScalar(distance);
    cam.lookAt(0, 0, 1 - p);

    const offsetX = beside ? -0.23 * (1 - p) : 0;
    const offsetY = beside ? 0.02 + 0.035 * p : -0.08;
    cam.setViewOffset(width, height, width * offsetX, height * offsetY, width, height);

    fog.current.near = distance * 0.98;
    fog.current.far = distance * 1.75;
  });

  return <fog ref={fog} attach="fog" args={[INK, 1, 2]} />;
}

function World({ sim, still, tool }: { sim: GridSim; still: boolean; tool: Tool }) {
  const tiles = useRef<THREE.InstancedMesh>(null!);
  const agents = useRef<THREE.InstancedMesh>(null!);
  const beacon = useRef<THREE.Mesh>(null!);
  const marker = useRef<THREE.Mesh>(null!);
  const markerMaterial = useRef<THREE.MeshBasicMaterial>(null!);
  const hovered = useRef(-1);
  /** While dragging with the wall tool: true adds walls, false removes them. */
  const painting = useRef<boolean | null>(null);
  const seenVersion = useRef(sim.version);
  const invalidate = useThree((s) => s.invalidate);

  /** Drawn height and colour position of each tile, easing toward the sim's values. */
  const drawnHeights = useRef<Float32Array | null>(null);
  const drawnTones = useRef<Float32Array | null>(null);

  useLayoutEffect(() => {
    drawnHeights.current = new Float32Array(CELL_COUNT).fill(FLOOR_HEIGHT);
    drawnTones.current = new Float32Array(CELL_COUNT);

    const mesh = tiles.current;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    for (let i = 0; i < CELL_COUNT; i++) {
      m.makeScale(TILE, FLOOR_HEIGHT, TILE).setPosition(cellX(i), FLOOR_HEIGHT / 2, cellZ(i));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    }
    // Tile heights change every frame; a fixed generous bound keeps picking cheap.
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, PEAK_HEIGHT / 2, 0), GRID_W);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    agents.current.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    agents.current.frustumCulled = false;
  }, []);

  useEffect(() => {
    const stop = () => {
      painting.current = null;
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, []);

  useEffect(() => {
    markerMaterial.current.color.set(tool === 'wall' ? WALL_MARKER_COLOR : REWARD_COLOR);
    invalidate();
  }, [tool, invalidate]);

  useFrame((_, delta) => {
    const drawn = drawnHeights.current;
    const tone = drawnTones.current;
    if (!drawn || !tone) return;

    const dt = Math.min(delta, 0.05);
    let ease = 1 - Math.exp(-dt * 5);

    if (still) {
      // Reduced motion: no animation. Solve off-screen, then draw the result.
      if (seenVersion.current !== sim.version) sim.fastForward(40);
      ease = 1;
    } else {
      sim.update(dt);
    }
    seenVersion.current = sim.version;

    const matrices = tiles.current.instanceMatrix.array as Float32Array;
    const colors = tiles.current.instanceColor!.array as Float32Array;
    for (let i = 0; i < CELL_COUNT; i++) {
      const wall = sim.wall[i] === 1;
      const target = wall ? WALL_HEIGHT : FLOOR_HEIGHT + heightOf(sim.value[i]) * PEAK_HEIGHT;
      const h = (drawn[i] += (target - drawn[i]) * ease);
      const o = i * 16;
      matrices[o + 5] = h;
      matrices[o + 13] = h / 2;
      if (wall) {
        tone[i] = 0;
        colors[i * 3] = WALL_RGB.r;
        colors[i * 3 + 1] = WALL_RGB.g;
        colors[i * 3 + 2] = WALL_RGB.b;
      } else {
        const t = (tone[i] += (toneOf(sim.value[i]) - tone[i]) * ease);
        const k = Math.round(t * (LUT_SIZE - 1)) * 3;
        colors[i * 3] = VALUE_LUT[k];
        colors[i * 3 + 1] = VALUE_LUT[k + 1];
        colors[i * 3 + 2] = VALUE_LUT[k + 2];
      }
    }
    tiles.current.instanceMatrix.needsUpdate = true;
    tiles.current.instanceColor!.needsUpdate = true;

    const a = agents.current.instanceMatrix.array as Float32Array;
    for (let i = 0; i < AGENT_COUNT; i++) {
      const from = sim.prev[i];
      const to = sim.cell[i];
      const p = sim.progress[i];
      const t = p * p * (3 - 2 * p);
      // A freshly respawned agent has from === to: grow it in instead of sliding.
      const scale = from === to ? t : 1;
      const o = i * 16;
      a[o] = scale;
      a[o + 5] = scale;
      a[o + 10] = scale;
      a[o + 15] = 1;
      a[o + 12] = cellX(from) + (cellX(to) - cellX(from)) * t;
      a[o + 13] = drawn[from] + (drawn[to] - drawn[from]) * t + 0.32;
      a[o + 14] = cellZ(from) + (cellZ(to) - cellZ(from)) * t;
    }
    agents.current.instanceMatrix.needsUpdate = true;

    const g = sim.goal;
    beacon.current.position.set(cellX(g), drawn[g] + 4.5, cellZ(g));

    const h = hovered.current;
    const show = h >= 0 && h !== g && (tool === 'wall' || !sim.isWall(h));
    marker.current.visible = show;
    if (show) marker.current.position.set(cellX(h), drawn[h] + 0.04, cellZ(h));
  });

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.instanceId === undefined) return;
    if (e.instanceId !== hovered.current) {
      hovered.current = e.instanceId;
      invalidate();
    }
    if (tool === 'wall' && painting.current !== null && e.buttons & 1) {
      if (sim.setWall(e.instanceId, painting.current)) invalidate();
    }
  };
  const onOut = () => {
    hovered.current = -1;
    invalidate();
  };
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (tool !== 'wall' || e.instanceId === undefined) return;
    e.stopPropagation();
    // The first tile decides the stroke: start on open ground to build, on a wall to erase.
    painting.current = !sim.isWall(e.instanceId);
    if (sim.setWall(e.instanceId, painting.current)) invalidate();
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (tool === 'reward' && e.instanceId !== undefined && sim.setGoal(e.instanceId)) invalidate();
  };

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[-14, 30, 12]} intensity={2.6} />

      <instancedMesh
        ref={tiles}
        args={[undefined, undefined, CELL_COUNT]}
        onPointerMove={onMove}
        onPointerOut={onOut}
        onPointerDown={onDown}
        onClick={onClick}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial />
      </instancedMesh>

      <instancedMesh ref={agents} args={[undefined, undefined, AGENT_COUNT]}>
        <sphereGeometry args={[0.2, 12, 10]} />
        <meshBasicMaterial color={AGENT_COLOR} fog={false} />
      </instancedMesh>

      <mesh ref={beacon}>
        <cylinderGeometry args={[0.07, 0.07, 9, 8]} />
        <meshBasicMaterial color={REWARD_COLOR} transparent opacity={0.85} fog={false} />
      </mesh>

      <mesh ref={marker} rotation={[-Math.PI / 2, 0, Math.PI / 4]} visible={false}>
        <ringGeometry args={[0.5, 0.66, 4]} />
        <meshBasicMaterial ref={markerMaterial} color={REWARD_COLOR} fog={false} />
      </mesh>
    </>
  );
}

/** Redraws a paused scene when something outside the canvas changes the environment. */
function RedrawOnChange({ sim }: { sim: GridSim }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let seen = sim.version;
    const id = window.setInterval(() => {
      if (sim.version !== seen) {
        seen = sim.version;
        invalidate();
      }
    }, 150);
    return () => window.clearInterval(id);
  }, [sim, invalidate]);
  return null;
}

export default function Gridworld({
  sim,
  active,
  still,
  beside,
  tool,
  scroll,
}: {
  sim: GridSim;
  /** False while the hero is scrolled out of view, so nothing runs unseen. */
  active: boolean;
  /** True when the visitor prefers reduced motion. */
  still: boolean;
  /** True when the headline is laid out beside the grid rather than below it. */
  beside: boolean;
  tool: Tool;
  /** Scroll progress through the pinned hero, 0 to 1. Drives the camera sweep. */
  scroll: RefObject<number>;
}) {
  return (
    <Canvas
      flat
      dpr={[1, 2]}
      frameloop={still ? 'demand' : active ? 'always' : 'never'}
      camera={{ fov: 30, near: 1, far: 300 }}
      gl={{ antialias: true, alpha: true }}
      style={{ cursor: tool === 'wall' ? 'cell' : 'crosshair' }}
      aria-hidden="true"
    >
      <Camera beside={beside} scroll={scroll} />
      <World sim={sim} still={still} tool={tool} />
      {still && <RedrawOnChange sim={sim} />}
    </Canvas>
  );
}
