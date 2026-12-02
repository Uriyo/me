/**
 * A small gridworld with a population of agents sharing one value function,
 * learned Dyna-style.
 *
 * Acting: each agent walks one tile at a time. Mostly it moves to the
 * neighbouring tile it currently believes is most valuable; occasionally it
 * explores at random.
 *
 * Learning from experience: after every move the agent backs up the tile it
 * just left: V(s) <- V(s) + alpha * (gamma * max V(neighbour) - V(s)). The
 * reward tile is pinned at 1.
 *
 * The environment can be edited while it runs: the reward can be moved and
 * walls added or removed. The agents are never told; they find out by walking.
 *
 * Planning: between moves, the same backup is replayed on random tiles that
 * some agent has already stood on or next to. This is what lets news of a moved reward
 * spread across the grid in seconds instead of minutes.
 *
 * No rendering here, so the same code runs in the browser and in a Node test.
 */

export const GRID_W = 44;
export const GRID_H = 28;
export const CELL_COUNT = GRID_W * GRID_H;
export const AGENT_COUNT = 140;
export const MAX_EPISODE_STEPS = 140;

const GAMMA = 0.94;
const ALPHA = 0.5;
const EPSILON = 0.08;
// Relative noise on value comparisons. Real gradients are ~6% per tile, so this
// rarely changes a good decision, but on flat or stale ground it turns the
// agents into random walkers, which is what finds a moved reward.
const JITTER = 0.035;
const STEPS_PER_SECOND = 11;
/** Planning backups per second, in units of "every visited tile once". */
const PLANNING_SWEEPS_PER_SECOND = 16;
const RECENT_EPISODES = 200;
const HISTORY_LENGTH = 96;
const HISTORY_INTERVAL = 0.35; // seconds of simulated time between samples

const DX = [1, -1, 0, 0];
const DY = [0, 0, 1, -1];

export interface SimStats {
  episodes: number;
  /** Mean steps taken to reach the reward over recent episodes. */
  meanSteps: number;
  /** Samples of meanSteps over time, oldest first. */
  history: number[];
}

function buildWalls(): Uint8Array {
  const wall = new Uint8Array(CELL_COUNT);
  const put = (x: number, y: number) => {
    if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H) wall[y * GRID_W + x] = 1;
  };
  const vertical = (x: number, y0: number, y1: number, gaps: number[]) => {
    for (let y = y0; y <= y1; y++) if (!gaps.includes(y)) put(x, y);
  };
  const horizontal = (y: number, x0: number, x1: number, gaps: number[]) => {
    for (let x = x0; x <= x1; x++) if (!gaps.includes(x)) put(x, y);
  };

  vertical(10, 3, 19, [11, 12]);
  horizontal(8, 17, 33, [25, 26]);
  vertical(31, 13, 27, [20, 21]);
  horizontal(19, 14, 24, []);
  vertical(21, 0, 4, []);
  horizontal(22, 2, 6, []);
  vertical(38, 4, 10, []);
  return wall;
}

export class GridSim {
  readonly wall = buildWalls();
  readonly value = new Float32Array(CELL_COUNT);

  /** Tile each agent is moving to. */
  readonly cell = new Int32Array(AGENT_COUNT);
  /** Tile each agent is moving from. Equal to `cell` right after a respawn. */
  readonly prev = new Int32Array(AGENT_COUNT);
  /** Progress of the current move, 0..1. */
  readonly progress = new Float32Array(AGENT_COUNT);

  goal = 0;
  episodes = 0;
  /** Bumped whenever the reward or a wall changes, so views can react. */
  version = 0;

  private readonly pace = new Float32Array(AGENT_COUNT);
  private readonly steps = new Int32Array(AGENT_COUNT);
  /** Tiles some agent has stood on or next to; planning only replays these. */
  private readonly visited = new Uint8Array(CELL_COUNT);
  private readonly visitedList: number[] = [];
  private planningDebt = 0;
  private freeCells: number[] = [];
  private readonly recent = new Float32Array(RECENT_EPISODES);
  private recentCount = 0;
  private recentHead = 0;
  private recentSum = 0;
  private readonly history: number[] = [];
  private sinceSample = 0;

  constructor() {
    for (let c = 0; c < CELL_COUNT; c++) if (!this.wall[c]) this.freeCells.push(c);
    this.goal = 6 * GRID_W + 35;
    this.value[this.goal] = 1;
    for (let i = 0; i < AGENT_COUNT; i++) {
      this.pace[i] = 0.8 + Math.random() * 0.4;
      this.progress[i] = Math.random();
      this.respawn(i);
    }
  }

  isWall(c: number): boolean {
    return this.wall[c] === 1;
  }

  /** Move the reward. Returns false if the tile is a wall or already the goal. */
  setGoal(c: number): boolean {
    if (c < 0 || c >= CELL_COUNT || this.wall[c] || c === this.goal) return false;
    this.goal = c;
    this.value[c] = 1;
    this.version++;
    return true;
  }

  /**
   * Add or remove a wall. Refuses the reward tile, and refuses to wall in so
   * much of the grid that the agents have nowhere left to start.
   */
  setWall(c: number, on: boolean): boolean {
    if (c < 0 || c >= CELL_COUNT || c === this.goal) return false;
    if ((this.wall[c] === 1) === on) return false;
    if (on && this.freeCells.length <= CELL_COUNT / 3) return false;
    this.wall[c] = on ? 1 : 0;
    this.value[c] = 0;
    this.freeCells = this.freeCells.filter((f) => f !== c);
    if (!on) this.freeCells.push(c);
    if (on) {
      // Anyone standing where the wall landed starts a new episode elsewhere.
      for (let i = 0; i < AGENT_COUNT; i++) {
        if (this.cell[i] === c || this.prev[i] === c) this.respawn(i);
      }
    }
    this.version++;
    return true;
  }

  /** Move the reward to a random tile a fair distance from the current one. */
  moveGoalSomewhereElse(): void {
    const gx = this.goal % GRID_W;
    const gy = Math.floor(this.goal / GRID_W);
    for (let tries = 0; tries < 200; tries++) {
      const c = this.freeCells[Math.floor(Math.random() * this.freeCells.length)];
      const far = Math.abs((c % GRID_W) - gx) + Math.abs(Math.floor(c / GRID_W) - gy);
      if (far >= 16 && this.setGoal(c)) return;
    }
  }

  /** Advance by `dt` seconds of simulated time. */
  update(dt: number): void {
    for (let i = 0; i < AGENT_COUNT; i++) {
      let p = this.progress[i] + dt * STEPS_PER_SECOND * this.pace[i];
      while (p >= 1) {
        p -= 1;
        this.stepAgent(i);
      }
      this.progress[i] = p;
    }

    this.planningDebt += dt * PLANNING_SWEEPS_PER_SECOND * this.visitedList.length;
    const known = this.visitedList.length;
    while (this.planningDebt >= 1) {
      this.planningDebt -= 1;
      this.backup(this.visitedList[Math.floor(Math.random() * known)]);
    }

    this.sinceSample += dt;
    while (this.sinceSample >= HISTORY_INTERVAL) {
      this.sinceSample -= HISTORY_INTERVAL;
      this.sample();
    }
  }

  /** Run `seconds` of simulated time at once, without rendering in between. */
  fastForward(seconds: number): void {
    const dt = 1 / STEPS_PER_SECOND;
    for (let t = 0; t < seconds; t += dt) this.update(dt);
  }

  stats(): SimStats {
    return {
      episodes: this.episodes,
      meanSteps: this.meanSteps(),
      history: this.history.slice(),
    };
  }

  private meanSteps(): number {
    return this.recentCount ? this.recentSum / this.recentCount : MAX_EPISODE_STEPS;
  }

  private sample(): void {
    this.history.push(this.meanSteps());
    if (this.history.length > HISTORY_LENGTH) this.history.shift();
  }

  private record(steps: number): void {
    if (this.recentCount === RECENT_EPISODES) {
      this.recentSum -= this.recent[this.recentHead];
    } else {
      this.recentCount++;
    }
    this.recent[this.recentHead] = steps;
    this.recentSum += steps;
    this.recentHead = (this.recentHead + 1) % RECENT_EPISODES;
    this.episodes++;
  }

  private respawn(i: number): void {
    let c = this.goal;
    while (c === this.goal) {
      c = this.freeCells[Math.floor(Math.random() * this.freeCells.length)];
    }
    this.cell[i] = c;
    this.prev[i] = c;
    this.steps[i] = 0;
    this.visit(c);
  }

  /** An agent standing on a tile can see the four tiles around it. */
  private visit(c: number): void {
    this.markKnown(c);
    const x = c % GRID_W;
    const y = (c - x) / GRID_W;
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (nx >= 0 && nx < GRID_W && ny >= 0 && ny < GRID_H) this.markKnown(ny * GRID_W + nx);
    }
  }

  private markKnown(c: number): void {
    if (this.visited[c]) return;
    this.visited[c] = 1;
    this.visitedList.push(c);
  }

  private bestNeighbourValue(c: number): number {
    const x = c % GRID_W;
    const y = (c - x) / GRID_W;
    let best = 0;
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (nx < 0 || nx >= GRID_W || ny < 0 || ny >= GRID_H) continue;
      const n = ny * GRID_W + nx;
      if (this.wall[n]) continue;
      if (this.value[n] > best) best = this.value[n];
    }
    return best;
  }

  private backup(c: number): void {
    if (c === this.goal || this.wall[c]) return;
    const target = GAMMA * this.bestNeighbourValue(c);
    this.value[c] += ALPHA * (target - this.value[c]);
  }

  private chooseNext(c: number): number {
    const x = c % GRID_W;
    const y = (c - x) / GRID_W;
    const explore = Math.random() < EPSILON;
    let chosen = c;
    let best = -1;
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (nx < 0 || nx >= GRID_W || ny < 0 || ny >= GRID_H) continue;
      const n = ny * GRID_W + nx;
      if (this.wall[n]) continue;
      const v = explore ? Math.random() : this.value[n] * (1 + JITTER * Math.random()) + 1e-4 * Math.random();
      if (v > best) {
        best = v;
        chosen = n;
      }
    }
    return chosen;
  }

  private stepAgent(i: number): void {
    const from = this.cell[i];

    // The previous move has just finished, so `from` is where the agent stands.
    if (from === this.goal) {
      this.record(this.steps[i]);
      this.respawn(i);
      return;
    }
    if (this.steps[i] >= MAX_EPISODE_STEPS) {
      this.record(MAX_EPISODE_STEPS);
      this.respawn(i);
      return;
    }

    const to = this.chooseNext(from);
    this.prev[i] = from;
    this.cell[i] = to;
    this.steps[i]++;

    this.visit(to);
    this.backup(from);
  }
}
