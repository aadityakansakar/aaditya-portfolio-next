"use client";

import { useEffect, useState } from "react";
import { Moon, Pause, Play, Sun } from "lucide-react";
import { profile } from "@/data/profile";
import { openContactDialog } from "./contact-dialog";

function MotionButton() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setPaused(document.documentElement.dataset.motion === "off");
  }, []);

  function toggle() {
    const next = !paused;
    setPaused(next);
    const root = document.documentElement;
    if (next) {
      root.dataset.motion = "off";
      try {
        localStorage.setItem("ak-motion", "off");
      } catch {}
    } else {
      delete root.dataset.motion;
      try {
        localStorage.removeItem("ak-motion");
      } catch {}
    }
    document.dispatchEvent(new CustomEvent("ak-motion"));
  }

  return (
    <button
      type="button"
      className="motion nav-icon-btn"
      onClick={toggle}
      aria-label={paused ? "Resume motion" : "Pause motion"}
      title={paused ? "Resume animations" : "Reduce motion"}
    >
      {paused ? <Play size={14} /> : <Pause size={14} />}
    </button>
  );
}

function ThemeButton() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme !== "light");
  }, []);

  function toggle() {
    const nextDark = !dark;
    const theme = nextDark ? "dark" : "light";
    setDark(nextDark);
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("ak-theme", theme);
    } catch {}
  }

  return (
    <button
      type="button"
      className="nav-icon-btn"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light theme" : "Dark theme"}
    >
      {dark ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}

export function Navigation() {
  return (
    <header>
      <a href="#top" className="mark">
        {profile.name}
      </a>
      <nav aria-label="Primary links">
        <a href="#projects" className="desktop">
          Projects
        </a>
        <button type="button" onClick={openContactDialog}>
          Email
        </button>
        <a
          href={profile.social.github}
          target="_blank"
          rel="noopener noreferrer"
          className="desktop"
        >
          GitHub
        </a>
        <a
          href={profile.social.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="desktop"
        >
          LinkedIn
        </a>
        <a
          href={profile.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
        <MotionButton />
        <ThemeButton />
      </nav>
    </header>
  );
}
