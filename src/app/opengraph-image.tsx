import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const dynamic = "force-static";

export const alt = `${site.name} — Software Developer & QA Engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background:
            "radial-gradient(60% 80% at 85% 20%, rgba(245,183,107,0.22), transparent 60%), radial-gradient(50% 60% at 10% 90%, rgba(124,199,199,0.16), transparent 60%), #080b10",
          color: "#eceef1",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, color: "#a3abb6" }}>
          <div style={{ width: 12, height: 12, borderRadius: 999, background: "#8dbb88" }} />
          Open to opportunities · Mumbai, India
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>{site.name}</div>
          <div style={{ marginTop: 24, fontSize: 34, color: "#7cc7c7" }}>{site.headline}</div>
          <div style={{ marginTop: 28, fontSize: 28, color: "#a3abb6", maxWidth: 940, lineHeight: 1.4 }}>
            {site.tagline}
          </div>
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 22, color: "#7d8693" }}>
          {["Backend", "QA Automation", "Mobile", "Game Dev"].map((t) => (
            <div key={t} style={{ display: "flex", padding: "8px 18px", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 999 }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
