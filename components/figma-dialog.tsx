"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ExternalLink, MonitorPlay, X } from "lucide-react";
import type { FigmaProject } from "@/data/projects";
import { FigmaIcon } from "./icons";

export function FigmaDialog({
  project,
  onClose,
}: {
  project: FigmaProject | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [liveEmbed, setLiveEmbed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (project) {
      setLiveEmbed(false);
      if (!el.open) el.showModal();
    } else if (el.open) {
      el.close();
    }
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="orbit-card figma-dialog"
      aria-labelledby="figma-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {project && (
        <article>
          <button
            type="button"
            className="dialog-close"
            onClick={onClose}
            aria-label="Close Figma prototype dialog"
          >
            <X />
          </button>
          <small>
            <FigmaIcon size={12} />{" "}
            {project.category} · {project.device}
          </small>
          <h2 id="figma-dialog-title">{project.name}</h2>

          <div className="figma-mode-switch" role="tablist" aria-label="Prototype view mode">
            <button
              type="button"
              role="tab"
              aria-selected={!liveEmbed}
              className={!liveEmbed ? "rate-tab active" : "rate-tab"}
              onClick={() => setLiveEmbed(false)}
            >
              Preview Snapshot
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={liveEmbed}
              className={liveEmbed ? "rate-tab active" : "rate-tab"}
              onClick={() => setLiveEmbed(true)}
            >
              <MonitorPlay size={12} /> Interactive Figma Embed
            </button>
          </div>

          <div className="video-frame figma-stage">
            {liveEmbed ? (
              <>
                <img
                  src={project.previewImage}
                  alt=""
                  className="video-poster"
                />
                <span className="video-poster-badge" aria-hidden="true">
                  Loading Figma Embed…
                </span>
                <iframe
                  src={project.embedUrl}
                  title={project.name}
                  allowFullScreen
                />
              </>
            ) : (
              <img
                src={project.previewImage}
                alt={project.name}
                className="figma-snapshot"
              />
            )}
          </div>

          <p className="video-desc">{project.description}</p>

          <ul className="rate-deliverables">
            {project.highlights.map((item) => (
              <li key={item}>
                <Check size={14} /> {item}
              </li>
            ))}
          </ul>

          <div className="video-actions">
            <a
              href={project.prototypeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary-action"
            >
              Open Live Prototype in Figma <ExternalLink size={14} />
            </a>
            <button
              type="button"
              className="btn-secondary-action"
              onClick={onClose}
            >
              Back to Projects
            </button>
          </div>
        </article>
      )}
    </dialog>
  );
}
