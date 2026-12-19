// Rebuild the embedded module with: node build-bend.cjs
const bendWall = (() => {
  const binary = "AGFzbQEAAAABEQJgAXwBfGAIf3x8fHx8fHwAAwMCAAEFAwEAAQcRAgZtZW1vcnkCAARiZW5kAAEKtQICcgEBfCAAIACiIQFEH7gz5/Pnar0gAaJECW2oE0YS5j2gIAGiRORE9WdF5lq+oCABokQ0x1al4x3HPqAgAaJEGqABGqABKr+gIAGiRBEREREREYE/oCABokRVVVVVVVXFv6AgAaJEAAAAAAAA8D+gIACiC78BAgF/BXwgAEUEQA8LA0AgASAIKgIIu6EhCUQAAAAAAAAAAEQAAAAAAAA8QCAJpKUgA6MhCiADIAIgCCoCALuioSELIAMgBKFEAAAAAAAAAAAgCUQAAAAAAAA8QKGloCALRBgtRFT7Ifk/IAqhEACioSEMRAAAAAAAAAAAIAmkIAWhIAsgChAAoqAhDSAIIAIgDCAGoiANIAeioaK2OAIAIAggDSAGoiAMIAeioJq2OAIIIAhBDGoiCCAASQ0ACws=";
  let module, buffer;
  try {
    const bytes = Uint8Array.from(atob(binary), c => c.charCodeAt(0));
    module = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
    buffer = new Float32Array(module.memory.buffer);
  } catch {
    // Local file viewers may disallow WebAssembly through their content policy.
    module = null;
  }
  const r = 56 / Math.PI;
  function bend(dst, raw, offset, origin, dir) {
    const base = offset + origin;
    const yaw = Math.max(0, Math.min(28, origin)) / r;
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    const ox = r * (1 - ca) + Math.max(0, origin - 28);
    const oz = r * sa + Math.min(0, origin);
    if (module) {
      if (buffer.length < raw.length) {
        module.memory.grow(Math.ceil((raw.byteLength - buffer.byteLength) / 65536));
        buffer = new Float32Array(module.memory.buffer);
      }
      buffer.set(raw);
      module.bend(raw.byteLength, base, dir, r, ox, oz, ca, sa);
      dst.set(buffer.subarray(0, raw.length));
      return;
    }
    for (let i = 0; i < raw.length; i += 3) {
      const s = base - raw[i + 2];
      const a = Math.max(0, Math.min(28, s)) / r;
      const radius = r - dir * raw[i];
      const x = r - ox + Math.max(0, s - 28) - radius * Math.cos(a);
      const z = Math.min(0, s) - oz + radius * Math.sin(a);
      dst[i] = dir * (x * ca - z * sa);
      dst[i + 1] = raw[i + 1];
      dst[i + 2] = -(z * ca + x * sa);
    }
  }
  bend.usesWasm = Boolean(module);
  return bend;
})();
