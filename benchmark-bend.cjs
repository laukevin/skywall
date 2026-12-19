// Run with Node 18+; optionally pass a JSON array of arrays of flat xyz values.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const src = fs.readFileSync(__dirname+'/bend.js','utf8');
const load = new Function("WebAssembly", src+"\nreturn bendWall");
const wasm = load(WebAssembly), fallback = load(undefined);
assert(wasm.usesWasm && !fallback.usesWasm);
const rawTiles = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2])).map(a=>new Float32Array(a)) :
  [Float32Array.from({length:9466*3},(_,i)=> i%3===2 ? -((i*7)%161)/8 : Math.sin(i)*23)];
const {min,max,cos,sin,PI}=Math;
const radius=56/PI;
function path(s) {
  const a = min(PI / 2, max(0, s / radius));
  return [radius * (1 - cos(a)) + max(0, s - 28),radius * sin(a) + min(0, s),a];
}
function original(dst, raw, offset, origin, dir){
 const [ox,oz,yaw]=path(origin),ca=cos(yaw),sa=sin(yaw);
 function at(ahead){
   const [px,pz,h]=path(origin+ahead),angle=(h-yaw)*dir;
   return [dir*((px-ox)*ca-(pz-oz)*sa),-((pz-oz)*ca+(px-ox)*sa),cos(angle),sin(angle),angle]
 }
 const cache=new Map();
 for(let i=0;i<raw.length;i+=3){
   let z=raw[i+2],u=raw[i],v=cache.get(z);
   if(!v){v=at(offset-z);cache.set(z,v)}
   dst[i]=v[0]+u*v[2];dst[i+2]=v[1]+u*v[3];
 }
}
let worst=0;
for(const raw of rawTiles){
 const reference=raw.slice(), result=raw.slice();
 for(const dir of [-1,1])for(const origin of [-70,-12.45,0,3.01,19.53,28,32])for(const base of [-10,10]){
   const args=[raw,base-origin,origin,dir];
   original(reference,...args);
   for(const f of [wasm,fallback]){
    f(result,...args);
    for(let i=0;i<raw.length;i++)worst=max(worst,Math.abs(result[i]-reference[i]));
   }
 }
}
assert(worst<1e-5);
console.log('Worst absolute error:',worst);
function time(fn){
 const out=rawTiles.map(raw=>raw.slice());
 const runs=300;
 const measurements=[];
 for(let j=0;j<8;j++){
  const t=performance.now();
  for(let k=0;k<runs;k++){
   const i=k%out.length;
   fn(out[i],rawTiles[i],k%2?10:-10,0,k%4<2?1:-1)
  }
  measurements.push((performance.now()-t)*1000/runs)
 }
 return measurements.sort((a,b)=>a-b)[4];
}
const old=time(original), optimized=time(wasm);
console.log({originalMicroseconds:old,wasmMicroseconds:optimized,ratio:old/optimized});
