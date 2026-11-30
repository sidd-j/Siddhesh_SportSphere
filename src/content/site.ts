import { withBasePath } from "@/lib/sitePath";

/**
 * Single source of truth for personal details and links.
 * Everything public-facing (hero, contact, footer, SEO, JSON-LD) reads from here.
 */

function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const site = {
  name: "Siddhesh Jadhav",
  initials: "SJ",
  headline: "Software Developer | QA Engineer | Problem Solver",
  tagline:
    "I build reliable software, engineer scalable systems, and test technology beyond the happy path.",
  intro:
    "Computer Science graduate working across backend engineering, mobile apps, QA automation and game development — currently co-building SportsSphere, a sports-tech platform for turf booking.",
  description:
    "Siddhesh Jadhav — Software Developer, QA Engineer and Backend Developer based in Mumbai. Node.js, PostgreSQL, React Native, Flutter, Selenium, Appium and Unity.",
  location: "Mumbai, India",
  url: resolveSiteUrl(),

  roles: [
    "Software Developer",
    "QA Automation Engineer",
    "Backend Developer",
    "Game Developer",
  ],

  // Contact & social — taken from the existing portfolio's Data.json. Edit here to change everywhere.
  email: "jsiddhesh40@gmail.com",
  github: "https://github.com/sidd-j",
  githubHandle: "sidd-j",
  linkedin: "https://www.linkedin.com/in/siddheshjadhavdeepak/",
  linkedinHandle: "siddheshjadhavdeepak",

  // Role-specific résumés in /public/resume
  resumes: [
    { label: "QA Automation", file: withBasePath("/resume/Siddhesh_Jadhav_QA_Automation.pdf") },
    { label: "Backend (Java)", file: withBasePath("/resume/Siddhesh_Jadhav_Backend_Java.pdf") },
    { label: "Application Security", file: withBasePath("/resume/Siddhesh_Jadhav_AppSec.pdf") },
  ],
} as const;

export const navItems = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];
