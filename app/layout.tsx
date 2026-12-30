import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import { profile, siteUrl } from "@/data/profile";
import { SITE_UNDER_MAINTENANCE } from "@/lib/maintenance";
import "./globals.css";
import "./showcase.css";
import "./tour.css";

const description =
  "Portfolio of Aaditya Kansakar — freelance video editor and gaming creator from Nepal crafting high-retention YouTube long-form edits, Shorts, and Instagram Reels.";

export const metadata: Metadata = SITE_UNDER_MAINTENANCE
  ? {
      metadataBase: siteUrl,
      title: "Under Maintenance",
      description: "This site is currently under maintenance.",
      robots: { index: false, follow: false },
      icons: {
        icon: [
          { url: "/favicon.ico", sizes: "48x48" },
          { url: "/icon.svg", type: "image/svg+xml" },
          { url: "/icon.png", type: "image/png", sizes: "512x512" },
        ],
        apple: "/apple-icon.png",
      },
    }
  : {
      metadataBase: siteUrl,
      title: {
        default: `${profile.name} — Video Editor & Gaming Creator`,
        template: `%s — ${profile.name}`,
      },
      description,
      keywords: [
        profile.name,
        "video editor Nepal",
        "YouTube video editor",
        "Instagram Reels editor",
        "Shorts editor",
        "gaming content creator",
        "Premiere Pro",
        "Final Cut Pro",
      ],
      authors: [{ name: profile.name, url: siteUrl.href }],
      creator: profile.name,
      openGraph: {
        type: "website",
        url: siteUrl.href,
        title: `${profile.name} — Video Editor`,
        description,
        siteName: profile.name,
      },
      twitter: {
        card: "summary",
        title: `${profile.name} — Video Editor`,
        description,
      },
      icons: {
        icon: [
          { url: "/favicon.ico", sizes: "48x48" },
          { url: "/icon.svg", type: "image/svg+xml" },
          { url: "/icon.png", type: "image/png", sizes: "512x512" },
        ],
        apple: "/apple-icon.png",
      },
    };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var s=localStorage.getItem('ak-theme'),d=document.documentElement;d.dataset.theme=s==='light'||s==='dark'?s:'dark';var m=localStorage.getItem('ak-motion');if(m==='off')d.dataset.motion='off';}catch(e){}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
