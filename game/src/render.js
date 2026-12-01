// The painter: a night pier, a lantern's circle of light, and a HUD that is
// readable at a glance — score top centre, lantern lives top left, wave top
// right, the FLAME meter under the score. The dark is a second canvas with a
// hole cut where the keeper stands, laid over the world.
import { ARENA, FUEL_MAX } from './config.js';
import { lightRadius } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const dark = document.createElement('canvas');
  dark.width = ARENA.width;
  dark.height = ARENA.height;
  const darkCtx = dark.getContext('2d');
  const deviceScale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = ARENA.width * deviceScale;
  canvas.height = ARENA.height * deviceScale;

  function fit() {
    const scale = Math.min(
      canvas.clientWidth / ARENA.width,
      canvas.clientHeight / ARENA.height,
    );
    const offsetX = (canvas.clientWidth - ARENA.width * scale) / 2;
    const offsetY = (canvas.clientHeight - ARENA.height * scale) / 2;
    ctx.setTransform(deviceScale * scale, 0, 0, deviceScale * scale, deviceScale * offsetX, deviceScale * offsetY);
  }

  function drawPier(time) {
    // Night water at the edges, old wooden boards underfoot.
    const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
    sky.addColorStop(0, '#070b1a');
    sky.addColorStop(0.55, '#0a1024');
    sky.addColorStop(1, '#05070f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);

    ctx.strokeStyle = 'rgba(90, 140, 220, 0.10)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row += 1) {
      const y = 26 + row * 16 + Math.sin(time * 0.7 + row * 1.7) * 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(320, y + 8, 960, y - 8, ARENA.width, y);
      ctx.stroke();
    }
    for (let row = 0; row < 4; row += 1) {
      const y = ARENA.height - 22 - row * 16 + Math.sin(time * 0.6 + row * 2.1) * 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(320, y - 8, 960, y + 8, ARENA.width, y);
      ctx.stroke();
    }

    // The quay: weathered planks with gaps, posts and rope at the corners.
    const pierTop = 96;
    const pierBottom = ARENA.height - 64;
    ctx.fillStyle = '#241a12';
    ctx.fillRect(0, pierTop - 8, ARENA.width, pierBottom - pierTop + 16);
    for (let x = 0; x < ARENA.width; x += 86) {
      const shade = 26 + ((x / 86) % 3) * 7;
      ctx.fillStyle = `rgb(${shade + 14}, ${shade - 2}, ${shade - 10})`;
      ctx.fillRect(x + 2, pierTop, 82, pierBottom - pierTop);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(x + 2, pierTop, 82, 3);
    }
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 2;
    for (let y = pierTop + 46; y < pierBottom; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ARENA.width, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#2e2115';
    ctx.fillRect(0, pierTop - 8, ARENA.width, 8);
    ctx.fillRect(0, pierBottom, ARENA.width, 8);
    for (const px of [48, 320, 640, 960, 1232]) {
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(px - 9, pierTop - 26, 18, 34);
      ctx.fillStyle = '#4a3823';
      ctx.fillRect(px - 11, pierTop - 30, 22, 8);
      ctx.fillRect(px - 9, pierBottom - 8, 18, 34);
      ctx.fillStyle = '#4a3823';
      ctx.fillRect(px - 11, pierBottom + 22, 22, 8);
    }
    ctx.strokeStyle = 'rgba(190, 150, 90, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(48, pierTop - 26);
    ctx.quadraticCurveTo(184, pierTop + 6, 320, pierTop - 26);
    ctx.moveTo(320, pierTop - 26);
    ctx.quadraticCurveTo(480, pierTop + 6, 640, pierTop - 26);
    ctx.moveTo(640, pierTop - 26);
    ctx.quadraticCurveTo(800, pierTop + 6, 960, pierTop - 26);
    ctx.moveTo(960, pierTop - 26);
    ctx.quadraticCurveTo(1096, pierTop + 6, 1232, pierTop - 26);
    ctx.stroke();
  }

  function drawEmber(ember) {
    const pulse = 0.75 + Math.sin(ember.phase) * 0.25;
    const glow = ctx.createRadialGradient(ember.x, ember.y, 1, ember.x, ember.y, 30 * pulse);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.95)');
    glow.addColorStop(0.35, 'rgba(255, 120, 30, 0.55)');
    glow.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, 30 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, 6.5 * pulse + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(ember.x - 2, ember.y - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWisp(wisp, time) {
    const bob = Math.sin(time * 3 + wisp.wobble) * 4;
    const smoke = ctx.createRadialGradient(wisp.x, wisp.y + bob, 2, wisp.x, wisp.y + bob, 34);
    smoke.addColorStop(0, 'rgba(168, 120, 255, 0.85)');
    smoke.addColorStop(0.55, 'rgba(88, 40, 160, 0.55)');
    smoke.addColorStop(1, 'rgba(30, 10, 60, 0)');
    ctx.fillStyle = smoke;
    ctx.beginPath();
    ctx.arc(wisp.x, wisp.y + bob, 34, 0, Math.PI * 2);
    ctx.fill();
    // Two pale eyes in the smoke: the nearest threat, easy to spot.
    ctx.fillStyle = '#efe6ff';
    ctx.beginPath();
    ctx.arc(wisp.x - 6, wisp.y + bob - 3, 3.4, 0, Math.PI * 2);
    ctx.arc(wisp.x + 6, wisp.y + bob - 3, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a0b2e';
    ctx.beginPath();
    ctx.arc(wisp.x - 6, wisp.y + bob - 3, 1.6, 0, Math.PI * 2);
    ctx.arc(wisp.x + 6, wisp.y + bob - 3, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawKeeper(keeper, fuel, invuln, time) {
    const blink = invuln > 0 && Math.floor(time * 12) % 2 === 0;
    const light = lightRadius(fuel);
    const glow = ctx.createRadialGradient(keeper.x, keeper.y, 4, keeper.x, keeper.y, light);
    glow.addColorStop(0, 'rgba(255, 205, 110, 0.34)');
    glow.addColorStop(0.5, 'rgba(255, 170, 60, 0.12)');
    glow.addColorStop(1, 'rgba(255, 150, 40, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(keeper.x, keeper.y, light, 0, Math.PI * 2);
    ctx.fill();
    if (blink) return;
    // Hooded keeper: dark cloak, warm face, a lantern swinging at his side.
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.moveTo(keeper.x, keeper.y - 24);
    ctx.quadraticCurveTo(keeper.x + 15, keeper.y - 12, keeper.x + 13, keeper.y + 16);
    ctx.lineTo(keeper.x - 13, keeper.y + 16);
    ctx.quadraticCurveTo(keeper.x - 15, keeper.y - 12, keeper.x, keeper.y - 24);
    ctx.fill();
    ctx.fillStyle = '#f2c98a';
    ctx.beginPath();
    ctx.arc(keeper.x, keeper.y - 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.arc(keeper.x, keeper.y - 13, 8.5, Math.PI, Math.PI * 2);
    ctx.fill();
    const swing = Math.sin(time * 2.4) * 3;
    const lx = keeper.x + keeper.facing * 20;
    const ly = keeper.y + 4 + swing;
    ctx.strokeStyle = '#6b5636';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(keeper.x + keeper.facing * 10, keeper.y + 2);
    ctx.lineTo(lx, ly - 6);
    ctx.stroke();
    ctx.fillStyle = '#3a2a12';
    ctx.fillRect(lx - 5, ly - 6, 10, 13);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(lx - 3, ly - 3, 6, 8);
  }

  function drawDarkness(state) {
    darkCtx.clearRect(0, 0, ARENA.width, ARENA.height);
    darkCtx.globalCompositeOperation = 'source-over';
    darkCtx.fillStyle = 'rgba(2, 4, 14, 0.93)';
    darkCtx.fillRect(0, 0, ARENA.width, ARENA.height);
    const light = lightRadius(state.fuel);
    const hole = darkCtx.createRadialGradient(
      state.keeper.x, state.keeper.y, light * 0.12,
      state.keeper.x, state.keeper.y, light,
    );
    hole.addColorStop(0, 'rgba(255, 255, 255, 1)');
    hole.addColorStop(0.75, 'rgba(255, 255, 255, 0.9)');
    hole.addColorStop(1, 'rgba(255, 255, 255, 0)');
    darkCtx.globalCompositeOperation = 'destination-out';
    darkCtx.fillStyle = hole;
    darkCtx.beginPath();
    darkCtx.arc(state.keeper.x, state.keeper.y, light, 0, Math.PI * 2);
    darkCtx.fill();
    darkCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(dark, 0, 0);
  }

  function drawLanternIcon(x, y, lit) {
    ctx.fillStyle = lit ? '#ffd166' : 'rgba(255, 209, 102, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x + 7, y - 3);
    ctx.lineTo(x + 7, y + 8);
    ctx.lineTo(x - 7, y + 8);
    ctx.lineTo(x - 7, y - 3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = lit ? '#8a6a2a' : 'rgba(138, 106, 42, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = lit ? '#fff3cf' : 'rgba(255, 243, 207, 0.15)';
    ctx.fillRect(x - 3, y - 1, 6, 6);
  }

  function drawHud(state, screen) {
    // Score, dead centre at the top, big enough to read when shrunk.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 34px Georgia, "Times New Roman", serif';
    ctx.fillText(String(state.score).padStart(5, '0'), ARENA.width / 2, 44);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.65)';
    ctx.font = '700 12px Georgia, serif';
    ctx.fillText('S C O R E', ARENA.width / 2, 18);

    // Lantern lives, top left.
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 233, 176, 0.65)';
    ctx.font = '700 12px Georgia, serif';
    ctx.fillText('LIVES', 24, 18);
    for (let i = 0; i < 3; i += 1) drawLanternIcon(36 + i * 26, 34, i < state.lives);

    // Wave, top right.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText(`WAVE ${state.wave}`, ARENA.width - 24, 34);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.65)';
    ctx.font = '700 12px Georgia, serif';
    ctx.fillText(`${state.wisps.length} WISPS NEAR`, ARENA.width - 24, 52);

    // FLAME meter: a bar under the score, amber while fed, red when starving.
    const barWidth = 220;
    const barX = ARENA.width / 2 - barWidth / 2;
    const barY = 56;
    const fuelFrac = Math.max(0, state.fuel / FUEL_MAX);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 233, 176, 0.65)';
    ctx.font = '700 12px Georgia, serif';
    ctx.fillText('FLAME', barX, barY + 11);
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.ceil(state.fuel)}`, barX + barWidth, barY + 11);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    roundRect(ctx, barX, barY + 16, barWidth, 10, 5);
    ctx.fill();
    const flameColour = fuelFrac > 0.35 ? '#ff9a2e' : fuelFrac > 0.15 ? '#ff6a2e' : '#ff3b30';
    ctx.fillStyle = flameColour;
    if (fuelFrac > 0.02) {
      roundRect(ctx, barX, barY + 16, Math.max(10, barWidth * fuelFrac), 10, 5);
      ctx.fill();
    }
    if (state.combo >= 2 && screen === SCREEN_PLAY) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd166';
      ctx.font = '700 20px Georgia, serif';
      ctx.fillText(`COMBO x${state.combo}`, ARENA.width / 2, barY + 52);
    }
  }

  // Embers and wisps out in the dark still glimmer: a dim orange coal, two
  // pale eyes. The player can spot the next pickup and the next threat
  // without the dark giving the whole game away.
  function drawGlimmers(state, time) {
    const light = lightRadius(state.fuel);
    for (const ember of state.embers) {
      const d = Math.hypot(ember.x - state.keeper.x, ember.y - state.keeper.y);
      if (d < light) continue;
      const pulse = 0.6 + Math.sin(ember.phase) * 0.25;
      ctx.globalAlpha = 0.55 * pulse + 0.15;
      ctx.fillStyle = '#ff9a2e';
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.25 * pulse;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const wisp of state.wisps) {
      const d = Math.hypot(wisp.x - state.keeper.x, wisp.y - state.keeper.y);
      if (d < light) continue;
      const bob = Math.sin(time * 3 + wisp.wobble) * 4;
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = '#c9a7ff';
      ctx.beginPath();
      ctx.arc(wisp.x - 6, wisp.y + bob - 3, 3.4, 0, Math.PI * 2);
      ctx.arc(wisp.x + 6, wisp.y + bob - 3, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMessages(state) {
    ctx.textAlign = 'center';
    ctx.font = '700 17px Georgia, serif';
    for (const message of state.messages) {
      ctx.globalAlpha = Math.min(1, message.ttl);
      ctx.fillStyle = message.colour;
      ctx.fillText(message.text, message.x, message.y);
    }
    ctx.globalAlpha = 1;
  }

  function shade(alpha) {
    ctx.fillStyle = `rgba(2, 4, 12, ${alpha})`;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  }

  function drawTitle(state, best) {
    shade(0.45);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 84px Georgia, "Times New Roman", serif';
    ctx.fillText('WICKKEEPER', ARENA.width / 2, 250);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'italic 28px Georgia, serif';
    ctx.fillText('the last lantern of Cinder Quay', ARENA.width / 2, 296);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.9)';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Feed the flame with embers. Burn the wisps in your light.', ARENA.width / 2, 360);
    ctx.fillText('A wisp that touches you in the dark takes a lantern. Three lanterns, then night.', ARENA.width / 2, 388);
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText('WASD / arrows or hold the mouse to walk  •  SPACE or click to begin', ARENA.width / 2, 448);
    if (best > 0) {
      ctx.fillStyle = 'rgba(255, 233, 176, 0.75)';
      ctx.font = '16px Georgia, serif';
      ctx.fillText(`Best score: ${best}`, ARENA.width / 2, 486);
    }
    if (Math.floor(state.time * 1.6) % 2 === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px Georgia, serif';
      ctx.fillText('— PRESS SPACE —', ARENA.width / 2, 540);
    }
  }

  function drawOver(state, best) {
    shade(0.62);
    ctx.textAlign = 'center';
    const headline = state.overReason === 'flame' ? 'THE LIGHT WENT OUT' : 'THE DARK TOOK THE KEEPER';
    ctx.fillStyle = '#ff6a5d';
    ctx.font = '700 56px Georgia, serif';
    ctx.fillText(headline, ARENA.width / 2, 190);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.85)';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText(
      state.overReason === 'flame'
        ? 'The lantern starved. Cinder Quay is dark again.'
        : 'Three lanterns spent. The wisps own the quay now.',
      ARENA.width / 2, 228,
    );
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText('FINAL SCORE', ARENA.width / 2, 300);
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 96px Georgia, serif';
    ctx.fillText(String(state.score), ARENA.width / 2, 392);
    if (state.score >= best && state.score > 0) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '700 20px Georgia, serif';
      ctx.fillText('★ NEW BEST ★', ARENA.width / 2, 428);
    }
    const stats = [
      ['EMBERS', String(state.embersTaken)],
      ['WISPS BURNED', String(state.burnedTotal)],
      ['BEST COMBO', `x${state.bestCombo}`],
      ['WAVE REACHED', String(state.wave)],
    ];
    ctx.font = '700 18px Georgia, serif';
    const startX = ARENA.width / 2 - 300;
    stats.forEach(([label, value], i) => {
      const x = startX + i * 200;
      ctx.fillStyle = 'rgba(255, 233, 176, 0.6)';
      ctx.font = '700 13px Georgia, serif';
      ctx.fillText(label, x, 486);
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '700 26px Georgia, serif';
      ctx.fillText(value, x, 520);
    });
    if (Math.floor(state.time * 1.6) % 2 === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px Georgia, serif';
      ctx.fillText('PRESS R TO PLAY AGAIN', ARENA.width / 2, 590);
    }
  }

  function drawPaused() {
    shade(0.55);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 56px Georgia, serif';
    ctx.fillText('PAUSED', ARENA.width / 2, 330);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.8)';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press P or Space to keep the lantern lit.', ARENA.width / 2, 372);
  }

  function draw(state, screen, best) {
    fit();
    ctx.clearRect(0, 0, ARENA.width, ARENA.height);
    drawPier(state.time);
    for (const ember of state.embers) drawEmber(ember);
    for (const wisp of state.wisps) drawWisp(wisp, state.time);
    drawKeeper(state.keeper, state.fuel, state.invuln, state.time);
    drawDarkness(state);
    drawGlimmers(state, state.time);
    if (screen === SCREEN_PLAY) drawMessages(state);
    drawHud(state, screen);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_OVER) drawOver(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw };
}
