import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ROOT = `${import.meta.dir}/..`;
const OUT_DIR = `${ROOT}/dist`;

mkdirSync(OUT_DIR, { recursive: true });

const [jsBuild, themeBuild] = await Promise.all([
  Bun.build({
    entrypoints: [`${ROOT}/src/main.tsx`],
    outdir: OUT_DIR,
    target: "browser",
    format: "esm",
    minify: true,
  }),
  Bun.build({
    entrypoints: [`${ROOT}/src/theme.ts`],
    outdir: OUT_DIR,
    target: "browser",
    format: "iife",
    minify: true,
  }),
]);

for (const build of [jsBuild, themeBuild]) {
  if (!build.success) {
    for (const log of build.logs) {
      console.error(log.message);
    }
    throw new Error("Website JS bundle failed");
  }
}

const cssProc = Bun.spawnSync(
  [
    `${ROOT}/node_modules/.bin/tailwindcss`,
    "-i",
    `${ROOT}/src/styles/site.css`,
    "-o",
    `${OUT_DIR}/site.css`,
    "--minify",
  ],
  { cwd: ROOT, stdout: "pipe", stderr: "pipe" },
);

if (cssProc.exitCode !== 0) {
  console.error(new TextDecoder().decode(cssProc.stderr));
  throw new Error(`Website Tailwind CSS build failed: ${cssProc.exitCode}`);
}

const htmlSource = readFileSync(`${ROOT}/src/index.html`, "utf8");
const distHtml = htmlSource.replaceAll("./dist/", "./");
writeFileSync(`${OUT_DIR}/index.html`, distHtml, "utf8");

console.log("Kveria website build complete.");
