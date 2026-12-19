// Exercise browser input handlers against the actual offline bundle.
// Advance the game clock explicitly so a slow test GPU cannot skip the input windows.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (const mobile of [false, true]) {
      const p = await browser.newPage({
        hasTouch: mobile,
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1100, height: 720 },
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      await p.addInitScript(() => {
        window.requestAnimationFrame = () => 0;
      });
      await p.goto(pathToFileURL(__dirname + "/Skywall-Rush.html").href);
      await p.evaluate(() => {
        muted = true;
        frame(then + 16);
      });
      const key = (k) => p.keyboard.press(k);
      const session = await p.context().newCDPSession(p);
      async function input(k) {
        if (!mobile) return key(k);
        const x = 191,
          y = 490;
        const send = (type, touchPoints) =>
          session.send("Input.dispatchTouchEvent", { type, touchPoints });
        await send("touchStart", [{ x, y }]);
        await send("touchMove", [
          {
            x: x + (k === "ArrowLeft" ? -85 : k === "ArrowRight" ? 85 : 0),
            y: y - (k === "Space" ? 98 : 0),
          },
        ]);
        await send("touchEnd", []);
      }
      const advance = async (m, expected = "run") => {
        const state = await p.evaluate((m) => {
          for (let i = 0; distance < m && mode === "run" && i < 500; i++)
            tick(1 / 120);
          frame(then);
          return [mode, distance];
        }, m);
        assert.equal(state[0], expected, JSON.stringify(state));
        if (expected === "run") assert(state[1] >= m);
      };
      await key("Escape");
      assert.equal(await p.evaluate(() => mode), "home");
      await input("ArrowRight");
      assert.equal(await p.evaluate(() => choice), 0);
      await key("Enter");
      await advance(13);
      await input("Space");
      await advance(39);
      assert(await p.evaluate(() => attack.visible && pressure === 0));
      await advance(52);
      await input("Space");
      await advance(65);
      await input("ArrowRight");
      assert(await p.evaluate(() => frontView && lane === -1));
      await key("Escape");
      await advance(76, "paused");
      const frozen = await p.evaluate(() => distance);
      await input("ArrowLeft");
      await p.evaluate(() => frame(then + 80));
      assert(await p.evaluate((f) => distance === f && lane === -1, frozen));
      await key("Escape");
      await advance(88);
      await input("ArrowLeft");
      assert(await p.evaluate(() => committed && lane === 0));
      await advance(110);
      await input("ArrowLeft");
      assert(await p.evaluate(() => frontView && lane === 1));
      await advance(132);
      await input("ArrowLeft");
      assert(await p.evaluate(() => !frontView && lane === 0));
      const orb = await p.evaluate(
        () => objects.find((i) => i.kind === "orb").l,
      );
      if (orb) await input(orb < 0 ? "ArrowLeft" : "ArrowRight");
      await advance(146);
      assert(
        await p.evaluate(() => founder.visible && army.every((a) => a.visible)),
      );
      await advance(206, "lost");
      assert.equal(await p.evaluate(() => $("titleText").textContent), "FELL!");
      await key("Enter");
      await advance(1);
      assert(
        await p.evaluate(
          () =>
            !frontView &&
            !boost &&
            !saved &&
            !pressure &&
            hero.visible &&
            army.every((a) => !a.visible),
        ),
      );
      await advance(53);
      await input("Space");
      await advance(104, "lost");
      assert.equal(
        await p.evaluate(() => $("titleText").textContent),
        "MISSED TURN",
      );
      await input("ArrowRight");
      await p.evaluate(() => frame(then + 16));
      assert(
        await p.evaluate(
          () =>
            mode === "home" &&
            !frontView &&
            !landing &&
            choice === 1 &&
            armin.visible,
        ),
      );
      assert.deepEqual(errors, []);
      console.log(mobile ? "Touch passed" : "Keyboard passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
