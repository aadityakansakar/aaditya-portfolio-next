import { Portfolio } from "@/components/portfolio";
import {
  savedFigmaProjects,
  savedProjects,
  savedThumbnails,
} from "@/data/projects";

export default function Home() {
  return (
    <Portfolio
      projects={savedProjects}
      thumbnails={savedThumbnails}
      figmaProjects={savedFigmaProjects}
    />
  );
}
