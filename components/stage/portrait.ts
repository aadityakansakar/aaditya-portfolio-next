import * as T from "three";

const size = 800;

function bump(x: number, y: number, rx: number, ry: number) {
  const d = (x / rx) ** 2 + (y / ry) ** 2;
  return d < 1 ? Math.cos((Math.sqrt(d) * Math.PI) / 2) : 0;
}

function buildMask(pixels: Uint8ClampedArray): Uint8Array {
  const total = size * size;
  const mask = new Uint8Array(total);
  let hasAlpha = false;

  for (let i = 0; i < total; i++) {
    if (pixels[i * 4 + 3] < 235) {
      hasAlpha = true;
      break;
    }
  }

  if (hasAlpha) {
    for (let i = 0; i < total; i++) {
      mask[i] = pixels[i * 4 + 3] > 28 ? 1 : 0;
    }
    return mask;
  }

  // Fallback for opaque studio cutouts: flood-fill near-white border pixels
  // so bright stripes inside clothing are preserved intact.
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBg = (idx: number) => {
    const p = idx * 4;
    return pixels[p] > 243 && pixels[p + 1] > 243 && pixels[p + 2] > 243;
  };

  for (let x = 0; x < size; x++) {
    if (isBg(x)) {
      bg[x] = 1;
      queue[tail++] = x;
    }
    const bot = (size - 1) * size + x;
    if (!bg[bot] && isBg(bot)) {
      bg[bot] = 1;
      queue[tail++] = bot;
    }
  }
  for (let y = 0; y < size; y++) {
    const left = y * size;
    if (!bg[left] && isBg(left)) {
      bg[left] = 1;
      queue[tail++] = left;
    }
    const right = y * size + (size - 1);
    if (!bg[right] && isBg(right)) {
      bg[right] = 1;
      queue[tail++] = right;
    }
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % size;
    const y = (idx - x) / size;
    if (x > 0) {
      const n = idx - 1;
      if (!bg[n] && isBg(n)) {
        bg[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x < size - 1) {
      const n = idx + 1;
      if (!bg[n] && isBg(n)) {
        bg[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = idx - size;
      if (!bg[n] && isBg(n)) {
        bg[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y < size - 1) {
      const n = idx + size;
      if (!bg[n] && isBg(n)) {
        bg[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  for (let i = 0; i < total; i++) {
    mask[i] = bg[i] ? 0 : 1;
  }
  return mask;
}

export function portrait(photo: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;

  const nw = photo.naturalWidth || photo.width || size;
  const nh = photo.naturalHeight || photo.height || size;
  const scale = Math.min((size * 0.94) / nw, (size * 0.96) / nh);
  const drawW = nw * scale;
  const drawH = nh * scale;
  const offsetX = (size - drawW) / 2;
  const offsetY = size - drawH;

  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(photo, offsetX, offsetY, drawW, drawH);

  const pixels = ctx.getImageData(0, 0, size, size).data;
  const mask = buildMask(pixels);
  const light = (i: number) =>
    (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;

  const positions: number[] = [];
  const params: number[] = [];
  const colors: number[] = [];

  for (let y = 24; y < size; y++) {
    const faceZone = y > 90 && y < 380;
    const sampleChance = faceZone ? 0.78 : 0.56;
    const bottomFade = y > 715 ? 1 - (y - 715) / 85 : 1;

    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      if (!mask[idx] || Math.random() > sampleChance * bottomFade) continue;

      const i = 4 * idx;
      const v = light(i);
      const rim =
        x > 5 &&
        x < size - 6 &&
        y > 28 &&
        y < size - 10 &&
        (!mask[idx - 4] || !mask[idx + 5] || !mask[idx - size * 4]);
      const edge =
        x > 5 && x < size - 6 && y < size - 6
          ? Math.abs(v - light(i - 20)) + Math.abs(v - light(i - size * 20))
          : 0;

      const u = x - 400;
      const depth =
        0.64 * bump(u, y - 340, 172, 260) +
        0.22 * bump(u, y - 240, 92, 118) +
        0.16 * bump(u, y - 520, 130, 82) +
        0.4 * bump(u, y - 760, 340, 200);

      const scatter = Math.random() ** 6;
      positions.push(
        (x - 400) * 0.00525 + (Math.random() - 0.5) * (0.009 + scatter * 0.11),
        (size - y) * 0.00525 -
          0.92 +
          (Math.random() - 0.5) * (0.009 + scatter * 0.1),
        depth + (Math.random() - 0.5) * (0.06 + scatter * 0.28),
      );

      params.push(
        Math.min(1, Math.max(0, v)),
        Math.random(),
        rim ? 1 : Math.min(0.45, edge * 0.58),
      );

      // Mildly lift skin & garment color for crisp stippled portrait contrast.
      colors.push(pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255);
    }
  }

  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geom.setAttribute("tone", new T.Float32BufferAttribute(params, 3));
  geom.setAttribute("photoColor", new T.Float32BufferAttribute(colors, 3));

  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      fade: { value: 0 },
      night: { value: 1 },
      size: { value: 1 },
      cursor: { value: new T.Vector2(-5, -5) },
    },
    vertexShader: `
      attribute vec3 tone;
      attribute vec3 photoColor;
      uniform float time, fade, night, size;
      uniform vec2 cursor;
      varying float alpha;
      varying float vEdge;
      varying vec3 vColor;
      void main() {
        vec3 p = position;
        float s = tone.y;
        float a = 360.0 * s + time * 0.34;
        float f = clamp(fade * (0.55 + s * 1.18), 0.0, 1.0);
        vec2 outwards = vec2(cos(a), sin(a));
        p.xy += outwards * (0.003 + f * f * 3.1);
        p.y += 0.014 * sin(time * 1.55 + p.y * 1.7) + f * (s - 0.35) * 1.85;
        p.z += f * 5.2 * sin(s * 100.0);

        float influence = 1.0 - smoothstep(0.0, 0.52, length(p.xy - cursor));
        p.xy += influence * influence * outwards * 0.25;
        p.z += influence * s * 0.55;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);

        float grain = fract(sin(dot(p.xy + fract(time * 0.07), vec2(12.9898, 78.233))) * 43758.5453);
        float lum = mix(1.0 - tone.x, tone.x, night);
        float shimmer = 0.72 + 0.28 * sin(132.4 * s + time * 1.9);
        alpha = min(1.0, size * size)
          * smoothstep(0.05, 0.88, lum + 0.25 + tone.z * 0.4)
          * shimmer
          * mix(0.84, 1.0, grain)
          * (1.0 - f);

        vEdge = tone.z;
        vec3 darkTone = mix(photoColor * 1.06 + vec3(0.04), vec3(0.95), tone.z * 0.32);
        vec3 lightTone = mix(photoColor * 0.86, vec3(0.06), 0.14 + tone.z * 0.2);
        vColor = mix(lightTone, darkTone, night) + (grain - 0.5) * 0.06;

        gl_PointSize = max(1.1, size * (0.72 + 0.62 * fract(56.31 * s) + 0.26 * tone.z));
      }
    `,
    fragmentShader: `
      varying float alpha;
      varying float vEdge;
      varying vec3 vColor;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float soft = 1.0 - smoothstep(0.32, 0.5, d);
        gl_FragColor = vec4(clamp(vColor + vEdge * 0.04, 0.0, 1.0), alpha * soft);
      }
    `,
  });

  return new T.Points(geom, material);
}
