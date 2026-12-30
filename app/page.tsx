import { MaintenanceScreen } from "@/components/maintenance-screen";
import { Portfolio } from "@/components/portfolio";
import {
  savedFigmaProjects,
  savedProjects,
  savedThumbnails,
} from "@/data/projects";
import { SITE_UNDER_MAINTENANCE } from "@/lib/maintenance";

export default function Home() {
  if (SITE_UNDER_MAINTENANCE) {
    return <MaintenanceScreen />;
  }

  return (
    <Portfolio
      projects={savedProjects}
      thumbnails={savedThumbnails}
      figmaProjects={savedFigmaProjects}
    />
  );
}
