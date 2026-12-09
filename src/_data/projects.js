// Reads the project files edited in Pages CMS (content/projects/*.md).
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const hasLoop = (p) => Boolean(p.loop || p.loop_link);

const DIR = path.resolve("content/projects");

export default function () {
  const list = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const data = matter.read(path.join(DIR, f)).data || {};
      data.slug = String(data.slug || f.replace(/\.md$/, ""))
        .toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      // Ignore empty entries the editor can leave behind ({} or "").
      data.reels = (Array.isArray(data.reels) ? data.reels : []).filter((r) => r && r.video);
      data.photos = (Array.isArray(data.photos) ? data.photos : [])
        .map((x) => (typeof x === "string" ? x : x && (x.src || x.image || x.path)))
        .filter(Boolean);
      return data;
    })
    .filter((p) => p.published !== false && p.client)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  const pages = [];
  for (const lang of ["en", "de"]) {
    list.forEach((p, i) => {
      const next = list[(i + 1) % list.length];
      pages.push({ lang, project: p, slug: p.slug, next, nextSlug: next.slug });
    });
  }
  return {
    all: list,
    // The Selected work list can have its own order (work_order), e.g. to spread similar-looking tiles apart.
    work: [...list].sort((a, b) => (a.work_order ?? a.order ?? 999) - (b.work_order ?? b.order ?? 999)),
    // Only projects with a moving thumbnail get a tile: no static tiles.
    featured: list.filter((p) => p.home && hasLoop(p)),
    extra: list.filter((p) => !p.home && hasLoop(p)),
    pages,
  };
}
