"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Layers, X } from "lucide-react";
import type { ThumbnailWork } from "@/data/projects";

export function ThumbnailDialog({
  thumbnails,
  activeIndex,
  onSelectIndex,
  onClose,
}: {
  thumbnails: ThumbnailWork[];
  activeIndex: number | null;
  onSelectIndex: (index: number | null) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const current =
    activeIndex !== null && activeIndex >= 0 && activeIndex < thumbnails.length
      ? thumbnails[activeIndex]
      : null;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (current) {
      if (!el.open) el.showModal();
    } else if (el.open) {
      el.close();
    }
  }, [current]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        onSelectIndex((activeIndex + 1) % thumbnails.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onSelectIndex((activeIndex - 1 + thumbnails.length) % thumbnails.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, thumbnails.length, onSelectIndex]);

  return (
    <dialog
      ref={ref}
      className="orbit-card thumbnail-dialog"
      aria-labelledby="thumb-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {current && activeIndex !== null && (
        <article>
          <button
            type="button"
            className="dialog-close"
            onClick={onClose}
            aria-label="Close thumbnail inspector"
          >
            <X />
          </button>
          <small>
            <Layers size={12} style={{ display: "inline", verticalAlign: "-1px" }} />{" "}
            {current.game} · {current.software} ·{" "}
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(thumbnails.length).padStart(2, "0")}
          </small>
          <h2 id="thumb-dialog-title">{current.title}</h2>

          <div className="thumb-viewer">
            <img src={current.src} alt={current.title} />
            <button
              type="button"
              className="thumb-nav prev"
              aria-label="Previous thumbnail"
              onClick={() =>
                onSelectIndex(
                  (activeIndex - 1 + thumbnails.length) % thumbnails.length,
                )
              }
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="thumb-nav next"
              aria-label="Next thumbnail"
              onClick={() =>
                onSelectIndex((activeIndex + 1) % thumbnails.length)
              }
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <p className="video-desc">{current.summary}</p>

          <div className="thumb-dots" role="tablist" aria-label="Choose thumbnail">
            {thumbnails.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={idx === activeIndex ? "thumb-dot active" : "thumb-dot"}
                onClick={() => onSelectIndex(idx)}
                aria-label={item.title}
              >
                <img src={item.src} alt="" />
              </button>
            ))}
          </div>
        </article>
      )}
    </dialog>
  );
}
