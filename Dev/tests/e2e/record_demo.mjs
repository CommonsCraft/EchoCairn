// @module: echocairn.tests.e2e.recordDemo
// @purpose: Records a hard-cut 16:9 EchoCairn v0.1.0 demo reel showcasing sonar pings, Relay Cairns, Echo-Only veil, and Daily Shrine.
// @depends-on: playwright-core, node:child_process, node:fs, node:http, node:path
// @exports: none

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEV_ROOT = path.resolve(HERE, "../..");
const DIST_DIR = path.join(DEV_ROOT, "dist");
const OUT_DIR = path.join(DEV_ROOT, "docs", "tests");
const FRAMES_DIR = path.join(OUT_DIR, "demo_frames");
const MP4_OUT = path.join(OUT_DIR, "echocairn_v0_1_0_demo.mp4");

const MIME_MAP = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function findChromePath() {
  const candidates = [
    process.env["CHROME_PATH"],
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium"
  ].filter(Boolean);
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  throw new Error("No Chrome/Chromium executable found.");
}

function startStaticServer(rootDir) {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || "/").split("?")[0] || "/";
    const relPath = reqPath === "/" ? "index.html" : reqPath.replace(/^\/+/, "");
    const target = path.resolve(rootDir, relPath);
    if (!target.startsWith(path.resolve(rootDir)) || !fs.existsSync(target)) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME_MAP[path.extname(target)] || "application/octet-stream"
    });
    fs.createReadStream(target).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  const { server, port } = await startStaticServer(DIST_DIR);
  const browser = await chromium.launch({
    executablePath: findChromePath(),
    headless: false,
    args: ["--no-first-run", "--disable-gpu"]
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 810 } });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
    await page.waitForSelector("h1");
    await page.waitForTimeout(250);

    const framePaths = [];
    const snap = async (name) => {
      await page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      });
      await page.waitForTimeout(80);
      const target = path.join(FRAMES_DIR, `${name}.png`);
      await page.screenshot({ path: target });
      framePaths.push(target);
    };

    await snap("01_stage1_initial");

    await page.click("#btn-ping");
    await page.waitForTimeout(760);
    await snap("02_stage1_sonar_ping");

    await page.selectOption("#select-stage", "ch3-09-first-relay");
    await page.waitForTimeout(150);
    await page.click("#btn-ping");
    await page.waitForTimeout(760);
    await snap("03_relay_cairn_bounce");

    await page.click("#btn-contrast");
    await page.click("#btn-echo-only");
    await page.waitForTimeout(250);
    await snap("04_echo_only_high_contrast");

    await page.click("#btn-echo-only");
    await page.click("#btn-contrast");
    await page.click("#btn-daily");
    await page.waitForTimeout(150);
    await page.click("#btn-ping");
    await page.waitForTimeout(760);
    await snap("05_daily_shrine_ping");

    const concatList = path.join(FRAMES_DIR, "concat.txt");
    const lines = framePaths.map((fp) => `file '${fp}'\nduration 2.2`).join("\n");
    fs.writeFileSync(concatList, `${lines}\nfile '${framePaths[framePaths.length - 1]}'\n`, "utf8");

    const ff = spawnSync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatList,
        "-vf",
        "scale=1280:720:flags=lanczos,fps=24,format=yuv420p",
        "-c:v",
        "libopenh264",
        "-g",
        "12",
        "-b:v",
        "1800k",
        "-movflags",
        "+faststart",
        "-t",
        "11.0",
        MP4_OUT
      ],
      { stdio: "inherit" }
    );
    if (ff.status !== 0) {
      throw new Error(`ffmpeg failed with status ${ff.status}`);
    }
    const stat = fs.statSync(MP4_OUT);
    console.log(
      JSON.stringify({ ok: true, mp4: MP4_OUT, bytes: stat.size, frames: framePaths.length })
    );
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
