"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { createPortal } from "react-dom";
import {
  Clapperboard,
  Film,
  Gamepad2,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Palette,
  Scissors,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { profile } from "@/data/profile";
import { openContactDialog } from "../contact-dialog";
import { FigmaIcon } from "../icons";

export type ProjectsTab = "videos" | "thumbnails" | "figma";

export function navigateProjectsTab(tab: ProjectsTab) {
  window.dispatchEvent(
    new CustomEvent("ak:projects-tab", { detail: { tab } }),
  );
}

function YoutubeIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
    </svg>
  );
}

function GithubIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17 4.7 18 5 18 5c.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
}

function LinkedinIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.49 2.49 0 1 1 0 5 2.49 2.49 0 0 1 0-5zM2.7 9.8h4.56V21H2.7V9.8zm7.2 0h4.37v1.53h.06c.61-1.15 2.1-2.36 4.32-2.36 4.62 0 5.47 3.04 5.47 7V21h-4.56v-5.3c0-1.26-.02-2.89-1.76-2.89-1.76 0-2.03 1.38-2.03 2.8V21H9.9V9.8z" />
    </svg>
  );
}

export type Token = {
  name: string;
  hint?: string;
  href?: string;
  targetTab?: ProjectsTab;
  icon?: ComponentType<{ size?: number }>;
  run?: () => void;
};

export const OrbitContext = createContext<{
  id: string;
  layer: HTMLElement | null;
}>({ id: "", layer: null });

export function Orbit({ id, tokens }: { id: string; tokens: Token[] }) {
  const { id: active, layer } = useContext(OrbitContext);
  if (id !== active || !layer) return null;

  return createPortal(
    <>
      {tokens.map((token, i) => {
        const Icon = token.icon;
        const badge = (
          <b className={Icon ? "symbol" : "chip"}>
            {Icon && <Icon size={15} />}
            <em>{token.name}</em>
          </b>
        );
        const hint = token.hint ? <small>{token.hint}</small> : null;
        const phase = { "--phase": `${(360 * i) / tokens.length}deg` } as React.CSSProperties;

        return (
          <span key={token.name} style={phase}>
            {token.href ? (
              <a
                href={token.href}
                onClick={() => token.run?.()}
                target={token.href.startsWith("#") ? undefined : "_blank"}
                rel={token.href.startsWith("#") ? undefined : "noopener noreferrer"}
                aria-label={token.name}
              >
                {badge}
                {hint}
              </a>
            ) : (
              <button
                type="button"
                onClick={token.run}
                aria-label={token.name}
              >
                {badge}
                {hint}
              </button>
            )}
          </span>
        );
      })}
    </>,
    layer,
  );
}

export function ProfileOrbit() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Token | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const inspect = (token: Token) => {
    setSelected(token);
    dialogRef.current?.showModal();
  };

  const introTokens: Token[] = [
    {
      name: "YouTube",
      icon: YoutubeIcon,
      hint: "Watch my edited videos",
      href: "#projects",
      run: () => navigateProjectsTab("videos"),
    },
    {
      name: "Thumbnails",
      icon: ImageIcon,
      hint: "6 Minecraft & gaming cuts",
      href: "#projects",
      run: () => navigateProjectsTab("thumbnails"),
    },
    {
      name: "Games",
      icon: Gamepad2,
      hint: "Play Subway Rush",
      href: "#play",
    },
    {
      name: "Figma UI",
      icon: FigmaIcon,
      hint: "Coca-Cola prototype",
      href: "#projects",
      run: () => navigateProjectsTab("figma"),
    },
    {
      name: "Premiere Pro",
      icon: Clapperboard,
      hint: "Primary editing timeline",
      run: () =>
        inspect({
          name: "Adobe Premiere Pro",
          targetTab: "videos",
          hint: "My daily workstation for multi-track pacing, A-roll/B-roll assembly, color grading, and crisp YouTube master exports.",
        }),
    },
    {
      name: "CapCut",
      icon: Scissors,
      hint: "High-retention Reels & Shorts",
      run: () =>
        inspect({
          name: "CapCut & Reels Pacing",
          targetTab: "videos",
          hint: "Used for rapid vertical hooks, kinetic captions, punch-in zooms, and trend-ready Instagram Reels & YouTube Shorts.",
        }),
    },
  ];

  const logTokens: Token[] = [
    { name: "Premiere Pro", icon: Clapperboard, hint: "YouTube long-form", targetTab: "videos" as const },
    { name: "Final Cut Pro", icon: Film, hint: "Fast timeline assembly", targetTab: "videos" as const },
    { name: "CapCut", icon: Scissors, hint: "Shorts & Reels", targetTab: "videos" as const },
    { name: "Video", icon: Video, hint: "Crisp creator cuts", targetTab: "videos" as const },
    { name: "Photoshop", icon: Palette, hint: "Gaming thumbnails", targetTab: "thumbnails" as const },
    { name: "Figma", icon: Sparkles, hint: "Interactive UI flows", targetTab: "figma" as const },
  ].map((t) => ({
    ...t,
    run: () =>
      inspect({
        name: t.name,
        targetTab: t.targetTab,
        hint: `${t.hint} — part of Aaditya's creative stack across YouTube edits, thumbnails, and UI design.`,
      }),
  }));

  const contactTokens: Token[] = [
    {
      name: "Email",
      icon: Mail,
      hint: profile.email,
      run: openContactDialog,
    },
    {
      name: "WhatsApp",
      icon: MessageCircle,
      hint: profile.whatsappDisplay,
      href: profile.whatsappUrl,
    },
    {
      name: "GitHub",
      icon: GithubIcon,
      hint: "github.com/aadityakansakar",
      href: profile.social.github,
    },
    {
      name: "LinkedIn",
      icon: LinkedinIcon,
      hint: "Connect on LinkedIn",
      href: profile.social.linkedin,
    },
  ];

  return (
    <>
      <Orbit id="top" tokens={introTokens} />
      <Orbit id="log" tokens={logTokens} />
      <Orbit id="contact" tokens={contactTokens} />
      {mounted && (
        <dialog
          ref={dialogRef}
          className="orbit-card"
          onClick={(e) => {
            if (e.target === dialogRef.current) dialogRef.current?.close();
          }}
        >
          <article>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
            >
              <X />
            </button>
            <small>CREATOR STACK</small>
            <h2>{selected?.name}</h2>
            <p>{selected?.hint}</p>
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                dialogRef.current?.close();
                navigateProjectsTab(selected?.targetTab || "videos");
              }}
            >
              Open in Projects <span aria-hidden="true">→</span>
            </a>
          </article>
        </dialog>
      )}
    </>
  );
}
