// Copies the current content from the existing portfolio into this repository.
//
//   npm run content:sync            rewrite src/content/portfolio.json and assets
//   npm run content:check           fail if they are out of date
//   ... -- --source /path/to/portfolio
//
// The existing portfolio stays the only place where content is edited until the
// CMS exists (ADR 0003 §2.2). Do not edit the generated files by hand.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const check = args.includes("--check");
const sourceFlag = args.indexOf("--source");
const source = resolve(sourceFlag >= 0 ? args[sourceFlag + 1] : join(root, "../portfolio"));

if (!existsSync(join(source, "src/data/index.js"))) {
  console.error(`No portfolio found at ${source}. Pass --source <folder>.`);
  process.exit(1);
}

const TRACKED = ["src/data", "public/screenshots/themed", "public/resume"];
const git = (...command) =>
  execFileSync("git", ["-C", source, ...command], { encoding: "utf8" }).trim();

if (git("status", "--porcelain", "--", ...TRACKED)) {
  console.error("The portfolio has uncommitted content changes. Commit them first.");
  process.exit(1);
}

register("./resolve-legacy.mjs", import.meta.url);
const load = (file) => import(pathToFileURL(join(source, "src/data", file)).href);
const { portfolioData } = await load("index.js");
const { getProjectCopy } = await load("projectCopy.js");
const { channels } = await load("channels.js");
const { featuredApps } = await load("home.js");

/** Icons are React components in the source. Keep only their names. */
const clean = (value) => {
  if (typeof value === "function") return value.name;
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, clean(item)]),
    );
  }
  return value;
};

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Bengali and Arabic text is kept for a later release. */
const translations = (entry) => (entry.i18n ? { translations: clean(entry.i18n) } : {});

/** The source writes "2026 · Completed" in one field. Keep the parts apart. */
const splitPair = (text, first, second) => {
  const [head, ...rest] = text.split(" · ");
  return { [first]: head, [second]: rest.join(" · ") || null };
};

// Same wording as the existing site's English labels.
const METRIC_LABELS = {
  "recruiter.mentorMembers": "community members",
  "recruiter.mentorGuided": "applicants guided in 2026",
  "recruiter.mentorSelected": "primary selections",
  "recruiter.mentorVisas": "admissions with visas",
};

const assets = new Set();
const asset = (path) => {
  assets.add(path);
  return `/${path}`;
};

const homeOrder = featuredApps.map((app) => app.projectId);

const projects = portfolioData.projects.map((project) => {
  const copy = getProjectCopy(project, "en");
  const image = (base) => ({
    small: asset(`${base}-800.webp`),
    large: asset(`${base}.webp`),
  });
  const { light, dark } = project.images;

  return {
    slug: project.id,
    title: copy.title,
    category: project.category,
    summary: copy.summary,
    build: copy.build,
    highlights: copy.points ?? [],
    description: project.overview,
    role: project.role,
    // Only a real length of time counts as a duration.
    period: /^\d+ weeks?$/i.test(project.duration ?? "")
      ? `${project.year}, ${project.duration.toLowerCase()}`
      : project.year,
    stage: project.status === "Completed" ? "completed" : "in-progress",
    status: "published",
    featured: homeOrder.includes(project.id),
    featuredOrder: project.featuredOrder,
    technologies: project.technologies.map((item) => item.name ?? item),
    architecture: project.architecture ?? [],
    challenges: project.challenges ?? [],
    lessonsLearned: project.lessonsLearned ?? [],
    futureImprovements: project.futureImprovements ?? [],
    features: project.features?.length ? project.features : (project.keyFeatures ?? []),
    apiEndpoints: project.apiEndpoints ?? [],
    githubUrl: project.githubUrl,
    liveUrl: project.liveUrl ?? null,
    images: {
      alt: copy.alt ?? `${copy.title} home screen`,
      light: image(light),
      dark: dark ? image(dark) : null,
      share: asset(project.screenshots[0].replace(/^\//, "")),
    },
    ...translations(project),
  };
});

const info = portfolioData.personalInfo;
const content = {
  source: {
    repository: "https://github.com/MSabbirHossen/MSabbirHossen.github.io",
    commit: git("log", "-1", "--format=%H", "--", ...TRACKED),
  },
  profile: {
    name: info.name,
    title: info.title,
    mission: info.mission,
    journey: info.journey,
    location: info.shortLocation,
    availability: info.statusBadge,
    availableFor: info.availability,
    email: info.email,
    whatsappUrl: info.whatsappUrl,
    whatsappNumber: info.whatsapp,
    resumeUrl: asset(info.resumeUrl.replace(/^\//, "")),
    languages: info.languages.map(({ name, level }) => ({ name, level })),
    values: info.values.map(({ title, desc }) => ({ title, description: desc })),
    vision: info.vision,
  },
  channels: channels.map(({ name, handle, href }) => ({ name, handle, href })),
  projects,
  experience: portfolioData.experience.map((item) => ({
    slug: item.id,
    ...splitPair(item.period, "period", "periodNote"),
    role: item.role,
    ...splitPair(item.company, "organization", "organizationNote"),
    summary: item.desc,
    outcomes: item.outcomes,
    technologies: item.technologies,
    projectSlug: item.projectSlug ?? null,
    metrics: (item.metrics ?? []).map(({ value, prefix = "", suffix = "", labelKey }) => {
      if (!METRIC_LABELS[labelKey]) throw new Error(`No label for metric ${labelKey}`);
      return {
        value: `${prefix}${value.toLocaleString("en")}${suffix}`,
        label: METRIC_LABELS[labelKey],
      };
    }),
    ...translations(item),
  })),
  education: portfolioData.education.map((item) => ({
    slug: slugify(item.degree),
    when: item.when,
    current: item.status === "In Progress",
    institution: item.institution,
    degree: item.degree,
    summary: item.desc,
    topics: item.topics,
    ...translations(item),
  })),
  certifications: portfolioData.certifications.map((item) => ({
    slug: slugify(item.title),
    title: item.title,
    issuer: item.issuer,
    type: item.type,
    year: item.date,
    credentialId: item.id ?? null,
    verificationUrl: item.link,
    skills: item.skills,
    ...translations(item),
  })),
  skills: portfolioData.skills.map((group) => ({
    slug: slugify(group.shortCategory ?? group.category),
    name: group.shortCategory ?? group.category,
    description: group.description,
    items: group.items.map((item) => ({
      name: item.name,
      description: item.description,
      learning: item.type !== "demonstrated",
      projectSlugs: item.projectSlugs ?? [],
    })),
  })),
  focus: portfolioData.currentFocus.map(({ title, description, topics }) => ({
    title,
    description,
    topics,
  })),
};

const outFile = join(root, "src/content/portfolio.json");
const json = `${JSON.stringify(content, null, 2)}\n`;
const same = (a, b) => existsSync(b) && readFileSync(a).equals(readFileSync(b));

const missing = [...assets].filter((path) => !existsSync(join(source, "public", path)));
if (missing.length) {
  console.error(`Missing in the portfolio:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}

const stale = [...assets].filter(
  (path) => !same(join(source, "public", path), join(root, "public", path)),
);
const jsonStale = !existsSync(outFile) || readFileSync(outFile, "utf8") !== json;

if (check) {
  if (jsonStale || stale.length) {
    console.error("Content is out of date. Run: npm run content:sync");
    for (const path of [...(jsonStale ? ["src/content/portfolio.json"] : []), ...stale]) {
      console.error(`  ${path}`);
    }
    process.exit(1);
  }
  console.log("Content is up to date.");
} else {
  writeFileSync(outFile, json);
  for (const path of stale) {
    mkdirSync(dirname(join(root, "public", path)), { recursive: true });
    copyFileSync(join(source, "public", path), join(root, "public", path));
  }
  const counts = ["projects", "experience", "education", "certifications", "skills"]
    .map((key) => `${content[key].length} ${key}`)
    .join(", ");
  console.log(`Synced ${counts}; ${stale.length} files copied.`);
}
