// Test the actual single-file game with deterministic inputs. No clock or GPU
// dependency in the simulation. Also exercise the visible title and records.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 0;
    });
    await page.goto(pathToFileURL(__dirname + "/Skywall-Rush.html").href);
    await page.evaluate(() => {
      muted = true;
      frame(then);
    });
    const click = (s) => page.locator(s).click();
    await click("#course");
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.evaluate(() => choice), 4);
    await click(".night[data-stage]");
    await click("#accept");
    await click("#go");
    assert(await page.evaluate(() => cup.offset === 840 && mode === "run"));
    await page.keyboard.press("Escape");
    await click("#back");
    await click("#course");
    await click('[data-mode="1"]');
    await click("#accept");
    await click("#go");
    const result = await page.evaluate(() => {
      function race() {
        const path = [];
        const seen = new Set();
        while (mode === "run" && distance < 1400) {
          const m = distance % period;
          if (
            (m > 23 - speed * 0.48 && m < 23) ||
            (m > 62 - speed * 0.48 && m < 62)
          )
            jump();
          const targets = objects.filter(
            (i) => i.s > distance - 1 && i.s < distance + 8 && !i.extra,
          );
          const focus = targets.find((i) => i.kind !== "block");
          const steer = (dir) => move(dir * (frontView ? -1 : 1));
          if (focus) {
            const want =
              focus.kind === "target" && isHuman() && !focus.protected
                ? [0, -1, 1].find((l) => targets.every((i) => l !== i.l))
                : focus.l;
            if (lane !== want) steer(Math.sign(want - lane));
            if (!seen.has(focus.s)) {
              path.push([focus.s, focus.kind, focus.l]);
              seen.add(focus.s);
            }
          }
          if (!committed && turnDue() < 16) steer(direction(turnIndex));
          tick(1 / 90);
          if (distance > 1220 && !finishGate.visible) frame(then);
        }
        frame(then);
        return {
          path,
          distance,
          mode,
          title: $("titleText").textContent,
          badge: $("award").textContent,
          gate: finishGate.visible,
        };
      }
      const first = race();
      start();
      const second = race();
      return [first, second];
    });
    assert.deepEqual(result[0], result[1]);
    assert.equal(result[0].distance, 1260);
    assert.equal(result[0].title, "CUP CLEAR!");
    assert(result[0].gate);
    assert.match(result[0].badge, /CROWN/);
    assert(
      await page.evaluate(
        () =>
          $("scorecard").getBoundingClientRect().width <= innerWidth &&
          $("summary").scrollWidth <= innerWidth,
      ),
    );
    await page.reload();
    await click("#records");
    assert.match(await page.locator("#bests").innerText(), /Crown · 9\/9/);
    await page.keyboard.press("Escape");
    assert(await page.evaluate(() => mode === "home" && !$("book").open));
    assert.deepEqual(errors, []);
    console.log(
      "Wall Cup passed twice. All nine crests, matching routes and a saved crown.",
    );
  } finally {
    await browser.close();
  }
})();
