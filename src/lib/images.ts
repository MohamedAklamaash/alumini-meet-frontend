import manifest from "@/assets/optimized/manifest.json";

type Entry = { group: string; width: number; height: number; blur: string };

const urls = import.meta.glob("../assets/optimized/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const byName = new Map<string, string>(
  Object.entries(urls).map(([path, url]) => [path.split("/").pop()!.replace(".webp", ""), url]),
);

export const images = manifest as Record<string, Entry>;

export const imageUrl = (name: string) => {
  const url = byName.get(name);
  if (!url) throw new Error(`Unknown image: ${name}`);
  return url;
};

export const smallUrl = (name: string) => byName.get(`${name}-sm`);

export const mediumUrl = (name: string) => byName.get(`${name}-md`);

export const galleryNames = Object.keys(images).filter((n) => images[n].group === "gallery");
