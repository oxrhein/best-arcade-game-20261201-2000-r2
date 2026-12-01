// The quay itself: keeper, flame, embers, wisps and waves, stepped in fixed 1/60 s
// ticks so the game, the autopilot and the screenshots all play the same rules.
import {
  ARENA, BURN_SCORE, COMBO_BONUS_CAP, COMBO_STEP_SCORE, COMBO_WINDOW, EMBER_MAX, EMBER_RADIUS,
  EMBER_SCORE, EMBER_SPAWN_SECONDS, FUEL_DRAIN_BASE, FUEL_DRAIN_PER_WAVE,
  FUEL_MAX, FUEL_PER_EMBER, FUEL_START, INVULN_SECONDS, KEEPER_RADIUS,
  KEEPER_SPEED, LIGHT_MAX, LIGHT_MIN, LIVES_START, RISK_BONUS, RISK_RADIUS,
  STEP, WISP_BASE_SPEED, WISP_BURN_PER_WAVE, WISP_RADIUS, WISP_SPAWN_BASE,
  WISP_SPAWN_MIN, WISP_SPAWN_PER_WAVE, WISP_SPEED_PER_WAVE,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_BURN = 2;
export const EVENT_HIT = 4;
export const EVENT_WAVE = 8;
export const EVENT_OVER = 16;

const MARGIN = 48;

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

/** The radius of the keeper's light at a fuel level: 84 px on empty, 250 px full. */
export function lightRadius(fuel) {
  const clamped = Math.max(0, Math.min(FUEL_MAX, fuel));
  return LIGHT_MIN + (clamped / FUEL_MAX) * (LIGHT_MAX - LIGHT_MIN);
}

export function createWorld(random) {
  const state = {
    time: 0,
    keeper: { x: ARENA.width / 2, y: ARENA.height / 2, facing: 1 },
    fuel: FUEL_START,
    lives: LIVES_START,
    score: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    wave: 1,
    embers: [],
    wisps: [],
    burnedTotal: 0,
    embersTaken: 0,
    burnedThisWave: 0,
    emberTimer: 0.4,
    wispTimer: 2.2,
    invuln: 0,
    over: false,
    overReason: '',
    messages: [],
  };

  function spawnEmber(nearX, nearY) {
    let x = 0;
    let y = 0;
    for (let tries = 0; tries < 12; tries += 1) {
      x = random.range(MARGIN, ARENA.width - MARGIN);
      y = random.range(MARGIN + 60, ARENA.height - MARGIN);
      if (nearX === undefined || distance(x, y, nearX, nearY) > 130) break;
    }
    state.embers.push({
      x, y,
      phase: random.range(0, Math.PI * 2),
      drift: random.range(6, 18),
      driftAngle: random.range(0, Math.PI * 2),
    });
  }

  function spawnWisp(nearX, nearY) {
    const side = random.int(0, 3);
    let x = 0;
    let y = 0;
    if (side === 0) { x = random.range(0, ARENA.width); y = -24; }
    else if (side === 1) { x = ARENA.width + 24; y = random.range(0, ARENA.height); }
    else if (side === 2) { x = random.range(0, ARENA.width); y = ARENA.height + 24; }
    else { x = -24; y = random.range(0, ARENA.height); }
    if (nearX !== undefined) {
      // A staged wisp: put it on the keeper's side of the dark, close enough to fear.
      const angle = random.range(0, Math.PI * 2);
      x = nearX + Math.cos(angle) * 220;
      y = nearY + Math.sin(angle) * 160;
      x = Math.max(20, Math.min(ARENA.width - 20, x));
      y = Math.max(80, Math.min(ARENA.height - 20, y));
    }
    state.wisps.push({
      x, y,
      speed: WISP_BASE_SPEED + state.wave * WISP_SPEED_PER_WAVE + random.range(0, 22),
      wobble: random.range(0, Math.PI * 2),
      wobbleSpeed: random.range(1.4, 2.6),
    });
  }

  function pushMessage(text, x, y, colour) {
    state.messages.push({ text, x, y, colour, ttl: 1.4 });
    if (state.messages.length > 6) state.messages.shift();
  }

  function reset() {
    state.time = 0;
    state.keeper.x = ARENA.width / 2;
    state.keeper.y = ARENA.height / 2;
    state.keeper.facing = 1;
    state.fuel = FUEL_START;
    state.lives = LIVES_START;
    state.score = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.bestCombo = 0;
    state.wave = 1;
    state.embers = [];
    state.wisps = [];
    state.burnedTotal = 0;
    state.embersTaken = 0;
    state.burnedThisWave = 0;
    state.emberTimer = 0.4;
    state.wispTimer = 2.2;
    state.invuln = 0;
    state.over = false;
    state.overReason = '';
    state.messages = [];
    spawnEmber();
    spawnEmber();
    spawnEmber();
  }

  /**
   * One fixed tick. `move` is a normalised {x, y} wish (or {x:0,y:0}); `idle`
   * steps the title-screen backdrop: embers drift, wisps wander, nothing dies.
   */
  function step(dt, move, idle) {
    let events = EVENT_NONE;
    state.time += dt;
    const keeper = state.keeper;

    if (!idle && !state.over) {
      keeper.x += move.x * KEEPER_SPEED * dt;
      keeper.y += move.y * KEEPER_SPEED * dt;
      keeper.x = Math.max(KEEPER_RADIUS + 8, Math.min(ARENA.width - KEEPER_RADIUS - 8, keeper.x));
      keeper.y = Math.max(KEEPER_RADIUS + 56, Math.min(ARENA.height - KEEPER_RADIUS - 8, keeper.y));
      if (move.x !== 0) keeper.facing = move.x > 0 ? 1 : -1;

      state.fuel -= (FUEL_DRAIN_BASE + (state.wave - 1) * FUEL_DRAIN_PER_WAVE) * dt;
      if (state.fuel <= 0) {
        state.fuel = 0;
        state.over = true;
        state.overReason = 'flame';
        return events | EVENT_OVER;
      }
      if (state.comboTimer > 0) {
        state.comboTimer -= dt;
        if (state.comboTimer <= 0) state.combo = 0;
      }
      if (state.invuln > 0) state.invuln -= dt;
    }

    for (const message of state.messages) message.ttl -= dt;
    state.messages = state.messages.filter((m) => m.ttl > 0);

    // Embers drift on the tide and blink; a fresh one washes in every so often.
    state.emberTimer -= dt;
    if (state.emberTimer <= 0 && state.embers.length < EMBER_MAX) {
      spawnEmber(keeper.x, keeper.y);
      state.emberTimer = EMBER_SPAWN_SECONDS * random.range(0.85, 1.2);
    }
    for (const ember of state.embers) {
      ember.phase += dt * 2.2;
      ember.x += Math.cos(ember.driftAngle) * ember.drift * dt * 0.25;
      ember.y += Math.sin(ember.driftAngle) * ember.drift * dt * 0.25;
    }

    // Wisps hunt. In the light they burn; in the dark they bite.
    const light = lightRadius(state.fuel);
    state.wispTimer -= dt;
    const wispCap = 3 + state.wave;
    if (state.wispTimer <= 0 && state.wisps.length < wispCap) {
      spawnWisp();
      const interval = Math.max(WISP_SPAWN_MIN, WISP_SPAWN_BASE - state.wave * WISP_SPAWN_PER_WAVE);
      state.wispTimer = interval * random.range(0.8, 1.25);
    }
    const survivors = [];
    for (const wisp of state.wisps) {
      wisp.wobble += wisp.wobbleSpeed * dt;
      const dx = keeper.x - wisp.x;
      const dy = keeper.y - wisp.y;
      const dist = Math.hypot(dx, dy) || 1;
      const wob = Math.sin(wisp.wobble) * 0.45;
      const nx = dx / dist;
      const ny = dy / dist;
      const speed = idle ? wisp.speed * 0.35 : wisp.speed;
      wisp.x += (nx - ny * wob) * speed * dt;
      wisp.y += (ny + nx * wob) * speed * dt;

      const d = distance(wisp.x, wisp.y, keeper.x, keeper.y);
      if (!idle && !state.over && d < light) {
        // Burned in the lantern's light.
        state.score += BURN_SCORE;
        state.burnedTotal += 1;
        state.burnedThisWave += 1;
        pushMessage(`+${BURN_SCORE} BURNED`, wisp.x, wisp.y - 18, '#c9a7ff');
        events |= EVENT_BURN;
        if (state.burnedThisWave >= WISP_BURN_PER_WAVE + state.wave) {
          state.burnedThisWave = 0;
          state.wave += 1;
          pushMessage(`WAVE ${state.wave}`, keeper.x, keeper.y - 60, '#ffd166');
          events |= EVENT_WAVE;
        }
        continue;
      }
      if (!idle && !state.over && d < KEEPER_RADIUS + WISP_RADIUS - 2 && state.invuln <= 0) {
        state.lives -= 1;
        state.invuln = INVULN_SECONDS;
        state.combo = 0;
        state.comboTimer = 0;
        pushMessage('THE DARK BITES!', keeper.x, keeper.y - 52, '#ff5d5d');
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = true;
          state.overReason = 'taken';
          return events | EVENT_OVER;
        }
        continue;
      }
      survivors.push(wisp);
    }
    state.wisps = survivors;

    // Embers: taken by the keeper, feeding flame and score, with a risk bonus
    // for grabbing one while a wisp lurks within reach of the light's edge.
    if (!idle && !state.over) {
      const kept = [];
      for (const ember of state.embers) {
        if (distance(ember.x, ember.y, keeper.x, keeper.y) < KEEPER_RADIUS + EMBER_RADIUS + 4) {
          const risk = state.wisps.some((w) => distance(w.x, w.y, keeper.x, keeper.y) < RISK_RADIUS);
          // The combo counts pickups, but stops at x9: beyond that the bonus
          // is capped anyway, and a three-digit combo reads like a bug.
          state.combo = state.comboTimer > 0 ? Math.min(9, state.combo + 1) : 1;
          state.comboTimer = COMBO_WINDOW;
          if (state.combo > state.bestCombo) state.bestCombo = state.combo;
          const gained = EMBER_SCORE + Math.min(state.combo - 1, COMBO_BONUS_CAP) * COMBO_STEP_SCORE + (risk ? RISK_BONUS : 0);
          state.score += gained;
          state.fuel = Math.min(FUEL_MAX, state.fuel + FUEL_PER_EMBER);
          state.embersTaken += 1;
          pushMessage(
            risk ? `+${gained} RISK!` : `+${gained}`,
            ember.x, ember.y - 18,
            risk ? '#ffd166' : '#ffb347',
          );
          events |= EVENT_PICKUP;
          continue;
        }
        kept.push(ember);
      }
      state.embers = kept;
    }
    return events;
  }

  reset();
  return { state, reset, step, spawnEmber, spawnWisp };
}
