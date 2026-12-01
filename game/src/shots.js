// The screenshot scenes behind ?shot=start|play|risk|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by
// a simple autopilot (chase the nearest ember; shy away from a wisp that gets
// too close), so the frame is what a short game really looks like and the same
// seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const RISK_LEAD_SECONDS = 18;
const RISK_TAIL_SECONDS = 0.8;
const RISK_FUEL = 14;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Steer toward the nearest ember, and away from any wisp closer than 170 px. */
function autopilot(state, careless) {
  const keeper = state.keeper;
  let target = null;
  let targetDist = Infinity;
  for (const ember of state.embers) {
    const d = Math.hypot(ember.x - keeper.x, ember.y - keeper.y);
    if (d < targetDist) { targetDist = d; target = ember; }
  }
  let x = 0;
  let y = 0;
  if (target) {
    const d = Math.hypot(target.x - keeper.x, target.y - keeper.y) || 1;
    x = (target.x - keeper.x) / d;
    y = (target.y - keeper.y) / d;
  }
  if (!careless) {
    for (const wisp of state.wisps) {
      const dx = keeper.x - wisp.x;
      const dy = keeper.y - wisp.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 170) {
        const push = (170 - d) / 170;
        x += (dx / d) * push * 1.6;
        y += (dy / d) * push * 1.6;
      }
    }
  }
  const length = Math.hypot(x, y);
  if (length > 1) { x /= length; y /= length; }
  return { x, y };
}

function playFor(world, seconds, careless) {
  for (let index = 0; index < seconds / STEP; index += 1) {
    if (world.step(STEP, autopilot(world.state, careless), false) & EVENT_OVER) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. start: the title after 5 s idle. play: ~26 s of careful
 * play. risk: careful play, then the flame pinned low with a wisp closing in
 * and an ember across the dark — the risk-bonus gamble, mid-frame. end: a
 * careless pilot that only chases embers until the dark takes it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    playFor(world, PLAY_SECONDS, false);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'risk') {
    playFor(world, RISK_LEAD_SECONDS, false);
    world.state.fuel = RISK_FUEL;
    world.spawnWisp(world.state.keeper.x, world.state.keeper.y);
    const keeper = world.state.keeper;
    const farX = keeper.x < 640 ? 1080 : 200;
    const farY = keeper.y < 360 ? 600 : 160;
    world.state.embers.push({ x: farX, y: farY, phase: 0, drift: 10, driftAngle: 0 });
    playFor(world, RISK_TAIL_SECONDS, false);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    playFor(world, END_LIMIT_SECONDS, true);
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  for (let index = 0; index < START_SECONDS / STEP; index += 1) {
    world.step(STEP, { x: 0, y: 0 }, true);
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
