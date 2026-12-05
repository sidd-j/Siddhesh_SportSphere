import type { StaticImageData } from "next/image";

import staysync1 from "@/assets/projects/staysync1.webp";
import staysync2 from "@/assets/projects/ss2.webp";
import laundry from "@/assets/projects/laundry.jpg";
import sportsphereCity from "@/assets/projects/sportsphere-city.webp";
import worTitle from "@/assets/projects/demo1.webp";
import worDialogue from "@/assets/projects/demo4.webp";
import wor2 from "@/assets/projects/wor2.webp";
import wor3 from "@/assets/projects/wor3.webp";
import wor4 from "@/assets/projects/wor4.webp";

/* ------------------------------------------------------------------ */
/*  Skills                                                             */
/* ------------------------------------------------------------------ */

export type SkillGroup = {
  id: "languages" | "frontend" | "backend" | "qa" | "devops" | "games";
  title: string;
  blurb: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Programming Languages",
    blurb: "Typed and dynamic, systems to scripting.",
    items: ["Java", "Python", "C++", "JavaScript", "Dart", "Kotlin", "C#", "SQL"],
  },
  {
    id: "backend",
    title: "Backend & Database",
    blurb: "APIs, data models and persistence.",
    items: ["Node.js", "Express.js", "PostgreSQL", "MySQL", "MongoDB", "Firebase"],
  },
  {
    id: "qa",
    title: "QA & Automation",
    blurb: "Functional, API, performance and device testing.",
    items: ["Selenium", "Appium", "Postman", "JMeter", "TestNG", "Charles Proxy", "Mantis Bug Tracker"],
  },
  {
    id: "frontend",
    title: "Frontend & Mobile",
    blurb: "Cross-platform apps and the web.",
    items: ["React.js", "React Native", "Flutter", "HTML", "CSS"],
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    blurb: "Build, ship and keep it running.",
    items: ["AWS", "Docker", "Kubernetes", "GitHub Actions", "Jenkins", "CI/CD"],
  },
  {
    id: "games",
    title: "Game Development",
    blurb: "Engines, gameplay and 3D assets.",
    items: ["Unity", "Unreal Engine", "Blender"],
  },
];

/* ------------------------------------------------------------------ */
/*  Experience                                                         */
/* ------------------------------------------------------------------ */

export type Experience = {
  company: string;
  role: string;
  period: string;
  current?: boolean;
  points: string[];
  tags: string[];
};

export const experience: Experience[] = [
  {
    company: "SportsSphere",
    role: "Co-founder · Software Development & QA",
    period: "Ongoing",
    current: true,
    points: [
      "Building a sports-tech platform for turf discovery, booking and venue management.",
      "Contributing to the React Native apps, backend architecture and quality assurance.",
      "Working with Firebase, booking workflows and payment integrations.",
    ],
    tags: ["React Native", "Firebase", "Payments", "QA"],
  },
  {
    company: "Rendered Ideas",
    role: "Game Tester",
    period: "Mar 2025 → Mar 2026",
    points: [
      "Tested games across Android, iOS, Amazon Fire OS, Roku and Steam.",
      "Identified, documented and tracked defects using Mantis Bug Tracker.",
      "Performed functional, regression and compatibility testing.",
    ],
    tags: ["Android", "iOS", "Fire OS", "Roku", "Steam", "Mantis"],
  },
  {
    company: "Prostar Technologies",
    role: "Backend Developer · Freelance",
    period: "May 2024 → Jan 2025",
    points: [
      "Developed backend functionality for a laundry management application.",
      "Worked with Node.js and PostgreSQL.",
      "Integrated mobile application workflows with backend services.",
    ],
    tags: ["Node.js", "PostgreSQL", "REST APIs", "Mobile"],
  },
];

/* ------------------------------------------------------------------ */
/*  Projects                                                           */
/* ------------------------------------------------------------------ */

export type ProjectVisual =
  | { kind: "screens"; image: StaticImageData; alt: string } // app screenshots on a stage
  | { kind: "cover"; image: StaticImageData; alt: string } // full-bleed artwork
  | { kind: "art"; art: "turf" | "detection" }; // custom generated visual

/** Interactive 3D scene shown in the project dialog. */
export type ProjectScene = {
  poster: StaticImageData;
  alt: string;
  size: string;
  credit: string;
};

export type Project = {
  id: string;
  name: string;
  tagline: string;
  category: string;
  summary: string;
  highlights: string[];
  stack: string[];
  visual: ProjectVisual;
  gallery?: { image: StaticImageData; alt: string }[];
  scene?: ProjectScene;
  /** Leave undefined until a public URL exists — the UI says so instead of inventing one. */
  github?: string;
  demo?: string;
  accent: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    id: "staysync",
    name: "StaySync",
    tagline: "Residential Management Platform",
    category: "Mobile · Full-stack",
    summary:
      "A residential management platform for housing societies. Resident payments, staff records and notifications live in one Flutter app, served by a Node.js and Express API on PostgreSQL.",
    highlights: [
      "Flutter mobile app covering maintenance payments, approvals and staff profiles with QR identity cards.",
      "Node.js + Express.js REST backend with a PostgreSQL data model.",
      "Real-time notifications pushed over Socket.io.",
      "SQLite local caching on the device for faster, more resilient screens.",
    ],
    stack: ["Flutter", "Node.js", "Express.js", "PostgreSQL", "Socket.io", "SQLite"],
    visual: { kind: "screens", image: staysync1, alt: "StaySync payment-approval and staff QR code screens" },
    gallery: [
      { image: staysync1, alt: "StaySync payment-approval and staff QR code screens" },
      { image: staysync2, alt: "Additional StaySync app screens" },
    ],
    accent: "#7cc7c7",
    featured: true,
  },
  {
    id: "sportssphere",
    name: "SportsSphere",
    tagline: "Sports Booking Platform",
    category: "Sports-tech · Co-founded",
    summary:
      "Sports facility discovery and turf booking: a React Native app for players with booking and payment workflows, and an admin system for venue operators.",
    highlights: [
      "Facility discovery and slot-based turf booking.",
      "React Native application for players.",
      "Booking and payment workflows, end to end.",
      "Admin management system for venues, slots and bookings.",
    ],
    stack: ["React Native", "Firebase", "Payments", "Admin Panel"],
    visual: { kind: "art", art: "turf" },
    scene: {
      poster: sportsphereCity,
      alt: "Low-rise and high-rise city blocks carrying SportsSphere signs, with streets, trees and street lamps",
      size: "4 MB",
      credit: "City built with Buildify in Blender",
    },
    accent: "#8dbb88",
    featured: true,
  },
  {
    id: "laundry",
    name: "Laundry Management",
    tagline: "Service & Pricing Management App",
    category: "Mobile · Backend",
    summary:
      "A Flutter application for running a laundry business, backed by a Node.js API and PostgreSQL, including a service catalogue with item-level pricing.",
    highlights: [
      "Flutter client with a manageable service catalogue (add, edit, remove items and prices).",
      "Node.js backend exposing the app's workflows as APIs.",
      "PostgreSQL database for services, pricing and business data.",
    ],
    stack: ["Flutter", "Node.js", "PostgreSQL"],
    visual: { kind: "screens", image: laundry, alt: "Laundry app service catalogue with item prices" },
    accent: "#b6a78d",
  },
  {
    id: "whispers-of-ruins",
    name: "Whispers of Ruins",
    tagline: "Single-player RPG",
    category: "Game · Unity",
    summary:
      "An RPG built in Unity: gameplay systems, mechanics and hand-built environments, where the player defeats four dragons to uncover the truth.",
    highlights: [
      "Game mechanics and gameplay systems built in Unity with C#.",
      "NPC behaviour driven by state machines, with dialogue and trade systems.",
      "Day and night cycle, spatial audio and hand-built environments.",
    ],
    stack: ["Unity", "C#", "Blender"],
    visual: { kind: "cover", image: worTitle, alt: "Whispers of Ruins title screen over ancient ruins" },
    gallery: [
      { image: worTitle, alt: "Whispers of Ruins title screen" },
      { image: worDialogue, alt: "Dialogue and trade interface" },
      { image: wor2, alt: "In-game environment" },
      { image: wor3, alt: "In-game environment" },
      { image: wor4, alt: "In-game environment" },
    ],
    accent: "#f5b76b",
  },
  {
    id: "yolov8-vegetables",
    name: "YOLOv8 Vegetable Detection",
    tagline: "Computer Vision",
    category: "AI · Computer Vision",
    summary:
      "A computer-vision project applying YOLOv8 object detection to identify and localise vegetables in images.",
    highlights: [
      "Object detection pipeline built on Ultralytics YOLOv8.",
      "Bounding-box localisation and class labels for multiple vegetable types.",
      "Python-based training and inference workflow.",
    ],
    stack: ["Python", "YOLOv8", "Computer Vision"],
    visual: { kind: "art", art: "detection" },
    accent: "#7cc7c7",
  },
];

/* ------------------------------------------------------------------ */
/*  Services                                                           */
/* ------------------------------------------------------------------ */

export type Service = {
  id: "software" | "backend" | "qa" | "games";
  title: string;
  description: string;
  points: string[];
};

export const services: Service[] = [
  {
    id: "software",
    title: "Software Development",
    description: "Mobile and web applications, from first screen to production release.",
    points: ["React Native & Flutter apps", "React.js frontends", "Feature delivery end to end"],
  },
  {
    id: "backend",
    title: "Backend Engineering",
    description: "APIs, databases, authentication and architecture that scales with the product.",
    points: ["REST APIs with Node.js", "PostgreSQL & Firebase data models", "Auth, payments & real-time"],
  },
  {
    id: "qa",
    title: "Quality Assurance",
    description: "Manual and automated testing that finds the failures before your users do.",
    points: ["Selenium & Appium automation", "API testing with Postman", "Performance testing with JMeter"],
  },
  {
    id: "games",
    title: "Game Development",
    description: "Interactive experiences and gameplay systems, built and play-tested.",
    points: ["Unity gameplay systems", "Environment & level building", "Multi-platform game testing"],
  },
];
