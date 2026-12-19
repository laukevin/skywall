// The three districts share one road mesh. Lighting, sky and lanterns crossfade
// over the last bend of each leg. Keep particles out of the gameplay RNG.
function makeJourney() {
  const palettes = [
    // sky, horizon, fog, sunlight, ambient, bounce, rim, sun strength, ambient strength
    [
      0x168bf2, 0xb4f4ff, 0x84d6ff, 0xffeed2, 0xfafaff, 0xffdfc2, 0x93caff,
      1.92, 1.44,
    ],
    [
      0x933e90, 0xffb746, 0xff9572, 0xffab56, 0xffe0b2, 0xd88fbe, 0xff8136,
      2.14, 1.23,
    ],
    [
      0x0e1452, 0x413587, 0x45469c, 0x80adff, 0x83b6ff, 0x9977ff, 0x5cbaff,
      1.15, 1.12,
    ],
  ].map((row) => row.map((c, i) => (i < 7 ? new T.Color(c) : c)));
  const night = { value: 0 },
    dusk = { value: 0 };
  const surface = painted.clone();
  surface.onBeforeCompile = (shader) => {
    shader.uniforms.midnight = night;
    shader.uniforms.sundown = dusk;
    shader.vertexShader =
      "varying vec3 tilePos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n tilePos=position;",
      );
    shader.fragmentShader =
      "varying vec3 tilePos; uniform float midnight,sundown;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec3 paint=diffuseColor.rgb;
      float warmth=midnight+.36*sundown;
      // Candle-coloured glass keeps its light even after the sun sets.
      if(paint.r>.994 && paint.g>.46 && paint.g<.57 && paint.b<.19){
        outgoingLight+=warmth*vec3(1.35,.35,.06);
      }
      // A pool of lantern light wraps down the coping stones and onto the path.
      float edge=max(0.,4.8-abs(tilePos.x));
      float dz=abs(tilePos.z+3.);
      float pool=exp(-.22*edge*edge-.13*dz*dz);
      outgoingLight+=warmth*pool*vec3(1.15,.45,.13)*paint;
      #include <opaque_fragment>
    `,
      );
  };
  for (const tile of tiles) tile.children[0].material = surface;
  // One draw call for drifting leaves at noon, golden embers at dusk and fireflies by night.
  const count = 84;
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(0.5),
    new T.MeshBasicMaterial({
      color: 0xffef66,
      fog: false,
      depthWrite: false,
      transparent: true,
    }),
    count,
  );
  sparks.frustumCulled = false;
  sparks.visible = false;
  scene.add(sparks);
  const bit = new T.Object3D(),
    skyTop = new T.Color(),
    skyLow = new T.Color();
  const dayLeaf = new T.Color(0xbadb40),
    sunLeaf = new T.Color(0xffce31),
    moonLeaf = new T.Color(0xffff9d);
  const sample = (p, i) => (p * 177.163 + i * 987.69) % 1;
  const flakes = Array.from({ length: count }, (_, i) => [
    sample(5, i) * 2 - 1,
    sample(9, i * 1.42),
    sample(6, i * 0.31),
  ]);
  let prev = -1;
  function paintSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, sky.height);
    gradient.addColorStop(0, skyTop.getStyle());
    gradient.addColorStop(0.23, skyLow.getStyle());
    gradient.addColorStop(0.84, scene.fog.color.getStyle());
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, sky.width, sky.height);
    if (night.value) {
      ctx.fillStyle = "#fffbe4";
      for (let j = 0; j < 128; j++) {
        ctx.globalAlpha = night.value * (0.4 + 0.6 * sample(1, j * 1.22));
        let x = sample(2, j * 0.31) * sky.width,
          y = sample(3, j * 0.7) * 180;
        ctx.fillRect(x, y, 2, 2);
        if (j % 9 === 0) {
          ctx.fillRect(x - 2, y + 0.5, 6, 1);
          ctx.fillRect(x + 0.5, y - 3, 1, 8);
        }
      }
      ctx.globalAlpha = 1;
    }
    outdoor.needsUpdate = true;
  }
  function light(metres) {
    const cycle = (metres + 48) / 420;
    const n = Math.floor(cycle),
      k = Math.round(Math.min(1, ((cycle - n) * 420) / 48) * 40);
    const code = (n % 3) * 41 + k;
    if (code === prev) return;
    prev = code;
    const from = palettes[(n + 2) % 3],
      to = palettes[n % 3];
    const a = k / 40,
      blend = a * a * (3 - 2 * a);
    [
      skyTop,
      skyLow,
      scene.fog.color,
      sun.color,
      hemi.color,
      hemi.groundColor,
      edge.color,
    ].forEach((color, i) => color.lerpColors(from[i], to[i], blend));
    sun.intensity = T.MathUtils.lerp(from[7], to[7], blend);
    hemi.intensity = T.MathUtils.lerp(from[8], to[8], blend);
    night.value = n % 3 === 0 ? 1 - blend : n % 3 === 2 ? blend : 0;
    dusk.value = n % 3 === 2 ? 1 - blend : n % 3 === 1 ? blend : 0;
    sparks.material.color
      .copy(dayLeaf)
      .lerp(sunLeaf, dusk.value)
      .lerp(moonLeaf, night.value);
    scene.fog.density = 0.0165 + 0.004 * night.value;
    paintSky();
  }
  function draw(metres, t) {
    sparks.visible = true;
    light(metres);
    for (let i = 0; i < count; i++) {
      const [x, y, z] = flakes[i];
      const drift = t * (0.9 + y * 0.76) + x * 10;
      const depth = (metres * 0.74 + z * 51) % 51;
      bit.position.set(
        x * 16 + sin(drift) * 2,
        1 + y * 8 + cos(drift * 1.5),
        depth - 42,
      );
      bit.rotation.set(drift, t * 3 + x, cos(drift * 2));
      const radius =
        (0.035 + 0.09 * y) * Math.min(1, depth / 4, (51 - depth) / 4);
      bit.scale.set(
        radius * 0.66,
        radius * (1.68 - night.value * 0.7),
        radius * 0.5,
      );
      bit.updateMatrix();
      sparks.setMatrixAt(i, bit.matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;
  }
  function reset() {
    prev = -1;
    sparks.visible = false;
    hemi.color.setHex(0xfff6ff);
    hemi.groundColor.setHex(0xffd6d3);
    edge.color.setHex(0xc4e9ff);
    scene.fog.color.setHex(0xfff1d9);
    scene.fog.density = 0.023;
  }
  return { draw, reset };
}
