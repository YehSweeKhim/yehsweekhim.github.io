import React from "react";
import type { Project, ProjectVisual as ProjectVisualKey } from "@/content/projects";

const DOT_GRID_STYLE: React.CSSProperties = {
  backgroundImage: "radial-gradient(#d8cebe 1px, transparent 1px)",
  backgroundSize: "14px 14px",
};

function VisualTray({
  surfaceClassName,
  washClassName,
  children,
}: {
  surfaceClassName: string;
  washClassName: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={DOT_GRID_STYLE}
      className={`relative w-full h-[156px] rounded-2xl border overflow-hidden flex items-center justify-center p-3 select-none ${surfaceClassName}`}
      aria-hidden="true"
    >
      <div className={`pointer-events-none absolute inset-0 ${washClassName}`} />
      {children}
    </div>
  );
}

function SkillsDeckVisual() {
  return (
    <VisualTray
      surfaceClassName="bg-[#fbf4dc]/65 border-[#eadba8]"
      washClassName="bg-gradient-to-tr from-[#faefc8]/55 via-transparent to-white/60"
    >

      <div className="relative w-full max-w-[230px] h-[112px] flex items-center justify-center">
        {/* Back-left plugin card */}
        <div className="absolute w-[132px] p-2.5 rounded-xl bg-[#fffdf8] border border-[#e3d7c3] shadow-sm -translate-x-8 translate-y-2 -rotate-6 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-x-10 motion-safe:group-hover:translate-y-1 motion-safe:group-hover:-rotate-12">
          <div className="absolute -top-2.5 left-2.5 px-1.5 py-0.5 rounded-t-md bg-[#e3cd84] text-[8px] font-mono font-bold text-[#5c481d] tracking-tight">
            plugin
          </div>
          <div className="mt-1 space-y-1.5">
            <div className="h-2 w-2/3 rounded-full bg-[#e6dccb]" />
            <div className="h-1.5 w-4/5 rounded-full bg-[#efe7d8]" />
            <div className="h-1.5 w-3/5 rounded-full bg-[#efe7d8]" />
          </div>
        </div>

        {/* Back-right SKILL.md card */}
        <div className="absolute w-[132px] p-2.5 rounded-xl bg-[#fffdf8] border border-[#e3d7c3] shadow-sm translate-x-8 translate-y-2.5 rotate-6 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-10 motion-safe:group-hover:translate-y-1.5 motion-safe:group-hover:rotate-12">
          <div className="absolute -top-2.5 right-2.5 px-1.5 py-0.5 rounded-t-md bg-[#d8cebe] text-[8px] font-mono font-bold text-[#4a423b] tracking-tight">
            SKILL.md
          </div>
          <div className="mt-1 space-y-1.5">
            <div className="h-2 w-3/5 rounded-full bg-[#e6dccb]" />
            <div className="h-1.5 w-3/4 rounded-full bg-[#efe7d8]" />
            <div className="h-1.5 w-1/2 rounded-full bg-[#efe7d8]" />
          </div>
        </div>

        {/* Front-center SKILL.md card */}
        <div className="relative z-10 w-[158px] p-2.5 rounded-xl bg-white border border-[#dfc88b] shadow-[0_10px_22px_-10px_rgba(92,72,29,0.22)] -rotate-1 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:rotate-0 motion-safe:group-hover:-translate-y-1.5">
          <div className="absolute -top-2.5 left-3 px-2 py-0.5 rounded-t-md bg-[#c87d65] text-[8.5px] font-mono font-bold text-white tracking-wide shadow-2xs">
            SKILL.md
          </div>

          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono text-[11px] font-extrabold text-[#1d1d1f] truncate">
              swee-skills
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#c87d65] shrink-0" />
          </div>

          <p className="text-[9.5px] text-[#6e655c] mt-0.5 truncate">
            Claude Code plugins
          </p>

          <div className="mt-2 pt-2 border-t border-dashed border-[#eae2d3] space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c87d65]/80 shrink-0" />
              <span className="h-1.5 flex-1 rounded-full bg-[#f1eadc]" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#dfc88b] shrink-0" />
              <span className="h-1.5 w-3/4 rounded-full bg-[#f1eadc]" />
            </div>
          </div>
        </div>
      </div>
    </VisualTray>
  );
}

function MahjongTile({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative w-[44px] h-[60px] rounded-[10px] bg-[#528264] pb-[4px] pr-[2.5px] shadow-[0_8px_16px_-10px_rgba(44,36,28,0.35)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] ${className}`}
    >
      <div className="w-full h-full rounded-[8px] bg-gradient-to-b from-[#fffefb] via-[#fdfaf1] to-[#f4ecdb] border border-[#e3d9c5] flex items-center justify-center p-1">
        <div className="w-full h-full rounded-[5px] border border-[#ede5d6]/90 flex items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}

function MahjongTilesVisual() {
  return (
    <VisualTray
      surfaceClassName="bg-[#f7f4ef]/90 border-[#e6ddd0]"
      washClassName="bg-gradient-to-b from-white/35 via-transparent to-[#fbf4dc]/35"
    >

      <div className="relative flex items-center justify-center -space-x-1.5 pb-2.5">
        <MahjongTile className="-rotate-[8deg] translate-y-1.5 motion-safe:group-hover:-rotate-12 motion-safe:group-hover:-translate-x-1.5 motion-safe:group-hover:translate-y-0.5">
          <span
            className="text-[22px] font-bold leading-none text-[#c45742]"
            style={{ fontFamily: '"Songti SC", "Noto Serif SC", Georgia, serif' }}
          >
            中
          </span>
        </MahjongTile>

        <MahjongTile className="-rotate-2 -translate-y-1 z-10 motion-safe:group-hover:-rotate-[4deg] motion-safe:group-hover:-translate-y-2">
          <span
            className="text-[21px] font-bold leading-none text-[#3b7250]"
            style={{ fontFamily: '"Songti SC", "Noto Serif SC", Georgia, serif' }}
          >
            發
          </span>
        </MahjongTile>

        <MahjongTile className="rotate-3 -translate-y-0.5 z-10 motion-safe:group-hover:rotate-[5deg] motion-safe:group-hover:-translate-y-1.5">
          <svg
            viewBox="0 0 40 40"
            className="w-7 h-7"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="20" cy="20" r="15" stroke="#4a7c59" strokeWidth="2.4" fill="#eef5ef" />
            <circle
              cx="20"
              cy="20"
              r="10.5"
              stroke="#c87d65"
              strokeWidth="2"
              strokeDasharray="3 2.5"
            />
            <circle cx="20" cy="20" r="5" fill="#c45742" />
            <circle cx="20" cy="20" r="2" fill="#fffdf8" />
          </svg>
        </MahjongTile>

        <MahjongTile className="rotate-[9deg] translate-y-2 motion-safe:group-hover:rotate-[13deg] motion-safe:group-hover:translate-x-1.5 motion-safe:group-hover:translate-y-1">
          <svg
            viewBox="0 0 40 54"
            className="w-6 h-8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="17.5" y="5" width="5" height="17" rx="2.5" fill="#4a7c59" />
            <line x1="17" y1="13.5" x2="23" y2="13.5" stroke="#fffdf8" strokeWidth="1.6" />
            <rect x="8.5" y="29" width="5" height="19" rx="2.5" fill="#c45742" />
            <line x1="8" y1="38.5" x2="14" y2="38.5" stroke="#fffdf8" strokeWidth="1.6" />
            <rect x="26.5" y="29" width="5" height="19" rx="2.5" fill="#4a7c59" />
            <line x1="26" y1="38.5" x2="32" y2="38.5" stroke="#fffdf8" strokeWidth="1.6" />
          </svg>
        </MahjongTile>
      </div>

      <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#faefc8] border border-dashed border-[#d6ba62] text-[9.5px] font-mono font-bold text-[#5c481d] shadow-2xs -rotate-1 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[#c87d65]" />
        <span>5 Tai · Ping Hu</span>
      </div>
    </VisualTray>
  );
}

type ShiftType = "AM" | "PM" | "OFF";

const SHIFT_DAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;

const ROSTER_ROWS: { initials: string; shifts: ShiftType[] }[] = [
  { initials: "SK", shifts: ["AM", "AM", "PM", "PM", "OFF", "AM", "OFF"] },
  { initials: "AL", shifts: ["PM", "OFF", "AM", "AM", "PM", "OFF", "AM"] },
  { initials: "JT", shifts: ["OFF", "PM", "OFF", "AM", "AM", "PM", "PM"] },
];

const SHIFT_STYLES: Record<ShiftType, string> = {
  AM: "bg-[#faefc8] text-[#6e5623] border-[#e6d395]",
  PM: "bg-[#f7e1d7] text-[#9c523b] border-[#e5bfb0]",
  OFF: "bg-[#f4f0e8] text-[#9a9085] border-[#e6dfd3]",
};

function RosterGridVisual() {
  return (
    <VisualTray
      surfaceClassName="bg-[#f7f4ef]/90 border-[#e6ddd0]"
      washClassName="bg-gradient-to-b from-white/35 via-transparent to-[#fbf4dc]/35"
    >

      <div className="relative w-full max-w-[244px] rounded-xl bg-white/95 border border-[#e6ddd0] shadow-[0_10px_24px_-12px_rgba(44,36,28,0.18)] p-2.5 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1">
        <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#f0e9dd]">
          <span className="text-[8.5px] font-mono font-bold tracking-wider text-[#7a7067]">
            WEEK 14 · ROSTER
          </span>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#edf5ef] border border-[#cbe0d0] text-[8.5px] font-mono font-bold text-[#3a6648]">
            <span>Balanced</span>
            <span>✓</span>
          </span>
        </div>

        <div className="grid grid-cols-[18px_repeat(7,1fr)] gap-1 mb-1 items-center text-center">
          <span />
          {SHIFT_DAYS.map((day, idx) => (
            <span
              key={idx}
              className="text-[8.5px] font-mono font-semibold text-[#9a9085]"
            >
              {day}
            </span>
          ))}
        </div>

        <div className="space-y-1">
          {ROSTER_ROWS.map((row, rowIdx) => (
            <div
              key={row.initials}
              className="grid grid-cols-[18px_repeat(7,1fr)] gap-1 items-center"
            >
              <span className="w-4 h-4 rounded-full bg-[#f7f4ef] border border-[#e6ddd0] text-[7.5px] font-mono font-bold text-[#5c5248] flex items-center justify-center">
                {row.initials}
              </span>
              {row.shifts.map((shift, colIdx) => (
                <span
                  key={colIdx}
                  style={{ transitionDelay: `${(rowIdx * 3 + colIdx) * 16}ms` }}
                  className={`h-4 rounded-md border text-[7.5px] font-mono font-bold flex items-center justify-center motion-safe:transition-transform motion-safe:duration-300 ${
                    shift !== "OFF" ? "motion-safe:group-hover:-translate-y-0.5" : ""
                  } ${SHIFT_STYLES[shift]}`}
                >
                  {shift === "OFF" ? "·" : shift}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </VisualTray>
  );
}

const VISUAL_RENDERERS: Record<ProjectVisualKey, React.FC> = {
  "skills-deck": SkillsDeckVisual,
  "mahjong-tiles": MahjongTilesVisual,
  "roster-grid": RosterGridVisual,
};

export default function ProjectVisual({ project }: { project: Project }) {
  if (project.imageSrc) {
    return (
      <div className="relative w-full h-[156px] rounded-2xl bg-[#f7f4ef] border border-[#e6ddd0] overflow-hidden">
        <img
          src={project.imageSrc}
          alt={project.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const Visual = VISUAL_RENDERERS[project.visual];
  return <Visual />;
}
