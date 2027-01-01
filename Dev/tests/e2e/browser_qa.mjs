// @module: echocairn.tests.e2e.browserQa
// @purpose: Visible Chrome Stage 2 E2E QA against built EchoCairn v0.1.0 bundle on 127.0.0.1.
// @depends-on: playwright-core, node:fs, node:http, node:path
// @exports: none

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEV_ROOT = path.resolve(HERE, "../..");
const DIST_DIR = path.join(DEV_ROOT, "dist");
const ARTIFACT_DIR = path.join(DEV_ROOT, "docs", "tests");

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
  if (!fs.existsSync(path.join(DIST_DIR, "index.html"))) {
    throw new Error("Missing Dev/dist/index.html - run vite build first.");
  }
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const { server, port } = await startStaticServer(DIST_DIR);
  const browser = await chromium.launch({
    executablePath: findChromePath(),
    headless: false,
    args: ["--no-first-run", "--disable-gpu"]
  });

  const consoleErrors = [];
  const pageErrors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(String(err)));

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
    await page.waitForSelector("h1");
    if ((await page.textContent("h1")) !== "EchoCairn") {
      throw new Error("Unexpected EchoCairn H1.");
    }

    const pwaStatus = await page.evaluate(async () => {
      const m = await fetch("./manifest.webmanifest");
      const s = await fetch("./sw.js");
      return { manifestOk: m.ok, swOk: s.ok };
    });
    if (!pwaStatus.manifestOk || !pwaStatus.swOk) {
      throw new Error(`PWA assets missing: ${JSON.stringify(pwaStatus)}`);
    }

    const customComboCount = await page.evaluate(
      () => document.querySelectorAll('[role="combobox"], [role="listbox"]').length
    );
    if (customComboCount !== 0) {
      throw new Error(`Expected 0 custom comboboxes, got ${customComboCount}`);
    }

    await page.click("#btn-ping");
    await page.waitForTimeout(120);
    const eastText = (await page.textContent("#compass-east")) || "";
    if (!eastText.includes("Bell")) {
      throw new Error(`Expected east compass readout to mention Bell, got: ${eastText}`);
    }
    if ((await page.locator(".sonar-ring").count()) < 1) {
      throw new Error("Expected sonar pulse ring SVG after ping.");
    }

    const shotPath = path.join(ARTIFACT_DIR, "echocairn_qa.png");
    await page.screenshot({ path: shotPath, fullPage: true });

    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(100);
    const victoryHidden = await page.locator("#victory-banner").isHidden();
    if (victoryHidden) {
      throw new Error("Expected victory banner after solving Stage 1 via keyboard arrows.");
    }

    await page.click("#btn-contrast");
    await page.click("#btn-echo-only");
    await page.waitForTimeout(80);
    const hcPressed = await page.getAttribute("#btn-contrast", "aria-pressed");
    const echoPressed = await page.getAttribute("#btn-echo-only", "aria-pressed");
    if (hcPressed !== "true" || echoPressed !== "true") {
      throw new Error("Expected High Contrast and Echo-Only toggles pressed.");
    }

    await page.click("#btn-daily");
    await page.waitForTimeout(100);
    const dailyHeading = (await page.textContent("#stage-heading")) || "";
    if (!dailyHeading.includes("Daily Shrine")) {
      throw new Error(`Expected Daily Shrine heading, got: ${dailyHeading}`);
    }

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    if (desktopOverflow) {
      throw new Error("Horizontal overflow detected at 1280x860.");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(120);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    if (mobileOverflow) {
      throw new Error("Horizontal overflow detected at 390x844 mobile viewport.");
    }

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Browser errors: console=${consoleErrors.join("; ")} page=${pageErrors.join("; ")}`
      );
    }

    console.log(JSON.stringify({ ok: true, version: "0.1.0", pwaStatus, shotPath }));
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
