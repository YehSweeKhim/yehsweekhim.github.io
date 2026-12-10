/** Text painted onto the 3D lanyard ID badge (front and flip side). */
import { profile } from "./profile";

export const badge = {
  photoSrc: "/profile/me.jpg",
  front: {
    initials: profile.initials,
    name: profile.name.toUpperCase(),
    role: profile.role,
    /** Pre-broken lines: the canvas draws each on its own row */
    highlightLines: ["5+ years building web &", "cloud applications"],
    tagline: "Fueled by iced % Arabica & good food",
    footer: `${profile.location.toUpperCase()} 🇸🇬  •  ${profile.timezone}`,
  },
  back: {
    heading: "A little about me",
    /** Justified notes, one per watercolour icon (café, travel, dramas, sports — in that order) */
    notes: [
      "Always on the lookout for a new café or food spot to try",
      "Love travelling, exploring new cities and seeing what the world has to offer",
      "Usually watching a crime drama, rom-com or something that'll make me laugh",
      "Enjoy staying active through table tennis, casual runs and trying out new sports with friends",
    ],
    quoteLines: ["“Building things, chasing experiences", "and making memories along the way”"],
  },
} as const;
