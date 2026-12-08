import React from "react";
import { ArrowUpRight, Github, Layers } from "lucide-react";
import ScrollTextReveal from "@/components/scroll/ScrollTextReveal";
import ProjectCardFrame from "./ProjectCardFrame";
import ProjectVisual from "./ProjectVisuals";
import {
  projects,
  projectsSectionCopy,
  resolveProjectLink,
  type Project,
  type ProjectLink,
  type ProjectStatus,
} from "@/content/projects";

const STATUS_BADGE_STYLES: Record<
  ProjectStatus,
  { pill: string; dot: string }
> = {
  live: {
    pill: "bg-[#edf5ef] text-[#3a6648] border-[#cbe0d0]",
    dot: "bg-[#4a855c]",
  },
  building: {
    pill: "bg-[#faefc8] text-[#5c481d] border-[#e3cd84]",
    dot: "bg-[#c87d65]",
  },
  planned: {
    pill: "bg-[#f4eee5] text-[#6e645b] border-[#e4dacb]",
    dot: "bg-[#a89c8e]",
  },
};

function ProjectCardInner({
  project,
  link,
}: {
  project: Project;
  link: ProjectLink | null;
}) {
  const statusStyle = STATUS_BADGE_STYLES[project.status];
  const isGitHubLink = link?.kind === "github";

  return (
    <>
      {/* Top Row: Number, Status, Direct Destination Cue */}
      <div className="flex items-center justify-between gap-2 w-full">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#f4eee5] text-[#c87d65]">
            {project.num}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusStyle.pill}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
            <span>{project.statusLabel}</span>
          </span>
        </div>

        {link && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 border border-[#e6ddd0] text-[11px] font-semibold text-[#5c5248] group-hover:text-[#c87d65] group-hover:border-[#dfc88b] transition-colors shrink-0">
            {isGitHubLink && <Github aria-hidden="true" className="w-3 h-3" />}
            <span>{isGitHubLink ? "GitHub" : "Visit"}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="w-3 h-3 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            />
          </span>
        )}
      </div>

      {/* Compact Visual Artifact */}
      <ProjectVisual project={project} />

      {/* Title + Concise Description */}
      <div className="space-y-1.5 px-0.5">
        <h3
          className={`text-base sm:text-lg font-bold tracking-tight text-[#1d1d1f] font-display-sans ${
            link ? "group-hover:text-[#c87d65] transition-colors" : ""
          }`}
        >
          {project.title}
        </h3>
        <p className="text-xs sm:text-[13px] text-[#5c5248] leading-relaxed">
          {project.summary}
        </p>
      </div>
    </>
  );
}

export default function ProjectsSection() {
  return (
    <section
      id="projects"
      className="w-full max-w-6xl mx-auto py-16 sm:py-20 px-6 flex flex-col justify-center"
    >
      {/* Compact Editorial Section Header */}
      <div className="mb-6 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fbf4dc] border border-[#eadba8] text-xs font-semibold text-[#5c481d]">
          <Layers aria-hidden="true" className="w-3.5 h-3.5 text-[#c87d65]" />
          <span>{projectsSectionCopy.badge}</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1d1d1f] font-display-sans">
          {projectsSectionCopy.headingLead}{" "}
          <span className="font-editorial-serif italic font-medium text-[#c87d65]">
            {projectsSectionCopy.headingAccent}
          </span>
        </h2>

        <ScrollTextReveal compact text={projectsSectionCopy.intro} />
      </div>

      {/* Compact 3-Column Project Shelf */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {projects.map((project, idx) => {
          const link = resolveProjectLink(project);
          const ariaLabel = link
            ? `${project.title} — ${link.kind === "github" ? "GitHub" : "Visit"} (opens in new tab)`
            : undefined;

          return (
            <ProjectCardFrame
              key={project.id}
              href={link?.href}
              ariaLabel={ariaLabel}
              index={idx}
            >
              <ProjectCardInner project={project} link={link} />
            </ProjectCardFrame>
          );
        })}
      </div>
    </section>
  );
}
