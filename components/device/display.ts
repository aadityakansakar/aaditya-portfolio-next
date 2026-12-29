import { paintSubwayPreview } from "./subway";

export type Key = "projects" | "game";

export function surface(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d")!;
}

export function makeDisplay() {
  const c = surface(240, 140);
  const { canvas } = c;
  const W = canvas.width;
  const H = canvas.height;

  function drawWorkPreview(t: number) {
    c.fillStyle = "#11131b";
    c.fillRect(0, 0, W, H);

    // Header
    c.fillStyle = "#1c1f2b";
    c.fillRect(0, 0, W, 18);
    c.fillStyle = "#f97316";
    c.font = "bold 9px monospace";
    c.fillText("WORK REEL · 4 EDITS", 8, 12);

    // 2x2 miniature project cards inside screen
    const titles = ["SWAG CUT", "AI GAME", "LLM SHORT", "WIN v MAC"];
    const colors = ["#ea580c", "#2563eb", "#059669", "#9333ea"];
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 10 + col * 112;
      const y = 24 + row * 48;
      c.fillStyle = "#1b1e2a";
      c.fillRect(x, y, 106, 42);
      c.fillStyle = colors[i];
      c.fillRect(x + 4, y + 4, 28, 34);
      c.fillStyle = "#ffffff";
      c.fillRect(x + 15, y + 16, 6, 10);
      c.fillStyle = "#f8fafc";
      c.font = "bold 8px monospace";
      c.fillText(titles[i], x + 38, y + 18);
      c.fillStyle = "#94a3b8";
      c.fillText("1080P/4K", x + 38, y + 31);
    }

    // Mini timeline sweep
    const playhead = ((t * 48) % (W - 20)) + 10;
    c.fillStyle = "#2b2f40";
    c.fillRect(10, 124, W - 20, 8);
    c.fillStyle = "#f97316";
    c.fillRect(10, 124, playhead - 10, 8);
  }

  function draw(t: number, key: Key | null, power: number) {
    c.fillStyle = "#08090d";
    c.fillRect(0, 0, W, H);
    if (power <= 0.02) return;

    c.save();
    if (power < 0.99) {
      const beamH = Math.max(2, H * power);
      c.beginPath();
      c.rect(0, (H - beamH) / 2, W, beamH);
      c.clip();
    }

    if (key === "projects") {
      drawWorkPreview(t);
    } else {
      paintSubwayPreview(c, W, H, t);
      // Overlay game title badge
      c.fillStyle = "rgba(8, 10, 18, 0.72)";
      c.fillRect(8, 8, 106, 17);
      c.fillStyle = "#f97316";
      c.font = "bold 9px monospace";
      c.fillText("▶ SUBWAY RUSH", 13, 20);
    }

    // Subtle CRT scanline sheen
    c.fillStyle = "rgba(255, 255, 255, 0.035)";
    for (let y = 0; y < H; y += 4) {
      c.fillRect(0, y, W, 1);
    }
    c.restore();
  }

  return { canvas, draw };
}
