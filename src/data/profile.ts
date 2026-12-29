import type { Profile } from "./types";

export const profile: Profile = {
  name: "Naufal Farras",
  title: "Backend & Identity Engineer",
  introduction:
    "Software engineer at Deloitte Consulting in Jakarta. I build backend services and digital identity systems for large consumer apps, and use this space to write about software engineering, system design, and the occasional non-tech topic.",
  email: "naufalfarr@gmail.com",
  location: "Jakarta, Indonesia",
  avatar: "/images/profile2.jpg",

  expertise: [
    {
      title: "Identity and Access Management",
      description:
        "Building authentication and authorization workflows for large-scale digital identity systems.",
      icon: "KeyRound",
    },
    {
      title: "Backend Engineering",
      description:
        "Designing and operating server-side applications, APIs, and microservices architectures.",
      icon: "Server",
    },
    {
      title: "System Design",
      description:
        "Architecting distributed systems focused on reliability, scalability, and clear operational behavior.",
      icon: "Network",
    },
  ],

  ctaButtons: [
    { label: "Read articles", href: "/blog", variant: "primary" },
    { label: "About me", href: "/about", variant: "secondary" },
  ],

  socialLinks: [
    {
      name: "GitHub",
      href: "https://github.com/naufalfarr",
      icon: "Github",
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/naufalfarr/",
      icon: "Linkedin",
    },
    {
      name: "Email",
      href: "mailto:naufalfarr@gmail.com",
      icon: "Mail",
    },
  ],
};
