import { copyFileSync, mkdirSync } from "node:fs";

const ROOT = import.meta.dir + "/..";
const OUT_DIR = `${ROOT}/dist`;

mkdirSync(OUT_DIR, { recursive: true });

const jsBuild = await Bun.build({
  entrypoints: [`${ROOT}/src/main.tsx`],
  outdir: OUT_DIR,
  target: "browser",
  format: "esm",
  minify: true,
});

if (!jsBuild.success) {
  for (const log of jsBuild.logs) {
    console.error(log.message);
  }
  throw new Error("Website JS bundle failed");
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

copyFileSync(`${ROOT}/src/index.html`, `${OUT_DIR}/index.html`);
console.log("Kveria website build complete.");
