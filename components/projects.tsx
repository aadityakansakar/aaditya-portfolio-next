"use client";

import { useState } from "react";
import {
  Clapperboard,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Play,
  Scissors,
  Sparkles,
} from "lucide-react";
import { FigmaIcon } from "./icons";
import type {
  FigmaProject,
  Project,
  ThumbnailWork,
} from "@/data/projects";
import type { ProjectsTab } from "./stage/orbits";
import { Collection } from "./stage/tour";
import "./projects.css";

const drawerFilters = [
  "All",
  "Videos",
  "Thumbnails",
  "Figma UI",
] as const;

export function ProjectsExhibit({
  tab,
  onTabChange,
  projects,
  thumbnails,
  figmaProjects,
  onSelectVideo,
  onSelectThumbnail,
  onSelectFigma,
}: {
  tab: ProjectsTab;
  onTabChange: (next: ProjectsTab) => void;
  projects: Project[];
  thumbnails: ThumbnailWork[];
  figmaProjects: FigmaProject[];
  onSelectVideo: (project: Project) => void;
  onSelectThumbnail: (index: number) => void;
  onSelectFigma: (project: FigmaProject) => void;
}) {
  const figma = figmaProjects[0];

  return (
    <div className="exhibit projects-exhibit" data-tab={tab}>
      <div className="exhibit-tabs" role="tablist" aria-label="Showcase category">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "videos"}
          className={tab === "videos" ? "exhibit-tab active" : "exhibit-tab"}
          onClick={() => onTabChange("videos")}
        >
          <Clapperboard size={12} /> Videos ({projects.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "thumbnails"}
          className={tab === "thumbnails" ? "exhibit-tab active" : "exhibit-tab"}
          onClick={() => onTabChange("thumbnails")}
        >
          <ImageIcon size={12} /> Thumbnails ({thumbnails.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "figma"}
          className={tab === "figma" ? "exhibit-tab active" : "exhibit-tab"}
          onClick={() => onTabChange("figma")}
        >
          <FigmaIcon size={12} /> Figma UI ({figmaProjects.length})
        </button>
      </div>

      {tab === "videos" && (
        <div className="project-grid" role="list" aria-label="Edited video showcase">
          {projects.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              role="listitem"
              className="project-card"
              onClick={() => onSelectVideo(p)}
            >
              <span className="thumb-wrap">
                <img src={p.thumbnail} alt={p.videoTitle} loading="eager" />
                <span className="play-pill" aria-hidden="true">
                  <Play size={13} fill="currentColor" /> Play
                </span>
                <span className="aspect-tag">{p.aspect}</span>
              </span>
              <span className="card-meta">
                <small>
                  0{idx + 1} · {p.software}
                </small>
                <strong>{p.name}</strong>
              </span>
            </button>
          ))}
        </div>
      )}

      {tab === "thumbnails" && (
        <div className="thumb-grid" role="list" aria-label="Gaming thumbnail showcase">
          {thumbnails.map((thumb, idx) => (
            <button
              key={thumb.id}
              type="button"
              role="listitem"
              className="project-card thumb-card"
              onClick={() => onSelectThumbnail(idx)}
            >
              <span className="thumb-wrap">
                <img src={thumb.src} alt={thumb.title} loading="eager" />
                <span className="play-pill thumb-pill" aria-hidden="true">
                  <Sparkles size={11} /> View
                </span>
              </span>
              <span className="card-meta">
                <small>
                  0{idx + 1} · {thumb.software}
                </small>
                <strong>{thumb.title}</strong>
              </span>
            </button>
          ))}
        </div>
      )}

      {tab === "figma" && figma && (
        <div className="figma-showcase">
          <button
            type="button"
            className="project-card figma-feature-card"
            onClick={() => onSelectFigma(figma)}
          >
            <span className="thumb-wrap figma-thumb-wrap">
              <img src={figma.previewImage} alt={figma.name} loading="eager" />
              <span className="aspect-tag">{figma.device}</span>
              <span className="play-pill" aria-hidden="true">
                <FigmaIcon size={12} /> Inspect Prototype
              </span>
            </span>
            <span className="card-meta">
              <small>
                {figma.category} · Interactive Beverage Concept
              </small>
              <strong>{figma.name}</strong>
            </span>
          </button>
          <a
            href={figma.prototypeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="figma-quick-open"
          >
            Open Live Figma Flow <ExternalLink size={12} />
          </a>
        </div>
      )}
    </div>
  );
}

export function ProjectCatalog({
  tab,
  onTabChange,
  projects,
  thumbnails,
  figmaProjects,
  onSelectVideo,
  onSelectThumbnail,
  onSelectFigma,
}: {
  tab: ProjectsTab;
  onTabChange: (next: ProjectsTab) => void;
  projects: Project[];
  thumbnails: ThumbnailWork[];
  figmaProjects: FigmaProject[];
  onSelectVideo: (project: Project) => void;
  onSelectThumbnail: (index: number) => void;
  onSelectFigma: (project: FigmaProject) => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filter, setFilter] =
    useState<(typeof drawerFilters)[number]>("All");

  const showVideos = filter === "All" || filter === "Videos";
  const showThumbnails = filter === "All" || filter === "Thumbnails";
  const showFigma = filter === "All" || filter === "Figma UI";
  const figma = figmaProjects[0];

  return (
    <>
      <h3>Selected work</h3>
      {projects.map((p) => (
        <button
          key={p.id}
          type="button"
          className="project-line"
          onClick={() => onSelectVideo(p)}
        >
          <span>{p.name}</span>
          <em>{p.category}</em>
          <span className="line-play" aria-hidden="true">
            ▶
          </span>
        </button>
      ))}

      <button
        type="button"
        className={
          tab === "thumbnails"
            ? "project-line spotlight active-line"
            : "project-line spotlight"
        }
        onClick={() => {
          onTabChange("thumbnails");
          onSelectThumbnail(0);
        }}
      >
        <span>Minecraft Thumbnails</span>
        <em>{thumbnails.length} Photoshop designs</em>
        <span className="line-play" aria-hidden="true">
          <ImageIcon size={13} />
        </span>
      </button>

      {figma && (
        <button
          type="button"
          className={
            tab === "figma"
              ? "project-line spotlight active-line"
              : "project-line spotlight"
          }
          onClick={() => {
            onTabChange("figma");
            onSelectFigma(figma);
          }}
        >
          <span>{figma.name}</span>
          <em>Figma Prototype</em>
          <span className="line-play" aria-hidden="true">
            <FigmaIcon size={13} />
          </span>
        </button>
      )}

      <Collection
        label="Explore all projects"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <div className="shelf-head">
          <div>
            <h2>Creative Portfolio Archive</h2>
            <p className="intro">
              {projects.length} edited YouTube videos, {thumbnails.length}{" "}
              Minecraft thumbnails, and {figmaProjects.length} interactive Figma
              prototype — click any card to inspect.
            </p>
          </div>
          <div
            className="filter-tabs"
            role="tablist"
            aria-label="Filter creative archive"
          >
            {drawerFilters.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={filter === item}
                className={filter === item ? "tab active" : "tab"}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <ul className="carts">
          {showVideos &&
            projects.map((p, idx) => (
              <li key={p.id} className="cart">
                <button
                  type="button"
                  className="shell cart-trigger"
                  onClick={() => {
                    setDrawerOpen(false);
                    onSelectVideo(p);
                  }}
                >
                  <span className="grip" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="well">
                    <span className="sticker">
                      <span className="cart-top">
                        <span>AK / 0{idx + 1}</span>
                        <span>{p.aspect}</span>
                      </span>
                      <span className="cart-art">
                        <img src={p.thumbnail} alt={p.videoTitle} />
                        <span className="cart-play" aria-hidden="true">
                          <Play size={18} fill="currentColor" />
                        </span>
                      </span>
                      <span className="cart-title">
                        <strong>{p.name}</strong>
                        <small>{p.software}</small>
                      </span>
                    </span>
                  </span>
                  <span className="label">
                    <b>{p.category}</b>
                    <p>{p.description}</p>
                  </span>
                </button>
              </li>
            ))}

          {showThumbnails &&
            thumbnails.map((thumb, idx) => (
              <li key={thumb.id} className="cart">
                <button
                  type="button"
                  className="shell cart-trigger"
                  onClick={() => {
                    setDrawerOpen(false);
                    onTabChange("thumbnails");
                    onSelectThumbnail(idx);
                  }}
                >
                  <span className="grip" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="well">
                    <span className="sticker">
                      <span className="cart-top">
                        <span>TH / 0{idx + 1}</span>
                        <span>16:9</span>
                      </span>
                      <span className="cart-art">
                        <img src={thumb.src} alt={thumb.title} />
                        <span className="cart-play" aria-hidden="true">
                          <Film size={16} />
                        </span>
                      </span>
                      <span className="cart-title">
                        <strong>{thumb.title}</strong>
                        <small>{thumb.software}</small>
                      </span>
                    </span>
                  </span>
                  <span className="label">
                    <b>{thumb.game}</b>
                    <p>{thumb.summary}</p>
                  </span>
                </button>
              </li>
            ))}

          {showFigma &&
            figmaProjects.map((fp, idx) => (
              <li key={fp.id} className="cart">
                <button
                  type="button"
                  className="shell cart-trigger"
                  onClick={() => {
                    setDrawerOpen(false);
                    onTabChange("figma");
                    onSelectFigma(fp);
                  }}
                >
                  <span className="grip" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="well">
                    <span className="sticker">
                      <span className="cart-top">
                        <span>FG / 0{idx + 1}</span>
                        <span>UI FLOW</span>
                      </span>
                      <span className="cart-art">
                        <img src={fp.previewImage} alt={fp.name} />
                        <span className="cart-play" aria-hidden="true">
                          <Scissors size={16} />
                        </span>
                      </span>
                      <span className="cart-title">
                        <strong>{fp.name}</strong>
                        <small>{fp.software}</small>
                      </span>
                    </span>
                  </span>
                  <span className="label">
                    <b>{fp.category}</b>
                    <p>{fp.description}</p>
                  </span>
                </button>
              </li>
            ))}
        </ul>
      </Collection>
    </>
  );
}
