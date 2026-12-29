"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Clapperboard, Film, Gamepad2, Sparkles, X } from "lucide-react";
import { Orbit, type Token } from "./stage/orbits";
import { motionReduced, watchMotion } from "./motion";
import type { Key } from "./device/display";

const Arcade = dynamic(
  () => import("./device/arcade").then((m) => m.Arcade),
  { ssr: false },
);

const playTokens: Token[] = [
  { name: "Subway Rush", icon: Gamepad2, hint: "3-lane runner inside console" },
  { name: "60fps Gaming", icon: Sparkles, hint: "Gameplay pacing & cuts" },
  { name: "Premiere Pro", icon: Clapperboard, hint: "Primary NLE editing suite" },
  { name: "CapCut", icon: Film, hint: "Snappy Shorts & Reels motion" },
];

export function Console({ onViewProjects }: { onViewProjects: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const buildBtn = useRef<HTMLButtonElement>(null);
  const playBtn = useRef<HTMLButtonElement>(null);
  const infoDialog = useRef<HTMLDialogElement>(null);

  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);
  const deviceRef = useRef<{
    point: (dx: number, dy: number) => void;
    select: (key: Key | null) => void;
    setPlaying: (value: boolean) => void;
    activate: (key: Key) => void;
    dispose: () => void;
  } | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const left = buildBtn.current!;
    const right = playBtn.current!;
    let dead = false;
    let dispose: (() => void) | undefined;

    const mountDevice = () => {
      import("./device/model").then(({ createDevice }) => {
        if (dead) return;
        const dev = createDevice(el, left, right);
        deviceRef.current = dev;
        dispose = dev.dispose;
      });
    };

    if (!motionReduced()) mountDevice();

    const unwatch = watchMotion(() => {
      if (motionReduced()) {
        dispose?.();
        dispose = undefined;
        deviceRef.current = null;
        delete el.dataset.ready;
      } else if (!dispose && !dead) {
        mountDevice();
      }
    });

    return () => {
      dead = true;
      unwatch();
      dispose?.();
      deviceRef.current = null;
    };
  }, []);

  useEffect(() => {
    deviceRef.current?.setPlaying(arcadeOpen);
  }, [arcadeOpen]);

  return (
    <>
      <Orbit
        id="play"
        tokens={playTokens.map((t) => ({
          ...t,
          run: () => {
            if (t.name === "Subway Rush") {
              setArcadeOpen(true);
            } else {
              setSelectedToken(t);
              infoDialog.current?.showModal();
            }
          },
        }))}
      />

      <dialog
        ref={infoDialog}
        className="orbit-card"
        onClick={(e) => {
          if (e.target === infoDialog.current) infoDialog.current?.close();
        }}
      >
        <article>
          <button
            type="button"
            onClick={() => infoDialog.current?.close()}
            aria-label="Close"
          >
            <X />
          </button>
          <small>CREATOR &amp; GAMING</small>
          <h2>{selectedToken?.name}</h2>
          <p>
            {selectedToken?.hint}. Built around tight timing, sound design, and
            playful interactive storytelling.
          </p>
          <button
            type="button"
            className="action"
            onClick={() => {
              infoDialog.current?.close();
              setArcadeOpen(true);
            }}
          >
            Launch Subway Rush <span aria-hidden="true">↗</span>
          </button>
        </article>
      </dialog>

      <div
        className="console"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const dx = ((e.clientX - r.left) / r.width) * 2 - 1;
          const dy = ((e.clientY - r.top) / r.height) * 2 - 1;
          deviceRef.current?.point(dx, dy);
        }}
        onPointerLeave={() => {
          deviceRef.current?.point(0, 0);
          deviceRef.current?.select(null);
        }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        <Image
          src="/images/device.webp"
          alt="Handheld console preview"
          width={800}
          height={800}
          className="poster"
        />
        <button
          ref={buildBtn}
          type="button"
          className="key build"
          aria-label="View edited video projects"
          onPointerEnter={() => deviceRef.current?.select("projects")}
          onPointerLeave={() => deviceRef.current?.select(null)}
          onClick={() => {
            deviceRef.current?.activate("projects");
            window.setTimeout(onViewProjects, 240);
          }}
        >
          <span className="hit" />
        </button>
        <button
          ref={playBtn}
          type="button"
          className="key play"
          aria-label="Play Subway Rush"
          onPointerEnter={() => deviceRef.current?.select("game")}
          onPointerLeave={() => deviceRef.current?.select(null)}
          onClick={() => {
            deviceRef.current?.activate("game");
            window.setTimeout(() => setArcadeOpen(true), 240);
          }}
        >
          <span className="hit" />
        </button>
      </div>

      <Arcade open={arcadeOpen} onClose={() => setArcadeOpen(false)} />
    </>
  );
}
