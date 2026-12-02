'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useTransform } from 'framer-motion';
import { useIsClient } from '@/hooks/use-is-client';
import { useMediaQuery } from '@/hooks/use-media-query';
import { profile } from '@/lib/site';
import { AGENT_COUNT, GridSim, MAX_EPISODE_STEPS, SimStats } from '@/components/gridworld/sim';
import type { Tool } from '@/components/gridworld/Gridworld';

const Gridworld = dynamic(() => import('@/components/gridworld/Gridworld'), { ssr: false });

/** Simulated seconds of learning before the first frame, so the page opens mid-run. */
const HEAD_START = 14;
const HEAD_START_STILL = 60;

function LearningCurve({ history }: { history: number[] }) {
  const w = 120;
  const h = 34;
  if (history.length < 2) return <svg width={w} height={h} aria-hidden="true" />;
  const step = w / (history.length - 1);
  const points = history
    .map((v, i) => `${(i * step).toFixed(1)},${(h - 2 - (Math.min(v, MAX_EPISODE_STEPS) / MAX_EPISODE_STEPS) * (h - 4)).toFixed(1)}`)
    .join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="overflow-visible">
      <line x1="0" y1={h - 1} x2={w} y2={h - 1} className="stroke-rule" strokeWidth="1" />
      <polyline points={points} fill="none" className="stroke-reward" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function Hero() {
  const isClient = useIsClient();
  const still = useMediaQuery('(prefers-reduced-motion: reduce)', false);
  // Matches the `lg` breakpoint, where the headline moves beside the grid.
  const beside = useMediaQuery('(min-width: 1024px)', true);
  const touch = useMediaQuery('(pointer: coarse)', false);
  const [active, setActive] = useState(true);
  const [tool, setTool] = useState<Tool>('reward');
  const [stats, setStats] = useState<SimStats | null>(null);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // The simulation is random, so it only exists in the browser. It opens
  // already partly trained; with reduced motion it opens fully trained.
  const sim = useMemo(() => {
    if (!isClient) return null;
    const s = new GridSim();
    s.fastForward(still ? HEAD_START_STILL : HEAD_START);
    return s;
  }, [isClient, still]);

  // On wide screens the hero pins for most of a screen of scrolling. That
  // scroll swings the camera overhead, trades the headline for the grid, and
  // brings in the stats and tools. `progress` stays at 0 whenever the hero is
  // not pinned (small screens, reduced motion); `labReveal` goes to 1 there,
  // so the tools are simply shown.
  const pinned = beside && !still;
  const scroll = useRef(0);
  const progress = useMotionValue(0);
  const labReveal = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  useEffect(() => {
    const follow = (v: number) => {
      const p = pinned && Number.isFinite(v) ? v : 0;
      scroll.current = p;
      progress.set(p);
      labReveal.set(pinned ? p : 1);
    };
    follow(scrollYProgress.get());
    return scrollYProgress.on('change', follow);
  }, [pinned, progress, labReveal, scrollYProgress]);

  const copyOpacity = useTransform(progress, [0, 0.32], [1, 0]);
  const copyY = useTransform(progress, [0, 0.32], [0, -56]);
  const copyVisibility = useTransform(copyOpacity, (v) => (v < 0.02 ? 'hidden' : 'visible'));
  const scrimOpacity = useTransform(progress, [0, 0.4], [1, 0]);
  const hintOpacity = useTransform(progress, [0.3, 0.46], [1, 0]);
  const labOpacity = useTransform(labReveal, [0.5, 0.68], [0, 1]);
  const labVisibility = useTransform(labOpacity, (v) => (v < 0.02 ? 'hidden' : 'visible'));

  useEffect(() => {
    if (!sim) return;
    const read = () => setStats(sim.stats());
    const first = window.requestAnimationFrame(read);
    const id = window.setInterval(read, 400);
    return () => {
      window.cancelAnimationFrame(first);
      window.clearInterval(id);
    };
  }, [sim]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className="relative motion-safe:lg:h-[190svh]">
      <div className="relative isolate flex min-h-[100svh] flex-col lg:sticky lg:top-0 lg:block lg:h-[100svh] lg:min-h-[620px] lg:overflow-hidden">
        <div ref={stage} className="relative h-[42svh] min-h-[280px] w-full lg:absolute lg:inset-0 lg:h-auto">
          {sim && <Gridworld sim={sim} active={active} still={still} beside={beside} tool={tool} scroll={scroll} />}
        </div>

        {/* Keeps the headline readable where the grid runs underneath it. */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: scrimOpacity }}
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[52%] bg-gradient-to-r from-ink via-ink/75 to-transparent lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-64 bg-gradient-to-t from-ink via-ink/85 to-transparent lg:block"
        />

        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-shell flex-1 flex-col px-5 pb-10 pt-4 sm:px-8 lg:h-full lg:pb-8 lg:pt-[clamp(7rem,22vh,13rem)]">
          <motion.div
            style={{ opacity: copyOpacity, y: copyY, visibility: copyVisibility }}
            className="max-w-[36rem]"
          >
            <h1 className="font-serif text-[2.6rem] leading-[1.04] tracking-[-0.018em] text-paper sm:text-6xl lg:text-[clamp(2.75rem,min(4.6vw,8vh),4.25rem)] lg:leading-[1.02]">
              {profile.headline}
            </h1>
            <p className="mt-6 max-w-[29rem] text-lg leading-relaxed text-mist">{profile.intro}</p>
            <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
              <Link href="/projects" className="btn btn-solid">
                See projects
              </Link>
              <Link href="/contact" className="btn btn-quiet">
                Get in touch
              </Link>
            </div>
          </motion.div>

          <div className="mt-10 flex flex-col gap-7 lg:mt-auto lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <div className="grid items-end leading-relaxed">
              <motion.p style={{ opacity: hintOpacity }} className="col-start-1 row-start-1 flex max-w-[34rem] gap-3 text-paper">
                {/* Same shape as the marker that follows the pointer on the grid. */}
                <span aria-hidden="true" className="mt-[0.45em] h-2.5 w-2.5 flex-none border-2 border-reward" />
                <span>
                  {AGENT_COUNT} agents are learning where the reward is. {touch ? 'Tap' : 'Click'} any tile to
                  move it.
                </span>
              </motion.p>
              {pinned && (
                <motion.p style={{ opacity: labOpacity }} className="col-start-1 row-start-1 max-w-[26rem] text-sm text-mist">
                  From above, the value function reads as a heatmap. Draw walls and watch the agents find a way
                  around.
                </motion.p>
              )}
            </div>

            <motion.div
              style={{ opacity: labOpacity, visibility: labVisibility }}
              className="pointer-events-auto flex flex-wrap items-end gap-x-7 gap-y-5"
            >
              <dl className="text-sm">
                <dt className="text-mist">Mean steps to reward</dt>
                <dd className="mt-0.5 flex items-end gap-3 text-lg tabular-nums text-paper">
                  <span className="inline-block min-w-[3ch]">{stats ? stats.meanSteps.toFixed(0) : '0'}</span>
                  <LearningCurve history={stats?.history ?? []} />
                </dd>
              </dl>

              <div className="flex flex-wrap items-center gap-3">
                <div className="seg" role="group" aria-label="What clicking the grid does">
                  <button
                    type="button"
                    className="seg-option"
                    aria-pressed={tool === 'reward'}
                    onClick={() => setTool('reward')}
                  >
                    Move the reward
                  </button>
                  <button
                    type="button"
                    className="seg-option"
                    aria-pressed={tool === 'wall'}
                    onClick={() => setTool('wall')}
                  >
                    Draw walls
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-quiet h-9 px-3.5 text-sm"
                  disabled={!sim}
                  onClick={() => sim?.moveGoalSomewhereElse()}
                >
                  Random reward
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
