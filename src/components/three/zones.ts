/**
 * The city is the navigation: each section lives in one building of the SportsSphere block
 * (public/models/city.glb). Coordinates are in the model's own units.
 *
 * box     clickable volume [x0, x1, z0, z1, height]
 * roof    roof height under the billboard
 * board   billboard centre and size; it turns to face the overview camera
 * view    camera framing when the section is open: distance from the billboard and how far
 *         below the billboard the camera aims
 */
export type ZoneId = "about" | "experience" | "projects" | "skills" | "contact";

export type Zone = {
  id: ZoneId;
  index: string;
  label: string;
  /** Big line on the billboard. */
  headline: string;
  /** Small line under it. */
  caption: string;
  box: [number, number, number, number, number];
  roof: number;
  board: { p: [number, number, number]; w: number; h: number };
  view: { dist: number; drop: number };
};

/**
 * Building views are set back toward this point, higher than the overview camera, so they look
 * down past the front towers. The overview sits lower so the sky shows above the city.
 */
const ZONE_EYE: [number, number, number] = [-215, 190, -205];

export const OVERVIEW = { p: [-210, 107, -200] as [number, number, number], t: [10, 70, 24] as [number, number, number], fov: 38 };

export const zones: Zone[] = [
  {
    id: "about",
    index: "01",
    label: "About",
    headline: "Siddhesh Jadhav",
    caption: "Software developer / QA engineer",
    box: [35, 61, -11, 10, 112],
    roof: 112,
    board: { p: [48, 125, 0], w: 34, h: 12 },
    view: { dist: 120, drop: 22 },
  },
  {
    id: "experience",
    index: "02",
    label: "Experience",
    headline: "Experience",
    caption: "3 roles / 2024 to now",
    box: [35, 61, 10, 42, 88],
    roof: 88,
    board: { p: [48, 99, 26], w: 26, h: 9.5 },
    view: { dist: 105, drop: 20 },
  },
  {
    id: "projects",
    index: "03",
    label: "Work",
    headline: "Work",
    caption: "5 projects / apps, backends, a game",
    box: [-34, 30, 25, 82, 78],
    roof: 78,
    board: { p: [14, 89, 32], w: 26, h: 9.5 },
    view: { dist: 135, drop: 10 },
  },
  {
    id: "skills",
    index: "04",
    label: "Skills",
    headline: "Skills",
    caption: "Stack / services",
    box: [31, 61, 45, 82, 118],
    roof: 118,
    board: { p: [46, 131, 63], w: 26, h: 9.5 },
    view: { dist: 120, drop: 24 },
  },
  {
    id: "contact",
    index: "05",
    label: "Contact",
    headline: "Contact",
    caption: "Let's build something",
    box: [-38, 30, -32, 20, 42],
    roof: 30,
    board: { p: [-6, 41, -12], w: 24, h: 9 },
    view: { dist: 112, drop: 12 },
  },
];

export const zoneById = (id: string | null | undefined) => zones.find((z) => z.id === id) ?? null;

/** Camera position and target that frame a zone's building and billboard. */
export function zoneView(z: Zone) {
  const [bx, by, bz] = z.board.p;
  const t: [number, number, number] = [bx, by - z.view.drop, bz];
  const dx = ZONE_EYE[0] - t[0];
  const dy = ZONE_EYE[1] - t[1];
  const dz = ZONE_EYE[2] - t[2];
  const len = Math.hypot(dx, dy, dz);
  const p: [number, number, number] = [t[0] + (dx / len) * z.view.dist, t[1] + (dy / len) * z.view.dist * 0.6, t[2] + (dz / len) * z.view.dist];
  return { p, t };
}

/** Billboards turn to face the overview camera (rotation about Y). */
export function boardYaw(z: Zone) {
  return Math.atan2(OVERVIEW.p[0] - z.board.p[0], OVERVIEW.p[2] - z.board.p[2]);
}
