export type RatePackage = {
  id: string;
  name: string;
  price: string;
  unit: string;
  summary: string;
  turnaround: string;
  deliverables: string[];
};

export const profile = {
  name: "Aaditya Kansakar",
  monogram: "AK",
  headline: "Freelancer & video editor.",
  introSummary:
    "I'm Aaditya, a professional video editor flexible with all platforms, also creating gaming content on YouTube.",
  email: "aadityakansakar@gmail.com",
  whatsapp: "9845167499",
  whatsappDisplay: "+977 9845167499",
  whatsappUrl:
    "https://wa.me/9779845167499?text=Hi%20Aaditya%2C%20I%20saw%20your%20video%20editing%20portfolio%20and%20would%20love%20to%20discuss%20a%20project.",
  social: {
    github: "https://github.com/aadityakansakar",
    linkedin: "https://www.linkedin.com/in/aaditya-codex-85895443a/",
    youtube: "https://www.youtube.com/watch?v=VEAg78icf_o",
  },
  log: {
    title: "My journey",
    introduction:
      "I'm Aaditya, a professional video editor from Nepal. I've worked with clients on both short-form and long-form YouTube videos as well as Instagram Reels.",
    platforms:
      "YouTube Long-Form, YouTube Shorts, Instagram Reels & Gaming Content",
    tools: [
      "Adobe Premiere Pro",
      "Final Cut Pro",
      "Filmora",
      "CapCut",
      "Adobe Photoshop",
      "Affinity",
      "Figma",
    ],
    rates: [
      {
        id: "shorts",
        name: "Shorts & Reels",
        price: "NPR 2,000",
        unit: "per video",
        turnaround: "24 - 48 hrs",
        summary:
          "High-retention vertical cuts tailored for YouTube Shorts and Instagram Reels with tight pacing, hooks, and SFX.",
        deliverables: [
          "Vertical 9:16 framing & hook cut",
          "Dynamic animated captions & sound risers",
          "Up to 2 fast revision rounds",
        ],
      },
      {
        id: "longform",
        name: "Long-Form YouTube",
        price: "NPR 4,000",
        unit: "per video",
        turnaround: "2 - 4 days",
        summary:
          "Complete YouTube storytelling edits covering narrative assembly, B-roll pacing, audio leveling, and clean color grading.",
        deliverables: [
          "Multi-track timeline assembly & pacing",
          "Audio mix, SFX layering & music ducking",
          "1080p/4K master export ready to upload",
        ],
      },
      {
        id: "motion",
        name: "Motion Design & Custom Pack",
        price: "NPR 5,000",
        unit: "per project",
        turnaround: "3 - 5 days",
        summary:
          "Custom kinetic typography, UI callouts, animated explainers, and channel packaging built for standout creator channels.",
        deliverables: [
          "Custom keyframed graphics & callout cards",
          "Branded lower-thirds & scene transitions",
          "Matched thumbnail direction & revisions",
        ],
      },
    ] satisfies RatePackage[],
  },
};

export const siteUrl = new URL("https://aadityakansakarcom.vercel.app");
