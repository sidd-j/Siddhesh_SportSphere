import { site } from "@/content/site";
import { Intro } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Contact } from "@/components/sections/Contact";
import { CityWorld } from "@/components/three/CityWorld";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  email: `mailto:${site.email}`,
  jobTitle: "Software Developer & QA Engineer",
  description: site.description,
  address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressCountry: "IN" },
  sameAs: [site.github, site.linkedin],
  knowsAbout: [
    "Software Development",
    "Backend Engineering",
    "Quality Assurance",
    "Test Automation",
    "Game Development",
    "Node.js",
    "PostgreSQL",
    "React Native",
    "Flutter",
    "Unity",
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <CityWorld
        intro={<Intro />}
        panels={{
          about: <About />,
          experience: <Experience />,
          projects: <Projects />,
          skills: <Skills />,
          contact: <Contact />,
        }}
      />
    </>
  );
}
