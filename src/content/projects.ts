/** Personal projects featured in the Side Projects section (#projects). */

export type ProjectStatus = "live" | "building" | "planned";

export type ProjectVisual = "skills-deck" | "mahjong-tiles" | "roster-grid";

export interface Project {
  id: string;
  num: string;
  title: string;
  /** Concise 1-sentence description shown on the card */
  summary: string;
  status: ProjectStatus;
  statusLabel: string;
  visual: ProjectVisual;
  repoUrl?: string;
  liveUrl?: string;
  /** Optional screenshot in public/ — overrides the bespoke SVG artifact when set */
  imageSrc?: string;
}

export interface ProjectLink {
  href: string;
  kind: "github" | "visit";
}

export function resolveProjectLink(
  project: Pick<Project, "liveUrl" | "repoUrl">,
): ProjectLink | null {
  const href = project.liveUrl ?? project.repoUrl;
  if (!href) return null;

  let kind: ProjectLink["kind"] = "visit";
  try {
    const hostname = new URL(href).hostname.toLowerCase();
    if (hostname === "github.com" || hostname === "www.github.com") {
      kind = "github";
    }
  } catch {
    // Non-URL strings fall back to the generic "visit" label.
  }

  return { href, kind };
}

export const projectsSectionCopy = {
  badge: "Personal Projects",
  headingLead: "Side Projects",
  headingAccent: "things I've built",
  intro:
    "A few personal projects I've built along the way, plus a couple more in the works.",
} as const;

export const projects: Project[] = [
  {
    id: "agent-skills",
    num: "01",
    title: "Agent Skills",
    summary:
      "A growing toolkit of Claude Code plugins and skills I built to tackle everyday problems and speed up my workflow.",
    status: "live",
    statusLabel: "Open Source",
    visual: "skills-deck",
    repoUrl: "https://github.com/YehSweeKhim/skills",
  },
  {
    id: "mahjong-calculator",
    num: "02",
    title: "Mahjong Calculator & Guide",
    summary:
      "A table buddy for counting tai, calculating payouts, and looking up winning hands during a game.",
    status: "building",
    statusLabel: "In the Works",
    visual: "mahjong-tiles",
  },
  {
    id: "roster-scheduler",
    num: "03",
    title: "Roster Scheduler",
    summary:
      "A planning helper for putting together fair shift rotations around leave dates and rest days, without the spreadsheet hassle.",
    status: "planned",
    statusLabel: "Up Next",
    visual: "roster-grid",
  },
];
