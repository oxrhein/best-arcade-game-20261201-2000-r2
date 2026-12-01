// WICKKEEPER tuning: every number the world, the renderer and the shots agree on.
// One rule learned in ten seconds: keep the flame fed, burn the wisps in your light.
export const ARENA = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const KEEPER_SPEED = 340;
export const KEEPER_RADIUS = 16;

export const FUEL_START = 70;
export const FUEL_MAX = 100;
export const FUEL_DRAIN_BASE = 2;
export const FUEL_DRAIN_PER_WAVE = 0.35;
export const FUEL_PER_EMBER = 16;

export const LIGHT_MIN = 84;
export const LIGHT_MAX = 250;

export const LIVES_START = 3;
export const INVULN_SECONDS = 1.6;

export const COMBO_WINDOW = 4;
export const COMBO_BONUS_CAP = 8; // Combo bonus stops growing past x9, so scores stay sane late-game.
export const RISK_RADIUS = 150;
export const EMBER_SCORE = 10;
export const COMBO_STEP_SCORE = 5;
export const RISK_BONUS = 25;
export const BURN_SCORE = 15;

export const EMBER_SPAWN_SECONDS = 1.6;
export const EMBER_MAX = 7;
export const EMBER_RADIUS = 11;

export const WISP_RADIUS = 15;
export const WISP_BASE_SPEED = 72;
export const WISP_SPEED_PER_WAVE = 12;
export const WISP_SPAWN_BASE = 2.6;
export const WISP_SPAWN_MIN = 0.9;
export const WISP_SPAWN_PER_WAVE = 0.25;
export const WISP_BURN_PER_WAVE = 5;

export const BEST_KEY = 'wickkeeper-best';
