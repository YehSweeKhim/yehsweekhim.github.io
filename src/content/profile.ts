/** Who the site is about: identity, contact details and the hero introduction. */

export interface Profile {
  name: string;
  firstName: string;
  initials: string;
  role: string;
  location: string;
  /** Watercolor portrait used on the food posts and the contact dialog */
  avatarSrc: string;
  timezone: string;
  email: string;
  socials: {
    linkedin: string;
    github: string;
  };
  /** Instagram-style handle used on the favourite-food posts */
  foodHandle: string;
  hero: {
    greeting: string;
    tagline: string;
    intro: string;
  };
  contact: {
    blurb: string;
  };
}

export const profile: Profile = {
  name: "Yeh Swee Khim",
  firstName: "Swee Khim",
  initials: "YSK",
  role: "Full-Stack Software Engineer",
  location: "Singapore",
  avatarSrc: "/profile/avatar-watercolor.jpg",
  timezone: "GMT+8",
  email: "sweekhim996@gmail.com",
  socials: {
    linkedin: "https://www.linkedin.com/in/yeh-swee-khim",
    github: "https://github.com/YehSweeKhim",
  },
  foodHandle: "sweekhim.eats",
  hero: {
    greeting: "Hi, I'm Swee Khim",
    tagline: "Probably building software & chasing good food",
    intro:
      "Full-stack engineer based in Singapore. I enjoy building things across the stack, experimenting with side projects, and exploring the world beyond the screen.",
  },
  contact: {
    blurb:
      "Happy to chat about building software, travel recommendations, good dramas, or favourite coffee spots.",
  },
};
