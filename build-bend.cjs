// Node.js 18+ with npm/npx, no project dependencies required.
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
process.chdir(__dirname);
const tmp = fs.mkdtempSync(require("node:path").join(require("node:os").tmpdir(), "wall-"));
const file = tmp + "/bend.wasm";
let bytes;
try {
 execFileSync('npx', ['--yes', '--package=wabt@1.0.39','wat2wasm','bend.wat','-o',file]);
 bytes=fs.readFileSync(file);
} finally {
 fs.rmSync(tmp,{recursive:true,force:true});
}
new WebAssembly.Module(bytes);
const js = fs.readFileSync('bend.js', 'utf8');
fs.writeFileSync('bend.js', js.replace(/const binary = "[^"]*";/, 'const binary = "' + bytes.toString('base64') + '";'));
