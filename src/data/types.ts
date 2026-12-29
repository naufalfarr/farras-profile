// ============================================================
// Shared TypeScript types for portfolio data
// ============================================================

export interface NavItem {
  name: string;
  href: string;
  openInNewTab?: boolean;
}

export interface SocialLink {
  name: string;
  href: string;
  icon: string; // lucide-react icon name
}

export interface CTAButton {
  label: string;
  href: string;
  variant: "primary" | "secondary" | "outline";
}

export interface ExpertiseItem {
  title: string;
  description: string;
  icon: string; // lucide-react icon name
}

export interface Profile {
  name: string;
  title?: string;
  greetings?: string[];
  introduction: string;
  email: string;
  location?: string;
  avatar?: string;
  expertise: ExpertiseItem[];
  ctaButtons: CTAButton[];
  socialLinks: SocialLink[];
}

export interface Experience {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  summary: string;
}

export interface Education {
  institution: string;
  degree: string;
  startDate?: string;
  endDate?: string;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface AboutData {
  introduction: string;
  experience: Experience[];
  education: Education[];
  skills: SkillCategory[];
}

export interface BlogCategory {
  name: string;
  slug: string;
  description: string;
}
