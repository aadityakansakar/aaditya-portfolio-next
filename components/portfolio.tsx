"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mail, MessageCircle, Sparkles, X } from "lucide-react";
import { profile, type RatePackage } from "@/data/profile";
import type {
  FigmaProject,
  Project,
  ThumbnailWork,
} from "@/data/projects";
import { Tour } from "./stage/tour";
import type { ProjectsTab } from "./stage/orbits";
import { Console } from "./hero";
import { ProjectCatalog, ProjectsExhibit } from "./projects";
import { VideoDialog } from "./video-dialog";
import { ThumbnailDialog } from "./thumbnail-dialog";
import { FigmaDialog } from "./figma-dialog";
import { ContactDialog, openContactDialog } from "./contact-dialog";

export function Portfolio({
  projects,
  thumbnails,
  figmaProjects,
}: {
  projects: Project[];
  thumbnails: ThumbnailWork[];
  figmaProjects: FigmaProject[];
}) {
  const [projectsTab, setProjectsTab] = useState<ProjectsTab>("videos");
  const [activeVideo, setActiveVideo] = useState<Project | null>(null);
  const [activeThumbnailIdx, setActiveThumbnailIdx] = useState<number | null>(
    null,
  );
  const [activeFigma, setActiveFigma] = useState<FigmaProject | null>(null);
  const [selectedRate, setSelectedRate] = useState<RatePackage | null>(null);
  const rateDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onSwitch = (e: Event) => {
      const next = (e as CustomEvent<{ tab?: ProjectsTab }>).detail?.tab;
      if (next) setProjectsTab(next);
    };
    window.addEventListener("ak:projects-tab", onSwitch);
    return () => window.removeEventListener("ak:projects-tab", onSwitch);
  }, []);

  function openRate(pkg: RatePackage) {
    setSelectedRate(pkg);
    rateDialog.current?.showModal();
  }

  return (
    <Tour>
      <section id="top" className="chapter">
        <div className="copy">
          <h1>{profile.headline}</h1>
          <p>{profile.introSummary}</p>
        </div>
        <aside>
          <dl className="facts">
            <div>
              <dt>Focus</dt>
              <dd>YouTube, Shorts, Thumbnails &amp; Figma UI</dd>
            </div>
            <div>
              <dt>Suites</dt>
              <dd>Premiere Pro, Photoshop, CapCut &amp; Figma</dd>
            </div>
            <div>
              <dt>Base</dt>
              <dd>Nepal · Open worldwide</dd>
            </div>
          </dl>
          <a href="#projects" className="action">
            Explore projects <span aria-hidden="true">↗</span>
          </a>
        </aside>
        <a className="next" href="#log">
          My journey →
        </a>
      </section>

      <section id="log" className="chapter">
        <div className="copy">
          <h2>{profile.log.title}</h2>
          <p>{profile.log.introduction}</p>
          <button
            type="button"
            className="action"
            onClick={() => openRate(profile.log.rates[0])}
          >
            View Rate Card <span aria-hidden="true">↗</span>
          </button>
        </div>
        <aside>
          <div className="skills">
            <div>
              <h3>Video Suites</h3>
              <ul>
                <li>Adobe Premiere Pro</li>
                <li>Final Cut Pro</li>
                <li>Filmora</li>
                <li>CapCut</li>
              </ul>
            </div>
            <div>
              <h3>Design &amp; UI</h3>
              <ul>
                <li>Adobe Photoshop</li>
                <li>Affinity</li>
                <li>Figma</li>
              </ul>
            </div>
            <div className="rates-block">
              <h3>Rate Card</h3>
              <div className="rate-pills">
                {profile.log.rates.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    className="rate-pill"
                    onClick={() => openRate(pkg)}
                  >
                    <span>{pkg.name}</span>
                    <b>{pkg.price}</b>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
        <a className="next" href="#projects">
          Projects →
        </a>
      </section>

      <section id="projects" className="chapter">
        <div className="copy">
          <h2>Projects</h2>
          <p>
            YouTube video cuts, Minecraft gaming thumbnails, and interactive
            Figma UI concepts. Switch tabs to inspect each craft.
          </p>
        </div>
        <ProjectsExhibit
          tab={projectsTab}
          onTabChange={setProjectsTab}
          projects={projects}
          thumbnails={thumbnails}
          figmaProjects={figmaProjects}
          onSelectVideo={setActiveVideo}
          onSelectThumbnail={setActiveThumbnailIdx}
          onSelectFigma={setActiveFigma}
        />
        <aside>
          <ProjectCatalog
            tab={projectsTab}
            onTabChange={setProjectsTab}
            projects={projects}
            thumbnails={thumbnails}
            figmaProjects={figmaProjects}
            onSelectVideo={setActiveVideo}
            onSelectThumbnail={setActiveThumbnailIdx}
            onSelectFigma={setActiveFigma}
          />
        </aside>
        <a className="next" href="#play">
          Play →
        </a>
      </section>

      <section id="play" className="chapter">
        <div className="copy">
          <h2>Take a break</h2>
          <p>
            Dodge incoming trains, jump barriers, and roll under beams in Subway
            Rush — running live inside this retro handheld console.
          </p>
        </div>
        <div className="exhibit">
          <Console
            onViewProjects={() => {
              document
                .getElementById("projects")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          />
        </div>
        <aside>
          <h3>Controls</h3>
          <dl className="facts">
            <div>
              <dt>Lanes</dt>
              <dd>← / → or A / D or Swipe</dd>
            </div>
            <div>
              <dt>Action</dt>
              <dd>↑ / Space Jump · ↓ Roll</dd>
            </div>
            <div>
              <dt>Deck</dt>
              <dd>Press Play to start run</dd>
            </div>
          </dl>
        </aside>
        <a className="next" href="#contact">
          Contact →
        </a>
      </section>

      <section id="contact" className="chapter">
        <div className="copy">
          <h2>Let&apos;s work together</h2>
          <p>
            Available for YouTube channels, thumbnails, Figma UI prototypes, and
            Shorts/Reels packages. Message directly on WhatsApp or email.
          </p>
          <div className="contact-inline">
            <button
              type="button"
              className="contact-chip primary"
              onClick={openContactDialog}
            >
              <Mail size={14} /> Email
            </button>
            <a
              className="contact-chip whatsapp"
              href={profile.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={14} /> WhatsApp
            </a>
            <a
              className="contact-chip"
              href={profile.social.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>
            <a
              className="contact-chip"
              href={profile.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn ↗
            </a>
            <a href="#top" className="contact-top-link">
              Back to top ↑
            </a>
          </div>
        </div>
        <aside>
          <div className="contact-links">
            <button
              type="button"
              className="action contact-primary"
              onClick={openContactDialog}
            >
              <Mail size={15} /> {profile.email} <span aria-hidden="true">↗</span>
            </button>
            <a
              className="action contact-whatsapp"
              href={profile.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={15} /> WhatsApp ({profile.whatsappDisplay}){" "}
              <span aria-hidden="true">↗</span>
            </a>
            <a
              className="action"
              href={profile.social.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
            <a
              className="action"
              href={profile.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
          </div>
        </aside>
        <a className="next" href="#top">
          Back to top ↑
        </a>
      </section>

      <dialog
        ref={rateDialog}
        className="orbit-card rate-dialog"
        aria-labelledby="rate-dialog-title"
        onClick={(e) => {
          if (e.target === rateDialog.current) rateDialog.current?.close();
        }}
      >
        {selectedRate && (
          <article>
            <button
              type="button"
              className="dialog-close"
              onClick={() => rateDialog.current?.close()}
              aria-label="Close rate card"
            >
              <X />
            </button>
            <small>
              <Sparkles size={12} style={{ display: "inline", verticalAlign: "-1px" }} />{" "}
              TRANSPARENT PRICING · {selectedRate.turnaround}
            </small>
            <h2 id="rate-dialog-title">{selectedRate.name}</h2>
            <div className="rate-price-row">
              <strong>{selectedRate.price}</strong>
              <span>{selectedRate.unit}</span>
            </div>
            <div className="rate-tabs">
              {profile.log.rates.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={r.id === selectedRate.id ? "rate-tab active" : "rate-tab"}
                  onClick={() => setSelectedRate(r)}
                >
                  {r.name}
                </button>
              ))}
            </div>
            <p className="rate-summary">{selectedRate.summary}</p>
            <ul className="rate-deliverables">
              {selectedRate.deliverables.map((item) => (
                <li key={item}>
                  <Check size={14} /> {item}
                </li>
              ))}
            </ul>
            <div className="rate-actions">
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => {
                  rateDialog.current?.close();
                  openContactDialog();
                }}
              >
                <Mail size={14} /> Book via Email
              </button>
              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-action"
              >
                <MessageCircle size={14} /> Book on WhatsApp
              </a>
            </div>
          </article>
        )}
      </dialog>

      <VideoDialog
        project={activeVideo}
        onClose={() => setActiveVideo(null)}
      />
      <ThumbnailDialog
        thumbnails={thumbnails}
        activeIndex={activeThumbnailIdx}
        onSelectIndex={setActiveThumbnailIdx}
        onClose={() => setActiveThumbnailIdx(null)}
      />
      <FigmaDialog
        project={activeFigma}
        onClose={() => setActiveFigma(null)}
      />
      <ContactDialog />
    </Tour>
  );
}
