import { motionReduced } from "../motion";

export type Phase = "ready" | "running" | "paused" | "over";
export type Control = "left" | "right" | "jump" | "roll";

const STORAGE_KEY = "subway-rush-best";

export function bestScore() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {}
}

type ObstacleKind = "train" | "barrier" | "gate";

interface Obstacle {
  lane: number; // 0, 1, 2
  z: number; // 0 (horizon) -> 1 (player plane), >1 passed
  kind: ObstacleKind;
  color: string;
}

interface Coin {
  lane: number;
  z: number;
  height: number;
  taken: boolean;
}

export function paintSubwayPreview(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
) {
  const sky = c.createLinearGradient(0, 0, 0, h * 0.42);
  sky.addColorStop(0, "#10162b");
  sky.addColorStop(1, "#221b38");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  // Horizon silhouette
  const hy = Math.round(h * 0.34);
  c.fillStyle = "#18223d";
  for (let i = 0; i < 8; i++) {
    const bw = 18 + (i % 3) * 10;
    const bh = 16 + ((i * 7) % 24);
    c.fillRect(i * (w / 8), hy - bh, bw, bh);
  }

  // Track floor
  c.fillStyle = "#181920";
  c.fillRect(0, hy, w, h - hy);

  const vanishX = w * 0.5;
  const laneOffsets = [-0.27, 0, 0.27];

  // Rails converging to horizon
  for (let l = -1.5; l <= 1.5; l += 1) {
    c.strokeStyle = "#4b5568";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(vanishX + l * 10, hy);
    c.lineTo(vanishX + l * w * 0.29, h);
    c.stroke();
  }

  // Moving sleepers
  const scroll = (t * 2.2) % 1;
  for (let i = 0; i < 7; i++) {
    const p = ((i + scroll) / 7) ** 1.7;
    const sy = hy + p * (h - hy);
    const half = 16 + p * (w * 0.42);
    c.fillStyle = "rgba(255, 255, 255, 0.14)";
    c.fillRect(vanishX - half, sy, half * 2, Math.max(1, p * 3));
  }

  // Incoming subway train on left lane
  const tz = 0.52;
  const ty = hy + tz * (h - hy);
  const tw = 22 + tz * 32;
  const th = 22 + tz * 46;
  const tx = vanishX + laneOffsets[0] * (w * 0.85 * tz + 28) - tw / 2;
  c.fillStyle = "#ef4444";
  c.fillRect(tx, ty - th, tw, th);
  c.fillStyle = "#fee2e2";
  c.fillRect(tx + 5, ty - th + 6, tw - 10, 8);

  // Runner figure on center lane
  const rx = vanishX + Math.sin(t * 2.6) * 2;
  const bob = Math.abs(Math.sin(t * 10)) * 3;
  c.fillStyle = "#f97316";
  c.fillRect(rx - 7, h - 34 - bob, 14, 18);
  c.fillStyle = "#fde68a";
  c.beginPath();
  c.arc(rx, h - 38 - bob, 5, 0, Math.PI * 2);
  c.fill();

  // Golden coin
  const cy = hy + 0.65 * (h - hy);
  const cx = vanishX + laneOffsets[2] * (w * 0.85 * 0.65 + 28);
  c.fillStyle = "#facc15";
  c.beginPath();
  c.arc(cx, cy - 8, 5, 0, Math.PI * 2);
  c.fill();
}

export function subwayGame(
  canvas: HTMLCanvasElement,
  score: HTMLElement,
  onBest: (n: number) => void,
  onPhase: (phase: Phase) => void,
) {
  const ctx = canvas.getContext("2d")!;
  const W = canvas.width;
  const H = canvas.height;
  const horizonY = 66;
  const playerZ = 0.88;
  const railSpread = 128;

  let reduced = motionReduced();
  let phase: Phase = "ready";
  let lane = 1;
  let laneX = 1;
  let jumpH = 0;
  let jumpVy = 0;
  let rollTimer = 0;
  let speed = 0.72;
  let points = 0;
  let coins = 0;
  let dist = 0;
  let best = bestScore();
  let spawnCd = 0.6;
  let coinCd = 0.35;
  let hitFlash = 0;
  let finishAt = 0;
  let frame = 0;
  let last = 0;
  let time = 0;

  const obstacles: Obstacle[] = [];
  const coinList: Coin[] = [];

  onBest(best);
  onPhase("ready");

  function syncHud() {
    const val = Math.floor(points);
    score.textContent = String(val).padStart(4, "0");
    if (val > best) {
      best = val;
      saveBest(best);
      onBest(best);
    }
  }

  function resetRun() {
    obstacles.length = 0;
    coinList.length = 0;
    lane = 1;
    laneX = 1;
    jumpH = 0;
    jumpVy = 0;
    rollTimer = 0;
    speed = 0.74;
    points = 0;
    coins = 0;
    dist = 0;
    spawnCd = 0.45;
    coinCd = 0.25;
    hitFlash = 0;
    syncHud();
  }

  function setPhase(next: Phase) {
    phase = next;
    onPhase(next);
  }

  function start() {
    if (phase === "running") return;
    if (phase === "over") resetRun();
    setPhase("running");
    last = performance.now();
    if (!frame) frame = requestAnimationFrame(loop);
  }

  function pause() {
    if (phase === "running") {
      setPhase("paused");
      paint();
    }
  }

  function lanePosX(l: number, z: number) {
    const perspective = 0.14 + z * 0.86;
    return W * 0.5 + (l - 1) * railSpread * perspective;
  }

  function scaleAtZ(z: number) {
    return 0.16 + z * 0.96;
  }

  function yAtZ(z: number) {
    const p = z * z * 0.35 + z * 0.65;
    return horizonY + p * (H - horizonY);
  }

  function spawnWave() {
    const occupied = new Set<number>();
    const count = Math.random() < Math.min(0.68, 0.25 + points / 2500) ? 2 : 1;
    const kinds: ObstacleKind[] = ["train", "barrier", "gate"];
    const trainColors = ["#e11d48", "#2563eb", "#059669", "#d97706"];

    while (occupied.size < count) {
      const l = Math.floor(Math.random() * 3);
      if (occupied.has(l)) continue;
      occupied.add(l);
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      obstacles.push({
        lane: l,
        z: 0.02,
        kind,
        color: trainColors[Math.floor(Math.random() * trainColors.length)],
      });
    }
  }

  function spawnCoinLine() {
    const openLanes = [0, 1, 2];
    const chosen = openLanes[Math.floor(Math.random() * 3)];
    const high = Math.random() < 0.28;
    for (let i = 0; i < 4; i++) {
      coinList.push({
        lane: chosen,
        z: 0.02 - i * 0.06,
        height: high ? 0.5 : 0,
        taken: false,
      });
    }
  }

  function step(dt: number) {
    time += dt;
    dist += speed * dt;
    speed = Math.min(1.42, 0.74 + dist * 0.012);
    points += dt * 42 * (speed / 0.74);

    // Smooth lateral lane interpolation
    laneX += (lane - laneX) * Math.min(1, dt * 16);

    // Jump physics
    if (jumpH > 0 || jumpVy > 0) {
      jumpH += jumpVy * dt;
      jumpVy -= 6.8 * dt;
      if (jumpH <= 0) {
        jumpH = 0;
        jumpVy = 0;
      }
    }

    if (rollTimer > 0) {
      rollTimer = Math.max(0, rollTimer - dt);
    }

    spawnCd -= dt;
    if (spawnCd <= 0) {
      spawnWave();
      spawnCd = Math.max(0.55, 1.18 - speed * 0.35);
    }

    coinCd -= dt;
    if (coinCd <= 0) {
      spawnCoinLine();
      coinCd = 1.45;
    }

    for (let i = coinList.length - 1; i >= 0; i--) {
      const c = coinList[i];
      c.z += speed * dt;
      if (
        !c.taken &&
        Math.abs(c.z - playerZ) < 0.075 &&
        Math.abs(c.lane - laneX) < 0.45 &&
        Math.abs(jumpH - c.height) < 0.42
      ) {
        c.taken = true;
        coins += 1;
        points += 25;
      }
      if (c.z > 1.15 || c.taken) coinList.splice(i, 1);
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.z += speed * dt;
      const zBand = o.kind === "train" ? 0.08 : 0.055;
      if (
        Math.abs(o.z - playerZ) < zBand &&
        Math.abs(o.lane - laneX) < 0.42
      ) {
        const cleared =
          (o.kind === "barrier" && jumpH > 0.34) ||
          (o.kind === "gate" && rollTimer > 0.02);
        if (!cleared) {
          hitFlash = 1;
          finishAt = performance.now();
          setPhase("over");
          syncHud();
          return;
        }
      }
      if (o.z > 1.2) obstacles.splice(i, 1);
    }

    syncHud();
  }

  function drawSkyAndTracks() {
    const bg = ctx.createLinearGradient(0, 0, 0, horizonY);
    bg.addColorStop(0, "#0b1122");
    bg.addColorStop(1, "#1e1a36");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, horizonY);

    // Skyline silhouettes & glowing windows
    ctx.fillStyle = "#151d36";
    for (let i = 0; i < 14; i++) {
      const bx = i * 28;
      const bh = 16 + ((i * 19) % 34);
      ctx.fillRect(bx, horizonY - bh, 24, bh);
      ctx.fillStyle = i % 2 === 0 ? "#fbbf24" : "#38bdf8";
      for (let wy = horizonY - bh + 5; wy < horizonY - 4; wy += 7) {
        ctx.fillRect(bx + 5, wy, 3, 3);
        ctx.fillRect(bx + 14, wy, 3, 3);
      }
      ctx.fillStyle = "#151d36";
    }

    // Track ballast ground
    const floor = ctx.createLinearGradient(0, horizonY, 0, H);
    floor.addColorStop(0, "#151720");
    floor.addColorStop(1, "#222430");
    ctx.fillStyle = floor;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Sleepers rushing toward camera
    const sleeperPhase = (dist * 5) % 1;
    for (let i = 0; i < 12; i++) {
      const z = (i + sleeperPhase) / 12;
      const sy = yAtZ(z);
      const s = scaleAtZ(z);
      for (let l = 0; l < 3; l++) {
        const cx = lanePosX(l, z);
        const half = 22 * s;
        ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
        ctx.fillRect(cx - half, sy - 1.5 * s, half * 2, Math.max(1, 3.2 * s));
      }
    }

    // 3 tracks' steel rails
    for (let l = 0; l < 3; l++) {
      for (const side of [-18, 18]) {
        ctx.strokeStyle = l === lane ? "#f97316" : "#64748b";
        ctx.lineWidth = l === lane ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(
          lanePosX(l, 0) + side * scaleAtZ(0),
          horizonY,
        );
        ctx.lineTo(
          lanePosX(l, 1.05) + side * scaleAtZ(1.05),
          yAtZ(1.05),
        );
        ctx.stroke();
      }
    }
  }

  function drawObstacle(o: Obstacle) {
    if (o.z <= 0 || o.z > 1.12) return;
    const x = lanePosX(o.lane, o.z);
    const y = yAtZ(o.z);
    const s = scaleAtZ(o.z);

    if (o.kind === "train") {
      const w = 48 * s;
      const h = 58 * s;
      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(x - w * 0.56, y - 4 * s, w * 1.12, 8 * s);
      // Car body
      ctx.fillStyle = o.color;
      ctx.fillRect(x - w / 2, y - h, w, h);
      // Metallic roof
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(x - w / 2, y - h, w, 7 * s);
      // Cab windshield
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(x - w * 0.36, y - h + 12 * s, w * 0.72, 18 * s);
      // Accent stripe
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(x - w / 2, y - h * 0.36, w, 4 * s);
      // Glowing headlights
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(x - w * 0.34, y - 12 * s, 7 * s, 5 * s);
      ctx.fillRect(x + w * 0.34 - 7 * s, y - 12 * s, 7 * s, 5 * s);
    } else if (o.kind === "barrier") {
      const w = 46 * s;
      const h = 19 * s;
      // Posts
      ctx.fillStyle = "#475569";
      ctx.fillRect(x - w * 0.42, y - h, 4 * s, h);
      ctx.fillRect(x + w * 0.42 - 4 * s, y - h, 4 * s, h);
      // Caution striped board (JUMP over)
      ctx.fillStyle = "#f97316";
      ctx.fillRect(x - w * 0.48, y - h, w * 0.96, 10 * s);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(x - w * 0.3, y - h + 2 * s, w * 0.16, 6 * s);
      ctx.fillRect(x + w * 0.14, y - h + 2 * s, w * 0.16, 6 * s);
    } else {
      // High overhead beam (ROLL under)
      const w = 50 * s;
      const postH = 44 * s;
      ctx.fillStyle = "#64748b";
      ctx.fillRect(x - w * 0.46, y - postH, 4 * s, postH);
      ctx.fillRect(x + w * 0.46 - 4 * s, y - postH, 4 * s, postH);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(x - w * 0.5, y - postH, w, 17 * s);
      ctx.fillStyle = "#082f49";
      ctx.font = `bold ${Math.max(6, Math.round(9 * s))}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText("ROLL", x, y - postH + 12 * s);
      ctx.textAlign = "left";
    }
  }

  function drawCoins() {
    for (const c of coinList) {
      if (c.taken || c.z <= 0 || c.z > 1.05) continue;
      const x = lanePosX(c.lane, c.z);
      const y = yAtZ(c.z) - (10 + c.height * 34) * scaleAtZ(c.z);
      const r = 6.5 * scaleAtZ(c.z);
      const spinW = Math.max(0.3, Math.abs(Math.cos(time * 7 + c.z * 5)));
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.ellipse(x, y, r * spinW, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawRunner() {
    const x = lanePosX(laneX, playerZ);
    const groundY = yAtZ(playerZ);
    const s = scaleAtZ(playerZ);
    const lift = jumpH * 46;
    const isRolling = rollTimer > 0;
    const stride = phase === "running" ? Math.sin(time * 18) : 0;

    // Ground shadow
    const shadowScale = Math.max(0.45, 1 - jumpH * 0.6);
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2, 16 * s * shadowScale, 5 * s * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const ry = groundY - lift;
    if (isRolling) {
      // Compact sliding pose
      ctx.fillStyle = "#f97316";
      ctx.fillRect(x - 13 * s, ry - 15 * s, 26 * s, 13 * s);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(x + 8 * s, ry - 17 * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Legs
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x - 8 * s, ry - 16 * s + stride * 3, 6 * s, 16 * s);
    ctx.fillRect(x + 2 * s, ry - 16 * s - stride * 3, 6 * s, 16 * s);

    // Orange hoodie / vest
    ctx.fillStyle = "#f97316";
    ctx.fillRect(x - 11 * s, ry - 36 * s, 22 * s, 22 * s);
    // Headphones / cap band
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x - 11 * s, ry - 36 * s, 22 * s, 4 * s);

    // Head
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(x, ry - 44 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    // Cap brim
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(x - 9 * s, ry - 52 * s, 18 * s, 5 * s);
  }

  function paint() {
    ctx.clearRect(0, 0, W, H);
    drawSkyAndTracks();

    // Depth sort obstacles far to near
    const sorted = [...obstacles].sort((a, b) => a.z - b.z);
    drawCoins();
    for (const o of sorted) {
      if (o.z <= playerZ) drawObstacle(o);
    }
    drawRunner();
    for (const o of sorted) {
      if (o.z > playerZ) drawObstacle(o);
    }

    // Top coin badge
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(8, 8, 86, 18);
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(18, 17, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 10px monospace";
    ctx.fillText(`COINS ${coins}`, 27, 20);

    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${hitFlash * 0.45})`;
      ctx.fillRect(0, 0, W, H);
      hitFlash = Math.max(0, hitFlash - 0.08);
    }

    if (phase === "ready") {
      ctx.fillStyle = "rgba(9, 11, 20, 0.62)";
      ctx.fillRect(36, H * 0.56, W - 72, 46);
      ctx.strokeStyle = "#f97316";
      ctx.strokeRect(36, H * 0.56, W - 72, 46);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 12px monospace";
      ctx.fillText("SUBWAY RUSH", W / 2, H * 0.56 + 18);
      ctx.fillStyle = "#fb923c";
      ctx.font = "10px monospace";
      ctx.fillText("PRESS JUMP / ARROWS TO START", W / 2, H * 0.56 + 34);
      ctx.textAlign = "left";
    } else if (phase === "paused") {
      ctx.fillStyle = "rgba(9, 11, 20, 0.72)";
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 15px monospace";
      ctx.fillText("PAUSED", W / 2, H / 2);
      ctx.textAlign = "left";
    } else if (phase === "over") {
      ctx.fillStyle = "rgba(9, 11, 20, 0.76)";
      ctx.fillRect(54, H * 0.3, W - 108, 86);
      ctx.strokeStyle = "#ef4444";
      ctx.strokeRect(54, H * 0.3, W - 108, 86);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f87171";
      ctx.font = "bold 15px monospace";
      ctx.fillText("WIPEOUT!", W / 2, H * 0.3 + 26);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 11px monospace";
      ctx.fillText(
        `SCORE ${Math.floor(points)}  ·  BEST ${best}`,
        W / 2,
        H * 0.3 + 48,
      );
      ctx.fillStyle = "#fb923c";
      ctx.font = "10px monospace";
      ctx.fillText("PRESS JUMP TO RUN AGAIN", W / 2, H * 0.3 + 70);
      ctx.textAlign = "left";
    }
  }

  function loop(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    if (phase === "running") step(dt);
    else if (phase === "ready" && !reduced) time += dt;
    paint();
    frame =
      phase === "running" || (phase === "ready" && !reduced)
        ? requestAnimationFrame(loop)
        : 0;
  }

  frame = requestAnimationFrame(loop);

  return {
    pause,
    toggle() {
      if (phase === "paused") start();
      else pause();
    },
    press(key: Control) {
      if (
        phase === "paused" ||
        (phase === "over" &&
          (key !== "jump" || performance.now() - finishAt < 400))
      ) {
        return;
      }
      if (phase !== "running") start();
      if (key === "left") lane = Math.max(0, lane - 1);
      else if (key === "right") lane = Math.min(2, lane + 1);
      else if (key === "jump" && jumpH <= 0.02) {
        jumpVy = 2.65;
        rollTimer = 0;
      } else if (key === "roll") {
        if (jumpH > 0) jumpVy = -4.5;
        rollTimer = 0.55;
      }
    },
    release(_key: Control) {},
    steer(position: number | null) {
      if (position === null || phase !== "running") return;
      lane = position < 0.34 ? 0 : position > 0.66 ? 2 : 1;
    },
    dispose() {
      cancelAnimationFrame(frame);
    },
  };
}
