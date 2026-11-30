import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { site } from "@/content/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Loader } from "@/components/layout/Loader";
import { CursorFollower } from "@/components/layout/CursorFollower";
import { MotionProvider } from "@/components/layout/MotionProvider";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

const title = `${site.name} — Software Developer & QA Engineer`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: `${site.name} — Portfolio`,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    "Siddhesh Jadhav",
    "Software Developer",
    "QA Engineer",
    "QA Automation Engineer",
    "Backend Developer",
    "Game Developer",
    "Node.js",
    "PostgreSQL",
    "React Native",
    "Flutter",
    "Selenium",
    "Appium",
    "Unity",
    "Mumbai",
    "Portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: site.name,
    title,
    description: site.tagline,
    locale: "en_US",
    firstName: "Siddhesh",
    lastName: "Jadhav",
  },
  twitter: { card: "summary_large_image", title, description: site.tagline },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#080b10",
  colorScheme: "dark",
};

// Runs before first paint: skip the intro loader on repeat visits in this session.
const loaderScript = `try{if(sessionStorage.getItem('sj:seen'))document.documentElement.classList.add('no-loader');else sessionStorage.setItem('sj:seen','1')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
        <noscript>
          <style>{`.site-loader{display:none}.hero-in,[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <Loader />
        <CursorFollower />
        <MotionProvider>
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
