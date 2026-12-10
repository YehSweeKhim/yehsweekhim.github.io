/** Career & education timeline shown in "My Journey" (newest first). */

export const journeySectionCopy = {
  badge: "2018 — Present",
  heading: "My Journey",
  headingAccent: "chapter by chapter",
  intro: "A look at where I started, what I've built, and a few milestones along the way.",
};

export type MilestoneIcon = "work" | "award" | "education";

export interface Milestone {
  chapter: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  /** Mapped to an icon by the timeline component */
  icon: MilestoneIcon;
  summary: string;
  highlights: string[];
  tags: string[];
  badge?: string;
  stampTop: string;
  stampBottom: string;
  stampRotate: number;
}

export const milestones: Milestone[] = [
  {
    chapter: "04",
    period: "2024 — 2026",
    role: "Senior Software Engineer",
    organization: "Enterprise Digital Systems",
    location: "Singapore",
    icon: "work",
    badge: "Most Recent",
    stampTop: "PROMOTED",
    stampBottom: "SG · 2024",
    stampRotate: -8,
    summary:
      "Worked across full-stack engineering, shared developer tooling and AI-assisted development workflows to improve how teams build and maintain software.",
    highlights: [
      "Introduced spec-driven AI coding workflows and review guardrails to support more reliable development",
      "Built reusable React and Spring Boot libraries adopted by multiple teams, reducing repeated development effort",
      "Established structured logging standards using Elastic Common Schema (ECS) and Splunk, alongside tiered observability for easier debugging",
      "Earned the AWS Certified Solutions Architect – Associate certification",
    ],
    tags: ["AI Workflows", "React", "Spring Boot", "Shared Libraries", "Observability", "Splunk", "AWS Certified"],
  },
  {
    chapter: "03",
    period: "2021 — 2024",
    role: "Software Engineer",
    organization: "Enterprise Digital Systems",
    location: "Singapore",
    icon: "work",
    stampTop: "FIRST ROLE",
    stampBottom: "SG · 2021",
    stampRotate: 7,
    summary:
      "Built and maintained cloud-based backend systems and data pipelines supporting large-scale enterprise operations.",
    highlights: [
      "Engineered fault-tolerant Spring Batch pipelines on AWS EC2, with reliable retry mechanisms and transaction handling",
      "Designed REST APIs to connect data flows across multiple internal systems",
      "Received the One Public Service Award in recognition of engineering contributions",
    ],
    tags: ["Java", "Spring Batch", "AWS EC2", "Data Pipelines", "REST APIs", "Public Service Award"],
  },
  {
    chapter: "02",
    period: "2020",
    role: "Hackathon Champion — 1st of 120 Teams",
    organization: "Singapore Airlines AppChallenge",
    location: "Singapore",
    icon: "award",
    badge: "1st Place",
    stampTop: "CHAMPION",
    stampBottom: "SG · 2020",
    stampRotate: -10,
    summary:
      "Led a team of 3 to win 1st place among 120 competing teams at the Singapore Airlines AppChallenge",
    highlights: [
      "Built a real-time crowd-density monitoring app in just 60 hours using OpenCV, Flutter and Firebase",
      "Worked on product scoping, full-stack integration and pitching our solution",
    ],
    tags: ["Team Lead", "OpenCV", "Flutter", "Firebase", "60h Sprint", "Pitching"],
  },
  {
    chapter: "01",
    period: "2018 — 2021",
    role: "B.Eng in Computer Science & Design",
    organization: "Singapore University of Technology and Design (SUTD)",
    location: "Singapore",
    icon: "education",
    stampTop: "GRADUATED",
    stampBottom: "SG · 2021",
    stampRotate: 6,
    summary:
      "Where my journey into software engineering began.",
    highlights: [
      "Explored software engineering, algorithms and human-centred design",
      "Gained hands-on exposure to application development, system architecture and UI/UX",
    ],
    tags: ["Computer Science", "Algorithms", "System Architecture", "UI/UX Design"],
  },
];
