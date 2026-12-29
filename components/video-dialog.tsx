"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, Play, X } from "lucide-react";
import type { Project } from "@/data/projects";

export function VideoDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (project) {
      if (!el.open) el.showModal();
    } else if (el.open) {
      el.close();
    }
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="orbit-card video-dialog"
      aria-labelledby="video-dialog-title"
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
            aria-label="Close video player"
          >
            <X />
          </button>
          <small>
            {project.category} · {project.software} · {project.aspect}
          </small>
          <h2 id="video-dialog-title">{project.name}</h2>
          <p className="video-subtitle">{project.videoTitle}</p>

          <div
            className="video-frame"
            data-aspect={project.aspect}
          >
            <img
              src={project.thumbnail}
              alt={project.videoTitle}
              className="video-poster"
            />
            <span className="video-poster-badge" aria-hidden="true">
              <Play size={16} /> Loading player…
            </span>
            <iframe
              key={project.id}
              src={project.embedUrl}
              title={project.videoTitle}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <p className="video-desc">{project.description}</p>

          <div className="video-actions">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary-action"
            >
              Watch on YouTube <ExternalLink size={14} />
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
