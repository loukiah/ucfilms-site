// Eleventy config for the undercurrent films website.
// Content lives in src/projects (one file per project) and src/_data (site texts, team).
// Both are edited through Pages CMS (see .pages.yml).

import markdownIt from "markdown-it";

const md = markdownIt({ html: true, breaks: false, linkify: true });

function videoEmbed(url) {
  if (!url) return null;
  const s = String(url).trim();
  let m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (m) return { kind: "youtube", id: m[1], src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1` };
  m = s.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (m) return { kind: "vimeo", id: m[1], src: `https://player.vimeo.com/video/${m[1]}?autoplay=1&dnt=1${m[2] ? "&h=" + m[2] : ""}` };
  m = s.match(/(?:iframe\.mediadelivery\.net|player\.mediadelivery\.net)\/(?:embed|play)\/(\d+)\/([\w-]+)/);
  if (m) return { kind: "bunny", id: m[2], src: `https://iframe.mediadelivery.net/embed/${m[1]}/${m[2]}?autoplay=true&preload=true` };
  if (/\.(mp4|webm|mov)(\?|$)/i.test(s)) return { kind: "file", src: s };
  return null;
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/media": "media" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  // Google Search Console ownership file: keep it, or the site loses verification.
  eleventyConfig.addPassthroughCopy({ "src/google2c4e62151b962591.html": "google2c4e62151b962591.html" });
  eleventyConfig.addPassthroughCopy({ "src/.nojekyll": ".nojekyll" });

  // Pick the field for the current language, falling back to English.
  eleventyConfig.addFilter("t", (obj, key, lang) => {
    if (!obj) return "";
    const v = obj[`${key}_${lang}`];
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
    return obj[`${key}_en`] ?? obj[key] ?? "";
  });

  // In the editor, words wrapped in *stars* are set in the italic serif.
  eleventyConfig.addFilter("accent", (s) =>
    String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\*([^*]+)\*/g, '<em class="accent">$1</em>')
  );
  eleventyConfig.addWatchTarget("content/");
  // Rich-text fields may arrive as HTML or Markdown; both render correctly.
  eleventyConfig.addFilter("rich", (s) => md.render(String(s || "")));
  eleventyConfig.addFilter("projectUrl", (slug, lang, routes) => `${routes.work[lang]}${slug}/`);
  eleventyConfig.addFilter("embed", (url) => videoEmbed(url));
  // Structured data for a project page, so search engines and AI tools know who made the film.
  eleventyConfig.addFilter("projectSchema", (p, lang, pageUrl, base) => {
    const t = (k) => p[`${k}_${lang}`] || p[`${k}_en`] || p[k] || "";
    const strip = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const abs = (x) => (x && !/^https?:/.test(x) ? base + x : x);
    const e = videoEmbed(p.film);
    const title = t("title");
    const o = {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: `${p.client}${title ? ": " + title : ""}`,
      description: strip(t("summary")) || `${p.client} film by undercurrent films, Berlin`,
      url: base + pageUrl,
      inLanguage: lang,
      productionCompany: { "@id": "https://ucfilms.de/#org", "@type": "Organization", name: "undercurrent films", url: "https://ucfilms.de" },
      creator: { "@id": "https://ucfilms.de/#org", "@type": "Organization", name: "undercurrent films", url: "https://ucfilms.de" },
      genre: t("category") || undefined,
      contentLocation: p.location ? { "@type": "Place", name: p.location } : undefined,
      dateCreated: p.year ? String(p.year) : undefined,
      // Google needs uploadDate for video results: the date the film went up on this site.
      uploadDate: p.upload_date ? String(p.upload_date).slice(0, 10) : undefined,
      thumbnailUrl: abs(p.poster) || undefined,
      embedUrl: e && e.kind !== "file" ? e.src.split("?")[0] : undefined,
      contentUrl: e && e.kind === "file" ? abs(e.src) : undefined,
      sourceOrganization: { "@type": "Organization", name: p.client },
      creditText: strip(t("credits")) || undefined,
    };
    return JSON.stringify(o);
  });
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("year", () => new Date().getFullYear());
  // Changes on every build, so browsers fetch the new CSS and JS instead of an old cached copy.
  const BUILD = Date.now().toString(36);
  eleventyConfig.addGlobalData("build", BUILD);
  eleventyConfig.addFilter("isoDate", () => new Date().toISOString().slice(0, 10));
  eleventyConfig.addFilter("absolute", (path, base) => {
    if (!path) return "";
    if (/^https?:/.test(path)) return path;
    return base.replace(/\/$/, "") + path;
  });
  // Plain text from a rich-text field, for meta descriptions.
  eleventyConfig.addFilter("plain", (html) =>
    String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  );
  eleventyConfig.addFilter("truncate", (s, n = 155) => {
    s = String(s || "");
    return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s;
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
