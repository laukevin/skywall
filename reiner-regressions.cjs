/* Reiner artwork / overlay regression verdict. */
"use strict";
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");
const ROOT = process.cwd();
function chromePath() {
  for (const file of [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium", "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"])
    if (file && fs.existsSync(file)) return file;
  throw Error("Chrome not found; set CHROME to an installed binary.");
}
function check(condition, message) { assert.ok(condition, message); }
(async () => {
  const mime = {
    ".js": "text/javascript",
    ".css": "text/css",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ttf": "font/ttf",
  };
  const server = http.createServer((request, response) => {
    const name = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const file = path.resolve(ROOT, name === "/" ? "index.html" : `.${name}`);
    if (file !== ROOT + "/index.html" && !file.startsWith(ROOT + "/")) { response.writeHead(403); response.end(); return; }
    fs.readFile(file, (error, body) => {
      if (error) { response.writeHead(404); response.end(); return; }
      response.setHeader("Content-Type", mime[path.extname(file)] || "text/html");
      response.end(body);
    });
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const sourceUrl = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch({ executablePath: chromePath(), headless: true, args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "skywall-reiner-regressions-"));
  const errors = []; let cases = 0; let standaloneDirectory;
  try {
    for (const kind of ["source", "standalone"]) {
      let url = sourceUrl;
      if (kind === "standalone") {
        standaloneDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "skywall-reiner-isolated-"));
        const file = path.join(standaloneDirectory, "Skywall-Rush.html");
        fs.copyFileSync(path.join(ROOT, "Skywall-Rush.html"), file);
        url = `file://${file}`;
      }
      for (const [width, height] of [[320, 568], [390, 844], [844, 390]]) {
        const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
        await context.addInitScript(() => {
          matchMedia = (q) => ({ matches: q.includes("pointer: coarse"), media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } });
        });
        const page = await context.newPage(); page.on("pageerror", e => errors.push(`${kind}/${width}: ${e.stack}`));
        page.setDefaultTimeout(15000);
        page.setDefaultNavigationTimeout(15000);
        console.log(`START ${kind} ${width}x${height}`, { artifacts: out });
        if (kind === "standalone") {
          await context.route("http://**", route => route.abort());
          await context.route("https://**", route => route.abort());
        }
        await page.goto(url);
        // Freeze the scene without disabling the actual button/input handlers.
        await page.evaluate(() => { window.requestAnimationFrame = () => 0; frame(then + 1); });
        const initial = await page.evaluate(() => {
          // Compare the articulated scout uniform, excluding the unique heads.
          function scoutBody(model) {
            const [, trunk, ...limbs] = model.children[0].children;
            const pieces = [];
            for (const part of [trunk, ...limbs]) {
              part.traverse(o => {
                if (o.isMesh) pieces.push(o.geometry.attributes.position.count);
              });
            }
            const panels = trunk.children.filter(o => o.geometry?.attributes.position.usage === T.DynamicDrawUsage);
            model.pose(0, true);
            const hem = panels.map(o => o.geometry.attributes.position.getZ(94));
            model.pose(1.5, true);
            const flutter = panels.every((o, i) => o.geometry.attributes.position.getZ(94) !== hem[i]);
            model.pose(0, false);
            return { pieces, panels: panels.length, flutter };
          }
          function inspect(model) {
            const body = model.children[0], head = body.children[0];
            const shoulder = body.getObjectByName("right-shoulder");
            const hip = body.getObjectByName("left-hip");
            let sprites = 0;
            model.traverse(o => { if(o.isSprite) sprites++; });
            const sample = phase => {
              model.pose(phase, true);
              model.updateMatrixWorld(true);
              return [shoulder.rotation.x, shoulder.children[1].rotation.x,
                hip.rotation.x, hip.children[1].rotation.x];
            };
            // Both knees extend twice per stride. Sample the full cycle,
            // including the recovery phase, to measure the actual range.
            const poses = Array.from({length:32}, (_,i)=>sample(i/4));
            const swings = poses[0].map((_,i)=>{
              const angles=poses.map(p=>p[i]);
              return Math.max(...angles)-Math.min(...angles);
            });
            model.pose(0,false);
            const portrait = head.children.find(o=>o.material?.map);
            const {geometry} = portrait;
            geometry.computeBoundingBox();
            return {
              sprites,
              moving: swings.every((angle,i)=>angle > [1.4,0.3,1.4,1.5][i]),
              visible: body.visible && head.visible && shoulder.visible && hip.visible,
              depth: geometry.boundingBox.max.z - geometry.boundingBox.min.z,
              groundShadow: model.children.at(-1).material === softShadow,
              face: head.name,
            };
          }
          return {
            roster: [names.length,order.length,document.querySelectorAll("#pips i").length],
            overlay: !!document.querySelector("#power"),
            models: [inspect(reiner),inspect(armored)],
            uniform: scoutBody(reiner),
            scout: scoutBody(armin),
            pickup: !!armoredMask.getObjectByName("armored-mask"),
            distinct: titanPaint.get("armored").map !== titanPaint.get("attack").map,
          };
        });
        assert.deepEqual(initial.roster,[6,6,6]);
        assert.deepEqual(initial.uniform,initial.scout,"Reiner must use the shared scout body and joints");
        check(initial.uniform.panels === 2 && initial.uniform.flutter,"Reiner's coat must move with his stride");
        check(!initial.overlay && initial.pickup && initial.distinct,"Armored token or portrait mismatch");
        for(const rig of initial.models)
          check(rig.sprites === 0 && rig.moving && rig.visible && rig.groundShadow && rig.depth > 1,
            `${kind}/${width}: animated rig missing ${JSON.stringify(rig)}`);
        // Native keyboard next-navigation visits the original five then Reiner.
        await page.evaluate(() => select(-choice));
        for (let i = 0; i < 5; i++) { await page.locator("#plate").focus(); await page.keyboard.press("ArrowRight"); }
        check(await page.evaluate(() => choice === 5 && names[choice] === "Reiner"), "keyboard sixth selection");
        await page.locator("#next").click();
        check(await page.evaluate(() => choice === 0), "six-character wraparound");
        // Five actual native touch taps traverse the complete original roster.
        for (let i = 0; i < 5; i++) await page.locator("#next").tap();
        await page.evaluate(async () => {
          await document.fonts.ready;
          await $("logo").decode();
          // Capture the avatar after the selector's slide-in finishes.
          time = selectedAt + 0.35;
          lastStill = null;
          frame(then + 1);
        });
        const selected = await page.evaluate(() => {
          const r = document.querySelector("#next").getBoundingClientRect();
          return { selection: choice, mode, w: r.width, h: r.height, left: r.left, right: r.right, viewport: innerWidth, runnerVisible: reiner.visible && Math.abs(reiner.position.x) < 0.001, groundShadow: reiner.children.at(-1).visible, shown: reiner.getObjectByName("reiner-head").visible };
        });
        check(selected.selection === 5 && selected.mode === "home" && selected.shown && selected.runnerVisible && selected.groundShadow, `${kind}/${width}: Reiner selection/art/shadow ${JSON.stringify(selected)}`);
        check(selected.w >= 44 && selected.h >= 44 && selected.left >= 0 && selected.right <= width, `${kind}/${width}: touch layout`);
        await page.screenshot({ path: `${out}/${kind}-${width}-selector.png` });
        await page.locator("#plate").click();
        await page.evaluate(() => { time = 0.23; frame(then + 1); });
        check(await page.evaluate(() => viewer.visible && viewer.actor === reiner && choice === 5), "live closeup viewer");
        await page.screenshot({ path: `${out}/${kind}-${width}-viewer.png` });
        await page.locator("#closeUp").click();
        await page.locator("#go").click();
        check(await page.evaluate(() => mode === "run" && choice === 5), "Reiner start");
        const cameras = await page.evaluate(() => {
          const directions = [];
          for(const model of [reiner,armored]) {
            boost = model === armored ? 5 : 0;
            activeForm = boost ? armored : null;
            for(const reverse of [false,true]) {
              frontView = reverse;
              frame(then);
              const head = model.children[0].children[0];
              const towards = cam.position.clone().sub(head.getWorldPosition(new T.Vector3())).normalize();
              directions.push(head.getWorldDirection(new T.Vector3()).dot(towards));
            }
          }
          resetView();
          return directions;
        });
        check(cameras.every((v,i)=>i%2?v>.6:v<-.5),"face direction in chase/reverse views "+cameras);
        const armored = await page.evaluate(() => {
          clear();
          mode = "run"; boost = 0; activeForm = null; distance = 0;
          add("orb", lane, distance + 0.1);
          tick(0.016);
          const boostValue = boost, armor = activeForm === armored;
          boost = 1.1;
          tick(1.2);
          const expired = { boost, form: activeForm === null, overlay: document.querySelector("#power") };
          frame(then);
          const humanArt = reiner.visible && reiner.children[0].visible && !armored.visible;
          add("orb", lane, distance + 0.1);
          tick(0.016);
          frame(then);
          const groundedShadow = armored.children.at(-1);
          const ground = { body: armored.children[0].visible, shadow: groundedShadow.visible && groundedShadow.material === softShadow };
          air = 2.7;
          lastStill = null;
          frame(then);
          const airborne = {
            air,
            body: armored.children[0].visible,
            shadowIsSlot: armored.children.at(-1) === groundedShadow,
            shadowIsReal: groundedShadow.isMesh && groundedShadow.material === softShadow,
            shadowHidden: !groundedShadow.visible,
            airborneShadow: airShadow.visible,
          };
          air = 0;
          frame(then);
          const restoredGround = {
            body: armored.children[0].visible,
            shadow: groundedShadow.visible,
            air,
            jumpTime,
            armored: activeForm === armored,
            boost,
          };
          return { armor: activeForm === armored, visibleArmored: armored.visible, boostValue: boost, ground, airborne, restoredGround, expired, humanArt };
        });
        check(armored.armor && armored.visibleArmored && armored.boostValue === 10 && !armored.expired.overlay, `${kind}/${width}: Armored boost without front overlay ${JSON.stringify(armored)}`);
        check(armored.ground.body && armored.ground.shadow && armored.airborne.air > 0 && armored.airborne.body && armored.airborne.shadowIsSlot && armored.airborne.shadowIsReal && armored.airborne.shadowHidden && armored.airborne.airborneShadow && armored.restoredGround.body && armored.restoredGround.shadow && armored.restoredGround.air === 0 && armored.restoredGround.jumpTime === 0 && armored.restoredGround.armored, `${kind}/${width}: Armored body/shadow airborne semantics ${JSON.stringify(armored)}`);
        await page.screenshot({ path: `${out}/${kind}-${width}-armored.png` });
        check(armored.expired.boost === 0 && armored.expired.form && armored.humanArt, `${kind}/${width}: boost expiry preserves mechanic`);
        const expired = armored.expired;
        const scores = await page.evaluate(() => {
          stop(true); select(5 - choice); distance = 41; saved = 3;
          cup.result(true, false);
          const savedBook = readSlot("best-v1-5");
          document.querySelector("#records").click();
          const roster = [...document.querySelectorAll("#bests tr")].map(row => row.cells[0].textContent);
          const row = document.querySelector("#bests tr.selected")?.textContent || "";
          document.querySelector("#book").close();
          return { metres: savedBook?.metres, roster, row };
        });
        check(scores.metres === 41 && scores.roster.length === 6 && scores.roster[5] === "Reiner" && scores.row.includes("41 m"), "Reiner legacy score ledger");
        cases++;
        console.log(`${kind} ${width}x${height} PASS`, JSON.stringify({ selected, armored, expired }));
        await context.close();
      }
    }
    check(errors.length === 0, JSON.stringify(errors));
    const html = fs.readFileSync(path.join(ROOT, "Skywall-Rush.html"), "utf8");
    check(!html.includes('id="power"') && !/\$\(.power.\)/.test(html), "bundle has no Titan front overlay");
    const standaloneFiles = new Set(fs.readdirSync(standaloneDirectory));
    check(standaloneFiles.size === 1, "genuine single-artifact standalone test");
    console.log(`FINAL ${JSON.stringify({ cases, browserErrors: errors, artifacts: out, standaloneDirectory })}`);
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
