export type Project = {
  id: string;
  youtubeId: string;
  start?: number;
  aspect: "16:9" | "9:16";
  name: string;
  videoTitle: string;
  category: string;
  software: string;
  description: string;
  url: string;
  embedUrl: string;
  thumbnail: string;
};

export type ThumbnailWork = {
  id: string;
  title: string;
  game: string;
  software: string;
  src: string;
  summary: string;
};

export type FigmaProject = {
  id: string;
  name: string;
  category: string;
  software: string;
  device: string;
  previewImage: string;
  prototypeUrl: string;
  embedUrl: string;
  description: string;
  highlights: string[];
};

function makeEmbedUrl(youtubeId: string, start = 0): string {
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (start > 0) params.set("start", String(start));
  return `https://www.youtube.com/embed/${youtubeId}?${params.toString()}`;
}

export const savedProjects: Project[] = [
  {
    id: "swag-longform",
    youtubeId: "VEAg78icf_o",
    start: 85,
    aspect: "16:9",
    name: "Google Swag — Tech Edit",
    videoTitle: "Fastest Way to Get FREE Google Swag — Legit Hacks!",
    category: "YouTube Long-Form",
    software: "Premiere Pro",
    description:
      "Fast-paced YouTube breakdown with sharp jump cuts, motion callouts, B-roll timing, and clean voice-first sound mixing.",
    url: "https://www.youtube.com/watch?v=VEAg78icf_o&t=85s",
    embedUrl: makeEmbedUrl("VEAg78icf_o", 85),
    thumbnail: "https://i.ytimg.com/vi/VEAg78icf_o/hqdefault.jpg",
  },
  {
    id: "ai-games-doc",
    youtubeId: "DjdkjrqswZA",
    start: 0,
    aspect: "16:9",
    name: "AI Game Builder — Showcase",
    videoTitle: "I Built an AI That Can Make Games",
    category: "YouTube & Gaming",
    software: "Final Cut Pro",
    description:
      "Story-driven gaming and AI devlog cut balancing live screen captures, pacing shifts, and layered SFX cues.",
    url: "https://www.youtube.com/watch?v=DjdkjrqswZA",
    embedUrl: makeEmbedUrl("DjdkjrqswZA"),
    thumbnail: "https://i.ytimg.com/vi/DjdkjrqswZA/hqdefault.jpg",
  },
  {
    id: "local-llm-short",
    youtubeId: "V5LTle0LMzo",
    start: 0,
    aspect: "9:16",
    name: "Local AI — Vertical Short",
    videoTitle: "Stop using local modal #ai #localmodal #llm #openai",
    category: "YouTube Shorts",
    software: "CapCut",
    description:
      "Vertical AI Short paced for mobile retention with kinetic subtitles, punch-in zooms, and crisp whip accents.",
    url: "https://www.youtube.com/shorts/V5LTle0LMzo",
    embedUrl: makeEmbedUrl("V5LTle0LMzo"),
    thumbnail: "https://i.ytimg.com/vi/V5LTle0LMzo/hqdefault.jpg",
  },
  {
    id: "win-mac-short",
    youtubeId: "-2uFNOvKtig",
    start: 0,
    aspect: "9:16",
    name: "Windows vs MacBook — Reel",
    videoTitle: "windows vs macbook #shorts",
    category: "Shorts & Reels",
    software: "Filmora",
    description:
      "Snappy hardware comparison Short/Reel cut with side-by-side pacing, beat-matched switches, and crisp graphic hits.",
    url: "https://www.youtube.com/shorts/-2uFNOvKtig",
    embedUrl: makeEmbedUrl("-2uFNOvKtig"),
    thumbnail: "https://i.ytimg.com/vi/-2uFNOvKtig/hqdefault.jpg",
  },
];

export const savedThumbnails: ThumbnailWork[] = [
  {
    id: "overpowered-elytra",
    title: "OVERPOWERD — Elytra Rush",
    game: "Minecraft Gaming",
    software: "Photoshop",
    src: "/images/thumbnails/thumb-01.jpg",
    summary:
      "Golden-hour desert depth lighting, enchanted loot pile composition, glowing rim separation, and bold arched display lettering.",
  },
  {
    id: "hardcore-ep1",
    title: "Minecraft Hardcore — EP 1",
    game: "Minecraft Hardcore",
    software: "Photoshop",
    src: "/images/thumbnails/thumb-02.jpg",
    summary:
      "Dynamic wide-angle sky chase framing surrounded by phantoms and mobs with layered Hardcore title badge lockup.",
  },
  {
    id: "warden-weak",
    title: "Warden Is Weak?",
    game: "Minecraft Boss Guide",
    software: "Photoshop",
    src: "/images/thumbnails/thumb-03.jpg",
    summary:
      "High-contrast clean studio cutout using sculk cyan edge glow and bold blocky contrast typography for instant click readability.",
  },
  {
    id: "unlimited-gold",
    title: "Unlimited Gold! AFK Farm",
    game: "Minecraft Farm Tutorial",
    software: "Photoshop",
    src: "/images/thumbnails/thumb-04.jpg",
    summary:
      "Multi-layered nether farm backdrop paired with full gold chest proof and warm metallic rim highlights.",
  },
  {
    id: "immortal-wither",
    title: "Immortal Boss Showdown",
    game: "Minecraft Action",
    software: "Photoshop",
    src: "/images/thumbnails/thumb-05.jpg",
    summary:
      "Dramatic over-the-shoulder perspective facing the three-headed Wither Storm boss with purple beam compositing.",
  },
  {
    id: "guardian-kill",
    title: "Best Way To Kill — Guardian",
    game: "Minecraft Guide",
    software: "Photoshop",
    src: "/images/thumbnails/thumb-06.jpg",
    summary:
      "Centered ocean guardian subject framed by crystal and sponge utility callouts over glowing lava atmosphere.",
  },
];

const cocaColaProtoUrl =
  "https://www.figma.com/proto/U65kYz70jpmTSLGyKwsvzv/Untitled?node-id=1-2&starting-point-node-id=1%3A2";

export const savedFigmaProjects: FigmaProject[] = [
  {
    id: "coca-cola-ui",
    name: "Coca-Cola Interactive Concept",
    category: "Figma UI Prototype",
    software: "Figma",
    device: "MacBook Pro 16″",
    previewImage: "/images/figma-coca-cola.png",
    prototypeUrl: cocaColaProtoUrl,
    embedUrl:
      "https://www.figma.com/embed?embed_host=share&url=" +
      encodeURIComponent(cocaColaProtoUrl),
    description:
      "Interactive desktop product showcase designed in Figma featuring flavor switcher controls, product selector cards with star ratings, and bold promo callouts.",
    highlights: [
      "Interactive ▲ / ▼ drink variant switcher",
      "Regular Coke & Diet Coke product cards ($4.00 / $5.00)",
      "Dark indigo product stage built for MacBook Pro 16″",
    ],
  },
];
