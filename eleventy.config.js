import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import * as yaml from "js-yaml";
import sharp from "sharp";
import { ridge, W, H, LAYERS } from "./src/assets/ridges.js";

const OUT = "_site/img";
const OK = /\.(jpe?g|png|webp|tiff?|avif)$/i;
const SHAPES = { "self-portraits": [0.8, 0.67, 1.5], outside: [1.5, 0.75, 1.5] };

// Makes web-sized copies of every photo and drops camera and location data.
async function gallery() {
  const conf = yaml.load(fs.readFileSync("content/photography.yml", "utf8"));
  const captions = conf.captions || {};
  const titles = conf.shoots || {};
  const list = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter((e) => !e.name.startsWith(".")).sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true })) : []);
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Makes the web copies for every picture in one folder.
  async function load(folder, fallback) {
    const photos = [];
    for (const e of list(path.join("photos", folder))) {
      if (e.isDirectory()) continue;
      const n = e.name, key = `${folder}/${n}`, src = path.join("photos", key);
      if (!OK.test(n)) { console.warn(`Skipped ${src}: save it as a JPG first.`); continue; }
      // The fingerprint of the picture's contents is part of the copy's name, so a renamed
      // or replaced picture can never pick up another picture's old copy.
      const c = captions[key] || {}, slug = `${clean(key)}-${createHash("sha1").update(fs.readFileSync(src)).digest("hex").slice(0, 8)}`;
      fs.mkdirSync(OUT, { recursive: true });
      const sizes = [];
      let ratio = 1;
      for (const w of [700, 1400, 2200]) {
        const file = `${OUT}/${slug}-${w}.webp`;
        if (!fs.existsSync(file))
          await sharp(src).rotate().resize({ width: w, height: w, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toFile(file);
        const m = await sharp(file).metadata();
        ratio = m.width / m.height;
        if (!sizes.some((z) => z.w === m.width)) sizes.push({ url: `/img/${slug}-${w}.webp`, w: m.width, h: m.height });
      }
      photos.push({ key, name: n, sizes, ratio, title: c.title || "", alt: c.alt || c.title || `Photograph from ${fallback}` });
    }
    return photos;
  }

  const series = [], shoots = [];
  for (const s of conf.series) {
    const photos = await load(s.folder, `the series ${s.title}`);
    const own = [];
    for (const e of list(path.join("photos", s.folder))) {
      if (!e.isDirectory()) continue;
      const folder = `${s.folder}/${e.name}`;
      const words = e.name.replace(/^\d+[-_ ]+/, "").replace(/[-_]+/g, " ");
      const title = titles[folder] || words.charAt(0).toUpperCase() + words.slice(1);
      const inside = await load(folder, `the shoot ${title}`);
      if (!inside.length) continue;
      const cover = inside.find((p) => /(^|-)cover\./i.test(p.name)) || inside[0];
      own.push({ folder, subtitle: (conf.subtitles || {})[folder] || "", title, cover, photos: inside, series: s, url: `/photography/${clean(s.folder)}/${clean(e.name)}/` });
    }
    // Follow the "order" list; anything not on it goes at the end.
    const order = conf.order || [], rank = (f) => (order.includes(f) ? order.indexOf(f) : order.length);
    own.sort((a, b) => rank(a.folder) - rank(b.folder));
    shoots.push(...own);
    series.push({ ...s, photos, shoots: own, blanks: photos.length || own.length ? [] : (SHAPES[s.folder] || [1.5, 0.8, 1.5]) });
  }
  const all = [...series, ...shoots].flatMap((s) => s.photos);
  let home = (conf.home || []).map((k) => all.find((p) => p.key === k)).filter(Boolean);
  for (const k of conf.home || []) if (!all.some((p) => p.key === k)) console.warn(`Home page picture not found: ${k}`);
  if (!home.length) for (let i = 0; i < 4; i++) for (const s of [...series, ...shoots]) if (s.photos[i]) home.push(s.photos[i]);
  return { intro: conf.intro, series, shoots, home: conf.home?.length ? home : home.slice(0, 4) };
}

// Widths and heights of the web copies in src/assets/img, named like "delsys-960.webp".
async function pics() {
  const dir = "src/assets/img", out = {};
  for (const f of fs.readdirSync(dir).filter((n) => /-\d+\.webp$/.test(n)).sort()) {
    const [, name] = f.match(/^(.*)-\d+\.webp$/), m = await sharp(path.join(dir, f)).metadata();
    (out[name] ||= []).push({ url: `/assets/img/${f}`, w: m.width, h: m.height });
  }
  for (const k in out) out[k].sort((a, b) => a.w - b.w);
  return out;
}

export default function (cfg) {
  cfg.addDataExtension("yml", (t) => yaml.load(t));
  cfg.addPassthroughCopy({ "src/assets": "assets", files: "files" });
  cfg.addWatchTarget("./content/"); cfg.addWatchTarget("./photos/");
  cfg.addGlobalData("gallery", gallery);
  cfg.addGlobalData("pics", pics);
  cfg.addGlobalData("year", () => new Date().getFullYear());
  cfg.addGlobalData("siteUrl", process.env.SITE_URL || "");
  cfg.addGlobalData("hills", { w: W, h: H, paths: Array.from({ length: LAYERS }, (_, i) => ridge(i)) });
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  cfg.addFilter("me", (s) => esc(s).replace(/Raiff L\b/g, "<strong>Raiff L</strong>"));
  cfg.addFilter("byIds", (list, ids) => (ids || []).map((id) => list.find((p) => p.id === id)).filter(Boolean));
  cfg.addFilter("srcset", (sizes, prefix) => sizes.map((s) => `${prefix}${s.url.slice(1)} ${s.w}w`).join(", "));
  return {
    dir: { input: "src", includes: "_includes", data: "../content", output: "_site" },
    pathPrefix: process.env.BASE_PATH || "/",
    htmlTemplateEngine: "njk",
  };
}
