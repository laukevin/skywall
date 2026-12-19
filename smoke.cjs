const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright"),
  assert = require("assert");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1100, height: 720 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e));
    await p.goto(pathToFileURL(__dirname + "/Skywall-Rush.html").href);
    await p.waitForTimeout(300);
    assert(await p.evaluate(() => bendWall.usesWasm));
    await p.evaluate(() => {
      window.requestAnimationFrame = () => {};
    });
    await p.waitForTimeout(150);
    console.log(
      await p.evaluate(() => {
        muted = true;
        const results = [];
        for (let c of [4, 5, 3, 2, 1, 0, 6, 7]) {
          choice = c;
          mode = "home";
          start();
          let picks = [],
            last = 0;
          while (mode === "run" && distance < 1800) {
            const a = distance % 140;
            if (
              (a > 23 - speed * 0.53 && a < 23) ||
              (a > 62 - speed * 0.53 && a < 62)
            )
              jump();
            if (turnDue() < 15 && !committed) move(direction(turnIndex));
            const near = objects.filter(
              (i) => !i.extra && i.s > distance - 1 && i.s < distance + 7,
            );
            let target = near.find((i) => i.kind !== "block");
            if (target) {
              if (target.kind === "orb" || !isHuman() || boost) lane = target.l;
              else lane = [0, -1, 1].find((l) => near.every((i) => l !== i.l));
            }
            tick(0.025);
            if (boost > last) {
              picks.push(Math.floor(distance));
              frame(then);
              if (
                (c === 4 && !colossus.visible) ||
                (c === 5 && !captain.visible) ||
                (c === 3 && !attack.visible) ||
                (c === 6 && !cart.visible) ||
                (c === 7 && !ape.visible)
              )
                throw Error("wrong form");
            }
            last = boost;
          }
          results.push([c, distance, saved, turnIndex, picks]);
          if (mode !== "run" || turnIndex < 12 || picks.length < 3)
            throw Error(JSON.stringify(results));
        }
        for (const index of [0, 1]) {
          mode = "home";
          start();
          turnIndex = index;
          distance = 102 + 140 * index - 13;
          const sign = direction(index);
          move(-sign);
          if (lane !== -sign || committed)
            throw Error("Opposite steering blocked");
          move(sign);
          if (lane !== 0 || !committed) throw Error("Turn input ignored");
          move(sign);
          if (lane !== sign) throw Error("Lane locked after turn input");
          move(-sign);
          if (lane !== 0 || !committed)
            throw Error("Cannot steer back after turning");
          while (mode === "run" && turnIndex === index) tick(0.015);
          if (mode !== "run") throw Error("Correct turn failed");
          move(sign);
          if (lane !== sign) throw Error("Lane locked mid-bend");
          mode = "home";
          start();
          turnIndex = index;
          distance = 102 + 140 * index - 0.1;
          move(-sign);
          tick(0.015);
          if (mode !== "lost") throw Error("Wrong turn accepted");
        }
        for (const d of [10, 23, 62, 102]) {
          mode = "home";
          choice = 4;
          start();
          distance = d - 0.2;
          if (d === 10) {
            lane = objects[0].l;
            x = lane * 2.68;
          }
          tick(0.02);
          if (mode !== "lost") throw Error("no collision " + d);
          results.push($("titleText").textContent);
        }
        return results;
      }),
    );
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
