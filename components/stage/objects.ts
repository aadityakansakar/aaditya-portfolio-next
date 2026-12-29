import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function box(
  group: T.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  r = 0.04,
) {
  const mesh = new T.Mesh(
    new RoundedBoxGeometry(w, h, d, 3, r),
    new T.MeshStandardMaterial({ color, roughness: 0.47 }),
  );
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

function label(
  group: T.Group,
  w: number,
  h: number,
  y: number,
  z: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const el = document.createElement("canvas");
  el.width = 768;
  el.height = 480;
  const c = el.getContext("2d")!;
  draw(c);
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const screen = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map }),
  );
  screen.position.set(0, y, z);
  group.add(screen);
  return { c, map };
}

function drawNleScreen(c: CanvasRenderingContext2D, time: number) {
  const w = 768;
  const h = 480;

  // NLE Dark Workspace
  c.fillStyle = "#101116";
  c.fillRect(0, 0, w, h);

  // Top menu bar
  c.fillStyle = "#191b23";
  c.fillRect(0, 0, w, 40);
  c.fillStyle = "#2b2e3a";
  c.fillRect(0, 39, w, 1);

  c.font = "bold 17px monospace";
  c.fillStyle = "#f27337";
  c.fillText("PR", 18, 26);
  c.fillStyle = "#d9dce8";
  c.fillText("aaditya_master_cut.prproj  [4K 60fps]", 52, 26);

  // Live timecode
  const secs = Math.floor(time * 2) % 60;
  const frms = Math.floor((time * 60) % 60);
  const tc = `00:01:${String(10 + secs).padStart(2, "0")}:${String(frms).padStart(2, "0")}`;
  c.fillStyle = "#38bdf8";
  c.textAlign = "right";
  c.fillText(tc, w - 20, 26);
  c.textAlign = "left";

  // Left Project Bin
  c.fillStyle = "#15171f";
  c.fillRect(10, 48, 178, 232);
  c.strokeStyle = "#272a36";
  c.strokeRect(10, 48, 178, 232);
  c.fillStyle = "#9499ad";
  c.font = "bold 13px monospace";
  c.fillText("PROJECT BIN", 22, 68);

  const clips = [
    ["A_CAM_HOOK.MP4", "#f97316"],
    ["GAMING_POV.MKV", "#38bdf8"],
    ["SFX_WHOOSH.WAV", "#10b981"],
    ["B_ROLL_SETUP", "#a855f7"],
    ["GRADE_REC709", "#f59e0b"],
  ];
  clips.forEach(([title, badge], idx) => {
    const cy = 84 + idx * 36;
    c.fillStyle = idx === 0 ? "#242838" : "#1b1e29";
    c.fillRect(18, cy, 162, 28);
    c.fillStyle = badge;
    c.fillRect(18, cy, 5, 28);
    c.fillStyle = "#e4e7f2";
    c.font = "12px monospace";
    c.fillText(title, 30, cy + 18);
  });

  // Program Monitor (Top Center)
  c.fillStyle = "#08090c";
  c.fillRect(198, 48, 484, 232);
  c.strokeStyle = "#272a36";
  c.strokeRect(198, 48, 484, 232);

  // 16:9 Active Video Viewport
  const vx = 230;
  const vy = 60;
  const vw = 420;
  const vh = 200;
  const grad = c.createLinearGradient(vx, vy, vx + vw, vy + vh);
  grad.addColorStop(0, "#1c1230");
  grad.addColorStop(0.52, "#172b48");
  grad.addColorStop(1, "#331c18");
  c.fillStyle = grad;
  c.fillRect(vx, vy, vw, vh);

  // Moving motion graphic grid & waveform pulse inside preview
  const pulse = (Math.sin(time * 3.1) + 1) * 0.5;
  c.strokeStyle = "rgba(255,255,255,0.12)";
  c.lineWidth = 1;
  c.strokeRect(vx + 22, vy + 18, vw - 44, vh - 36);

  // Accent energy wave in viewport
  c.fillStyle = "rgba(249, 115, 22, 0.25)";
  c.beginPath();
  c.arc(vx + 110 + Math.sin(time * 1.4) * 28, vy + 92, 42 + pulse * 10, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = "rgba(56, 189, 248, 0.24)";
  c.beginPath();
  c.arc(vx + 310 - Math.cos(time * 1.2) * 24, vy + 104, 38, 0, Math.PI * 2);
  c.fill();

  // Dynamic lower-third caption inside monitor
  c.fillStyle = "#ffffff";
  c.font = "900 26px Arial, sans-serif";
  c.textAlign = "center";
  c.fillText("HIGH RETENTION EDIT", vx + vw / 2, vy + 102);
  c.fillStyle = "#f97316";
  c.font = "bold 14px monospace";
  c.fillText("COLOR GRADED · SFX MIXED · 60FPS", vx + vw / 2, vy + 132);
  c.textAlign = "left";

  // VU Stereo Meter (Right)
  c.fillStyle = "#15171f";
  c.fillRect(692, 48, 66, 232);
  c.strokeStyle = "#272a36";
  c.strokeRect(692, 48, 66, 232);
  c.fillStyle = "#9499ad";
  c.font = "bold 11px monospace";
  c.fillText("L  R", 712, 66);

  const lLevel = 0.52 + 0.38 * Math.abs(Math.sin(time * 5.2));
  const rLevel = 0.48 + 0.42 * Math.abs(Math.cos(time * 4.7));
  for (const [bx, lvl] of [
    [708, lLevel],
    [730, rLevel],
  ]) {
    c.fillStyle = "#0b0c10";
    c.fillRect(bx, 76, 12, 190);
    const barH = Math.round(190 * lvl);
    const vuGrad = c.createLinearGradient(0, 266, 0, 76);
    vuGrad.addColorStop(0, "#10b981");
    vuGrad.addColorStop(0.7, "#f59e0b");
    vuGrad.addColorStop(1, "#ef4444");
    c.fillStyle = vuGrad;
    c.fillRect(bx, 266 - barH, 12, barH);
  }

  // Timeline Panel (Bottom)
  c.fillStyle = "#13151d";
  c.fillRect(10, 288, w - 20, 182);
  c.strokeStyle = "#272a36";
  c.strokeRect(10, 288, w - 20, 182);

  // Track Headers
  const tracks = [
    ["V3", "#a855f7"],
    ["V2", "#38bdf8"],
    ["V1", "#f97316"],
    ["A1", "#10b981"],
    ["A2", "#f59e0b"],
  ];
  tracks.forEach(([name, col], idx) => {
    const ty = 312 + idx * 30;
    c.fillStyle = "#1b1e28";
    c.fillRect(14, ty, 52, 24);
    c.fillStyle = col;
    c.font = "bold 12px monospace";
    c.fillText(name, 30, ty + 16);
    c.fillStyle = "#191c25";
    c.fillRect(72, ty, w - 92, 24);
  });

  // Clips across tracks
  const clipSpecs: Array<[number, number, number, string, string]> = [
    [0, 120, 96, "#a855f7", "TITLE FX"],
    [0, 390, 130, "#a855f7", "CALLOUT"],
    [1, 88, 120, "#38bdf8", "B-ROLL 01"],
    [1, 250, 154, "#38bdf8", "GAMEPLAY"],
    [1, 460, 140, "#38bdf8", "B-ROLL 02"],
    [2, 74, 210, "#ea580c", "MAIN A-CAM"],
    [2, 290, 180, "#ea580c", "HOOK CUT"],
    [2, 476, 210, "#ea580c", "OUTRO"],
    [3, 74, 610, "#059669", "MUSIC BED  ~~~~~~~~~~~~~~~~~~~~~~~~~~"],
    [4, 150, 74, "#d97706", "WHOOSH"],
    [4, 340, 80, "#d97706", "RISER"],
    [4, 520, 72, "#d97706", "HIT"],
  ];

  clipSpecs.forEach(([track, sx, sw, color, caption]) => {
    const ty = 313 + track * 30;
    c.fillStyle = color;
    c.fillRect(sx, ty, sw, 22);
    c.fillStyle = "rgba(0,0,0,0.22)";
    c.fillRect(sx, ty + 17, sw, 5);
    c.fillStyle = "#ffffff";
    c.font = "bold 10px monospace";
    c.fillText(caption, sx + 6, ty + 14);
  });

  // Ruler ticks
  c.fillStyle = "#1f222e";
  c.fillRect(72, 290, w - 92, 18);
  c.fillStyle = "#6b7280";
  for (let x = 76; x < w - 24; x += 48) {
    c.fillRect(x, 300, 1, 8);
  }

  // Scrubbing Playhead
  const px = 76 + ((time * 72) % (w - 110));
  c.fillStyle = "#ff4d2e";
  c.fillRect(px - 6, 290, 12, 10);
  c.fillRect(px - 1, 298, 2, 168);
}

export function laptop() {
  const g = new T.Group(),
    lid = new T.Group();
  lid.name = "screen";
  g.add(lid);
  lid.position.set(0, -0.66, -1);
  lid.rotation.x = -0.17;
  box(g, 3.76, 0.16, 2.4, 0, -0.75, 0.18, "#959496", 0.08);
  box(g, 1.22, 0.025, 0.56, 0, -0.668, 1.02, "#777779");
  box(lid, 3.72, 2.42, 0.14, 0, 1.18, 0, "#28282a", 0.09);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 13; col++) {
      box(
        g,
        0.231,
        0.052,
        0.227,
        (col - 6) * 0.262,
        -0.65,
        -0.68 + row * 0.27,
        0.0 === row && col === 0 ? "#ff5822" : "#222225",
        0.018,
      );
    }
  }
  const screenTex = label(lid, 3.52, 2.16, 1.19, 0.075, (c) => {
    drawNleScreen(c, 0);
  });

  let lastDraw = -1;
  return {
    group: g,
    update(time: number) {
      if (time - lastDraw < 0.04) return;
      lastDraw = time;
      drawNleScreen(screenTex.c, time);
      screenTex.map.needsUpdate = true;
    },
  };
}

export function cartridges() {
  const g = new T.Group();
  for (const [i, color] of ["#525252", "#282828", "#ece7de"].entries()) {
    const shell = new T.Group();
    g.add(shell);
    shell.position.set((i - 1) * 0.62, 0.48 - (2 - i) * 0.07, 0.36 * (i - 1));
    shell.rotation.z = (1 - i) * 0.32 + 0.06;
    box(shell, 2.56, 2.7, 0.32, 0, 0, 0, color, 0.11);
    for (let j = 0; j < 4; j++)
      box(
        shell,
        2.06,
        0.038,
        0.04,
        0,
        0.94 + j * 0.082,
        0.154,
        "#757470",
        0.015,
      );
    box(shell, 2.21, 1.84, 0.05, 0, -0.15, 0.16, "#191918");
    label(shell, 2.12, 1.72, -0.15, 0.192, (c) => {
      c.fillStyle = ["#333333", "#959595", "#252525"][i];
      c.fillRect(0, 0, 768, 480);
      c.fillStyle = "#fafafa";
      c.font = "bold 34px monospace";
      c.fillText("AK   /   0" + (3 - i), 36, 60);
      c.fillRect(37, 86, 695, 3);
      c.font = "900 132px monospace";
      c.fillStyle = "#ff6b28";
      c.fillText("▶", 36, 252);
      c.fillStyle = "#fafafa";
      c.font = "bold 70px Arial";
      c.fillText(["Shorts & Reels", "AI Game Edit", "Google Swag"][i], 32, 398);
      c.fillRect(37, 426, 695, 7);
    });
  }
  return g;
}

export function globe() {
  const g = new T.Group();
  const wire = new T.LineBasicMaterial({
    color: 0x969696,
    transparent: true,
    opacity: 0.52,
  });
  const radius = 1.32;
  for (let i = 0; i < 18; i++) {
    const points = [];
    for (let j = 0; j < 128; j++) {
      const a = (j * Math.PI) / 64;
      points.push(new T.Vector3(radius * Math.cos(a), radius * Math.sin(a), 0));
    }
    const line = new T.LineLoop(
      new T.BufferGeometry().setFromPoints(points),
      wire,
    );
    line.rotation.y = (i * Math.PI) / 18;
    g.add(line);
  }
  for (let j = -8; j <= 8; j++) {
    const y = j / 9;
    const r = radius * Math.sqrt(1 - y * y);
    const points = Array.from(
      { length: 128 },
      (_, i) =>
        new T.Vector3(
          r * Math.cos((i * Math.PI) / 64),
          radius * y,
          r * Math.sin((i * Math.PI) / 64),
        ),
    );
    g.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(points), wire));
  }
  const orbit = new T.Group();
  g.add(orbit);
  const ring = new T.Mesh(
    new T.TorusGeometry(1.88, 0.009, 8, 128),
    new T.MeshBasicMaterial({ color: 0xff6932 }),
  );
  ring.rotation.x = Math.PI / 2;
  orbit.add(ring);
  const marker = new T.Mesh(
    new T.SphereGeometry(0.1),
    new T.MeshBasicMaterial({ color: 0xff632a }),
  );
  marker.position.x = 1.88;
  orbit.add(marker);
  return g;
}
