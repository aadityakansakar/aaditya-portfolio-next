"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, X } from "lucide-react";
import {
  bestScore,
  subwayGame,
  type Control,
  type Phase,
} from "./subway";
import "./arcade.css";

export function Arcade({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const score = useRef<HTMLElement>(null);
  const game = useRef<ReturnType<typeof subwayGame> | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [best, setBest] = useState(0);

  useEffect(() => {
    const el = dialog.current!;
    if (!open) {
      if (el.open) el.close();
      return;
    }
    setBest(bestScore());
    el.showModal();
    const instance = subwayGame(
      canvas.current!,
      score.current!,
      setBest,
      setPhase,
    );
    game.current = instance;
    return () => {
      instance.dispose();
      game.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        game.current?.press("left");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        game.current?.press("right");
      } else if (
        e.key === "ArrowUp" ||
        e.key === "w" ||
        e.key === "W" ||
        e.key === " "
      ) {
        e.preventDefault();
        game.current?.press("jump");
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        game.current?.press("roll");
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        game.current?.toggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const keyProps = (control: Control) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      game.current?.press(control);
    },
    onPointerUp: () => game.current?.release(control),
    onPointerCancel: () => game.current?.release(control),
    onPointerLeave: () => game.current?.release(control),
  });

  return (
    <dialog
      ref={dialog}
      className="arcade"
      aria-label="Subway Rush mini-game"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="cabinet">
        <div className="cabinet-bar">
          <span className="brand">AK</span>
          <span
            className="indicator"
            data-running={phase === "running" || undefined}
          />
          <strong>Subway Rush</strong>
          <button
            type="button"
            onClick={() => game.current?.toggle()}
            aria-label={phase === "paused" ? "Resume game" : "Pause game"}
            disabled={phase === "ready" || phase === "over"}
          >
            {phase === "paused" ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <button type="button" onClick={onClose} aria-label="Close game">
            <X size={15} />
          </button>
        </div>

        <div className="well">
          <div className="hud">
            <span>
              SCORE <b ref={score}>0000</b>
            </span>
            <span>
              BEST <b>{String(best).padStart(4, "0")}</b>
            </span>
          </div>
          <canvas
            ref={canvas}
            width={360}
            height={210}
            onPointerDown={(e) => {
              pointerStart.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              if (!pointerStart.current) return;
              const dx = e.clientX - pointerStart.current.x;
              const dy = e.clientY - pointerStart.current.y;
              pointerStart.current = null;
              if (Math.abs(dx) < 16 && Math.abs(dy) < 16) {
                game.current?.press("jump");
                return;
              }
              if (Math.abs(dx) > Math.abs(dy)) {
                game.current?.press(dx > 0 ? "right" : "left");
              } else {
                game.current?.press(dy < 0 ? "jump" : "roll");
              }
            }}
          />
        </div>

        <div className="deck deck-subway">
          <button
            type="button"
            className="arcade-btn"
            {...keyProps("left")}
            aria-label="Move left"
          >
            ←
          </button>
          <button type="button" className="arcade-btn fire" {...keyProps("jump")}>
            JUMP
          </button>
          <button type="button" className="arcade-btn roll" {...keyProps("roll")}>
            ROLL
          </button>
          <button
            type="button"
            className="arcade-btn"
            {...keyProps("right")}
            aria-label="Move right"
          >
            →
          </button>
        </div>

        <p className="note">
          Use Arrow keys / WASD or swipe screen · Dodge trains, jump hurdles, roll beams
        </p>
      </div>
    </dialog>
  );
}
