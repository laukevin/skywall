"use strict";
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
const { mkdtempSync } = fs,
  { tmpdir } = require("os"),
  { join } = path;
const root = mkdtempSync(join(tmpdir(), "skywall-responsive-regressions-"));
fs.mkdirSync(root, { recursive: true });
const sizes = [
  [320, 568],
  [390, 844],
  [844, 390],
  [844, 340],
  [768, 1024],
  [1024, 768],
];
function point(e, v) {
  return (
    e.left >= v.left - 0.01 &&
    e.right <= v.right + 0.01 &&
    e.top >= v.top - 0.01 &&
    e.bottom <= v.bottom + 0.01
  );
}
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  const results = {
    sha: "30693d6f20e5476c33ac65ef42d889b67848d43b",
    cases: [],
    errors: [],
  };
  for (const kind of ["standalone", "source"]) {
    const dir = path.join(root, kind);
    fs.mkdirSync(dir, { recursive: true });
    for (const [width, height] of sizes) {
      const ctx = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1,
        isMobile: true,
        hasTouch: true,
      });
      const page = await ctx.newPage();
      page.setDefaultTimeout(10000);
      page.on("pageerror", (e) =>
        results.errors.push({ kind, width, height, error: e.message }),
      );
      const cdp = await ctx.newCDPSession(page);
      await page.addInitScript(() => {
        window.__frames = new Set();
        const r = requestAnimationFrame;
        window.requestAnimationFrame = (f) =>
          r.call(window, (t) => {
            if (!window.__frames.has(f)) f(t);
          });
        window.__frames.add = (t) => window.__frames.add(t);
      });
      await page.goto(
        "file://" +
          __dirname +
          "/" +
          (kind === "source" ? "index.html" : "Skywall-Rush.html"),
      );
      await page.waitForFunction(
        () =>
          document.readyState === "complete" &&
          !!document.querySelector("canvas"),
      );
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => document.fonts.ready);
      await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
      await page.locator("#records").focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("Escape");
      await page.evaluate(() => new Promise((r) => setTimeout(r, 350)));
      const measured = await page.evaluate(() => {
        const r = document.querySelector("#records").getBoundingClientRect(),
          v = visualViewport;
        const rect = {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        };
        const view = {
          left: v.offsetLeft,
          right: v.offsetLeft + v.width,
          top: v.offsetTop,
          bottom: v.offsetTop + v.height,
        };
        return {
          scale: v.scale,
          active: document.activeElement.id,
          rect,
          view,
          visible:
            rect.left >= view.left &&
            rect.right <= view.right &&
            rect.top >= view.top &&
            rect.bottom <= view.bottom,
          bookOpen: document.querySelector("#book").open,
          mode: document.body.classList.contains("playing") ? "run" : "home",
        };
      });
      measured.service = "native-scale2-records-restoration";
      measured.pass =
        measured.scale === 2 &&
        measured.active === "records" &&
        measured.visible &&
        !measured.bookOpen;
      results.cases.push({ kind, label: width + "x" + height, ...measured });
      await page.screenshot({
        path: path.join(dir, `records-${width}x${height}.png`),
      });
      await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
      await cdp.send("Emulation.setSafeAreaInsetsOverride", {
        insets: { top: 47, left: 47, bottom: 34, right: 47 },
      });
      await page.goto(
        "file://" +
          __dirname +
          "/" +
          (kind === "source" ? "index.html" : "Skywall-Rush.html"),
      );
      await page.waitForFunction(
        () =>
          document.readyState === "complete" &&
          !!document.querySelector("canvas"),
      );
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => {
        frontView = true;
        select(0);
        start();
      });
      await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
      await page.locator("#pause").focus();
      await page.keyboard.press("Space");
      const pause = await page.evaluate(() => {
        const el = document.activeElement,
          r = el.getBoundingClientRect(),
          v = visualViewport;
        return {
          id: el.id,
          text: el.textContent,
          mode: document.body.classList.contains("playing") ? "run" : "paused",
          rect: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
          view: {
            left: v.offsetLeft,
            right: v.offsetLeft + v.width,
            top: v.offsetTop,
            bottom: v.offsetTop + v.height,
          },
          scale: v.scale,
        };
      });
      pause.visible = point(pause.rect, pause.view);
      pause.safe =
        pause.rect.left >= 47 &&
        pause.rect.right <= width - 47 &&
        pause.rect.top >= 47 &&
        pause.rect.bottom <= height - 34;
      pause.pass =
        pause.mode === "paused" &&
        pause.text === "RESUME" &&
        pause.id === "go" &&
        pause.visible &&
        pause.safe;
      results.cases.push({
        kind,
        label: width + "x" + height,
        service: "paused-safe-focus",
        ...pause,
      });
      await page.screenshot({
        path: path.join(dir, `paused-${width}x${height}.png`),
      });
      console.log(
        kind,
        width + "x" + height,
        JSON.stringify({
          records: results.cases.at(-2),
          pause: results.cases.at(-1),
        }),
      );
      await ctx.close();
    }
  }
  await browser.close();
  fs.writeFileSync(
    path.join(root, "results.json"),
    JSON.stringify(results, null, 2),
  );
  console.log(
    JSON.stringify({
      cases: results.cases.length,
      pass: results.cases.filter((c) => c.pass).length,
      fail: results.cases.filter((c) => !c.pass).length,
      errors: results.errors,
      artifacts: root,
    }),
  );
  if (results.cases.some((c) => !c.pass) || results.errors.length)
    throw Error("Zoom restoration regression failures");
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
