# Skywall Rush

Open **Skywall-Rush.html** in a WebGL browser. It includes all assets and runs offline.

Use left/right arrows to select a figure, move between lanes and follow turns. Jump with Up or Space. Enter starts a run and Escape pauses. Steer in the indicated direction before the bend or the run ends. Lane changes still work throughout the turn. Touch controls use horizontal swipes and an upward swipe.

Humans dodge giants. Titan forms collect people. The first power-up appears at 38 metres. Later pickups are 700 or 840 metres apart. Gaps and turns still matter during a power-up.

## Development

Open index.html to use the source files. Run `python3 bundle.py` after editing to regenerate the single-file game. The renderer uses Three.js, with instanced meshes for the army and steam. The wall bends in turn-local coordinates once per affected tile. Only rigid transforms change while rounding that turn.

The WebAssembly module is embedded in bend.js. Browsers that block WebAssembly use the JavaScript implementation. After editing bend.wat, run `node build-bend.cjs` and rebuild the bundle. The builder uses the pinned WABT compiler through npx.

Run `node benchmark-bend.cjs` to check both implementations against the original vertex calculations and time the isolated bend routine. For a browser smoke test, install Playwright in a separate directory and use an installed Chrome browser.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" playwright
NODE_PATH="$deps/node_modules" node smoke.cjs
```

The test advances each of seven runners through 1,800 metres using simulated inputs and checks transformations and failures.
