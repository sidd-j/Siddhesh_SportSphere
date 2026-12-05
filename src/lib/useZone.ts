"use client";

import { useSyncExternalStore } from "react";
import { zoneById, type ZoneId } from "@/components/three/zones";

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/**
 * The open section comes from the URL hash (#experience, #projects...), so plain links,
 * the back button and shared URLs all work. Anything else, like #home, is the city overview.
 */
export function useZone(): ZoneId | null {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  return zoneById(hash)?.id ?? null;
}

export function openZone(id: ZoneId) {
  window.location.hash = id;
}

export function closeZone() {
  window.location.hash = "home";
}
