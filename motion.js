// Local +Z is forward. Plant the foot, roll over the toe, then fold the
// knee under the hip on recovery. The scene scroll is arcade-scaled.
function solveLeg(rig, forward, drop, pitch, bend = 1) {
  const { hip, knee, ankle, upper, lower } = rig;
  const d = T.MathUtils.clamp(
    Math.hypot(forward, drop),
    Math.abs(upper - lower) + 0.001,
    upper + lower - 0.0001,
  );
  const a =
    Math.atan2(-forward, drop) -
    bend *
      Math.acos(
        T.MathUtils.clamp(
          (upper * upper + d * d - lower * lower) / (2 * upper * d),
          -1,
          1,
        ),
      );
  const b =
    bend *
    Math.acos(
      T.MathUtils.clamp(
        (d * d - upper * upper - lower * lower) / (2 * upper * lower),
        -1,
        1,
      ),
    );
  hip.rotation.x = a;
  knee.rotation.x = b;
  ankle.rotation.x = pitch - a - b;
}
function jointChain(hip, knee, ankle) {
  return {
    hip,
    knee,
    ankle,
    upper: -knee.position.y,
    lower: -ankle.position.y,
  };
}
// Move the sculpted boot and its fittings together. The new shin and knee
// have their own axes, so the sole can stay flat while the thigh rotates.
function runningLeg(hip, titan, coat, boot) {
  hip.name = hip.position.x < 0 ? "left-hip" : "right-hip";
  const upper = titan ? 0.39 : 0.315,
    lower = titan ? 0.359 : 0.303;
  const ankle = group(hip);
  const rest = titan ? 0.431 : 0.332;
  for (const part of [...hip.children]) {
    if (part === ankle) continue;
    part.geometry.computeBoundingBox();
    const box = part.geometry.boundingBox;
    if (
      part.position.y + (part.scale.y * (box.min.y + box.max.y)) / 2 <
      -(titan ? 0.33 : 0.208)
    ) {
      ankle.add(part);
      part.position.y += rest;
    }
  }
  hip.remove(ankle);
  const knee = group(hip, 0, -upper, 0);
  hip.remove(knee);
  ankle.position.y = -lower;
  const width = titan ? 0.373 : 0.292;
  ball(hip, coat, 0, -upper * 0.51, 0, width, upper * 1.49, width);
  ball(
    knee,
    boot,
    0,
    -lower * 0.43,
    0,
    width * 0.805,
    lower * 1.35,
    width * 0.83,
  );
  ball(
    knee,
    titan ? boot : 0x372735,
    0,
    0,
    0.047,
    width * 0.91,
    width * 0.82,
    width * 0.85,
  );
  for (const side of [-1, 1]) {
    const w = side * width;
    etchedArc(
      knee,
      [
        [w * 0.28, 0.008, -width * 0.33],
        [w * 0.34, -lower * 0.36, -width * 0.235],
        [w * 0.24, -lower * 0.91, -width * 0.26],
      ],
      0.012,
      titan ? 0xffcca0 : 0xcb8651,
      0.004,
    );
  }
  if (!titan) {
    ball(hip, 0x55323a, 0, -0.233, 0, 0.306, 0.085, 0.315);
    ball(knee, 0x99623e, 0, -0.105, 0, 0.257, 0.079, 0.264);
  }
  bake(hip);
  bake(knee);
  bake(ankle);
  hip.add(knee);
  knee.add(ankle);
  return jointChain(hip, knee, ankle);
}
function runningArm(shoulder, titan, sleeve) {
  shoulder.name = shoulder.position.x < 0 ? "left-shoulder" : "right-shoulder";
  const cut = titan ? 0.347 : 0.245;
  const elbow = group(shoulder);
  shoulder.remove(elbow);
  for (const part of [...shoulder.children]) {
    part.geometry.computeBoundingBox();
    const bounds = part.geometry.boundingBox;
    if (
      part.position.y + (part.scale.y * (bounds.min.y + bounds.max.y)) / 2 <
      -cut
    ) {
      elbow.add(part);
      part.position.y += cut;
    }
  }
  const w = titan ? 0.41 : 0.266;
  elbow.position.y = titan ? -0.394 : -0.331;
  ball(shoulder, sleeve, 0, elbow.position.y * 0.77, 0, w, 0.391, w);
  ball(elbow, sleeve, 0, -0.058, 0, w, 0.319, w);
  bake(shoulder);
  bake(elbow);
  shoulder.add(elbow);
  return { shoulder, elbow };
}
// Cadence, forward inclination, shoulder twist, lift, arm drive, elbow fold.
// Human strides share makeFigure's IDs. Keep Titan bindings outside that range.
const titanStride = { attack: 5, colossal: 6, armored: 7 };
const strides = [
  [1.045, 0.137, 0.212, 0.122, 0.85, 1.05], // Armin
  [1.02, 0.235, 0.293, 0.093, 1.01, 1.19], // Eren
  [0.95, 0.161, 0.194, 0.099, 0.757, 0.89], // Pieck
  [0.905, 0.105, 0.223, 0.073, 0.81, 0.814], // Zeke
  [0.96, 0.198, 0.27, 0.095, 0.94, 1.18], // Reiner
  [0.925, 0.267, 0.354, 0.125, 1.114, 0.72], // Attack
  [0.684, 0.097, 0.191, 0.065, 0.696, 0.465], // Colossal
  [0.795, 0.288, 0.243, 0.098, 0.85, 0.91], // Armored
];
function runnerPose(
  body,
  head,
  trunk,
  legs,
  arms,
  id,
  t,
  run,
  lift = 0,
  bank = 0,
) {
  const [rate, lean, twist, bounce, drive, fold] = strides[id],
    armored = id === titanStride.armored,
    colossal = id === titanStride.colossal,
    titan = id >= titanStride.attack;
  const cycle = t * rate,
    beat = sin(cycle),
    stride = cos(cycle - 0.74);
  const load = 0.5 + 0.5 * cos(2 * cycle - 1.91);
  const ground = run ? 1 - lift : 0;
  const rest = titan ? 0.302 : 0.237;
  const rise = run ? bounce * (0.73 - load) + 0.021 * lift : 0.012 * sin(t);
  body.position.set(run ? 0.048 * stride * ground : 0, rest + rise, 0);
  body.rotation.set(0, 0, run ? -0.049 * stride * ground : 0.018 * sin(t));
  const turn = run ? twist * beat * ground : -0.043 * sin(t * 0.54);
  const pitch = run
    ? lean +
      (0.54 - load) * 0.074 +
      0.047 * lift +
      (armored ? 0.061 * load ** 3 * ground : 0)
    : 0.012 * cos(t);
  trunk.rotation.set(pitch, turn, 0.038 * stride * ground);
  head.position.set(
    0.043 * turn,
    (titan ? 1.798 : 1.745) - 0.095 * pitch,
    0.93 * pitch,
  );
  head.rotation.set(
    run
      ? (frontView ? -0.179 : -0.023) +
          0.033 * cos(2 * cycle - 0.63) +
          lift * 0.096
      : 0.029 * sin(t * 0.51),
    -0.35 * turn - 0.19 * bank + 0.047 * sin(t * 0.39),
    -0.64 * body.rotation.z + 0.036 * bank,
  );
  for (let j = 0; j < 2; j++) {
    const sign = j ? 1 : -1,
      phase = cycle + j * pi,
      u = phase / (2 * pi) - Math.floor(phase / (2 * pi));
    const leg = legs[j],
      { shoulder, elbow } = arms[j];
    const stance = colossal ? 0.414 : armored ? 0.385 : 0.33;
    const swing = Math.max(0, (u - stance) / (1 - stance));
    const recovery = sin(pi * swing);
    const reach = (titan ? 0.338 : 0.286) * (colossal ? 0.806 : 1);
    let z =
      reach *
      (u < stance
        ? 1 - (2 * u) / stance
        : -cos(pi * swing) - 0.364 * sin(2 * pi * swing));
    const clearance = (titan ? 0.445 : 0.39) * recovery ** 1.5;
    const groundY =
      leg.hip.position.y +
      body.position.y +
      leg.hip.position.x * body.rotation.z -
      (titan ? 0.181 : 0.146);
    let drop = groundY - clearance;
    let roll = recovery * (1.126 - 0.884 * swing);
    if (!run) {
      z = sign * 0.069;
      drop = groundY;
      roll = 0;
    }
    if (lift) {
      z += (sign * 0.265 - z) * lift;
      drop += ((j ? 0.246 : 0.33) - drop) * lift;
      roll += ((j ? 0.02 : 0.935) - roll) * lift;
    }
    solveLeg(leg, z, drop, roll);
    const pump = cos(phase + (armored ? 0.11 : 0.34)),
      back = sin(phase - 0.59);
    shoulder.position.z = pitch * 0.934 - sign * turn * (titan ? 0.541 : 0.36);
    shoulder.position.y = (titan ? 1.107 : 0.959) + ground * 0.045 * back;
    shoulder.rotation.set(
      run
        ? 0.261 + drive * pump * ground + lift * sign * 0.735
        : 0.09 + 0.077 * sin(t + sign),
      -sign * (run ? 0.263 + 0.183 * pump : 0.031),
      sign *
        ((armored ? 0.49 : titan ? 0.386 : 0.217) +
          0.105 * back * ground +
          0.509 * lift),
      "YXZ",
    );
    elbow.rotation.set(
      run ? -fold + 0.179 * back - 0.163 * lift : -0.31 - 0.072 * sin(t + sign),
      0,
      -sign * 0.086,
    );
  }
}
// Rebind clones once so all Rumbling members can animate independently
// while the instance buffers still share their mesh data.
function bindTitan(root, id) {
  const body = root.children[0],
    [head, trunk, left, armL, right, armR] = body.children;
  const legs = [left, right].map((hip) => {
    const knee = hip.children[1];
    return jointChain(hip, knee, knee.children[1]);
  });
  const arms = [armL, armR].map((shoulder) => ({
    shoulder,
    elbow: shoulder.children[1],
  }));
  root.pose = (t, run, lift, bank) =>
    runnerPose(body, head, trunk, legs, arms, id, t, run, lift, bank);
  return root;
}

// Sculpt a flattened, swept lock along a curve. Tapering both in width
// and depth keeps the ends sharp in profile as well as from the front.
function hairLock(parent, paint, points, width, depth, glint) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const shape = new T.SphereGeometry(1, 12, 14);
  const v = shape.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const t = Math.acos(T.MathUtils.clamp(v.getY(i), -1, 1)) / pi;
    const center = path.getPoint(t),
      axis = path.getTangent(t);
    const taper = 1.39 - 1.12 * t;
    const side = v.getX(i) * width * taper;
    v.setXYZ(
      i,
      center.x - side * axis.y,
      center.y + side * axis.x,
      center.z + v.getZ(i) * depth * taper,
    );
  }
  shape.computeVertexNormals();
  mesh(parent, shape, paint, 0, 0, 0, 1, 1, 1);
  if (glint) {
    const pts = [0.21, 0.34, 0.49, 0.68, 0.91].map((t) => {
      const q = path.getPoint(t);
      return [q.x, q.y, q.z + 0.99 * depth * sin(t * pi) * (1.39 - 1.12 * t)];
    });
    etchedArc(parent, pts, 0.009, glint, 0.001);
  }
}
function almond(parent, paint, w, h, z, depth) {
  const shape = new T.SphereGeometry(0.5, 28, 16);
  const v = shape.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i);
    v.setY(i, y * (1 - 0.37 * (x * 2) ** 2) * (y < 0 ? 0.8 : 1));
  }
  shape.computeVertexNormals();
  mesh(parent, shape, paint, 0, 0, z, w, h, depth);
}

// A pinned strip along each jacket seam. Sample the travelling fold at
// successive distances from the pin, so only the free hem gets full lift.
function coatPanels(trunk, id) {
  const long = id === 2 || id === 3;
  const cloth = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.91,
    side: T.DoubleSide,
  });
  cloth.onBeforeCompile = satin.onBeforeCompile;
  const panels = [-1, 1].map((side) => {
    const geo = new T.PlaneGeometry(1, 1, 8, 10);
    const pos = geo.attributes.position;
    pos.setUsage(T.DynamicDrawUsage);
    const colors = [];
    const pigment = new T.Color(
      [0x435845, 0x304e44, 0xc49d89, 0xe5d5bd, 0x45533e][id],
    );
    for (let i = 0; i < pos.count; i++) {
      const col = i % 9,
        row = Math.floor(i / 9);
      const ink = col === 0 || col === 8 || row === 10;
      const stitch = col === 1 || row === 9;
      colors.push(
        ...(ink
          ? new T.Color(0x251b21)
          : stitch
            ? pigment.clone().multiplyScalar(1.6)
            : pigment
        ).toArray(),
      );
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const panel = new T.Mesh(geo, cloth);
    panel.frustumCulled = false;
    trunk.add(panel);
    return { geo, pos, side };
  });
  return (t, run, jump, lean) => {
    for (const { geo, pos, side } of panels) {
      const wind = run ? 0.83 + jump * 0.17 : 0.15;
      for (let i = 0; i < pos.count; i++) {
        const u = (i % 9) / 8 - 0.5,
          v = Math.floor(i / 9) * 0.1;
        const wave = sin(t * 0.83 - 3.4 * v + side * 0.94);
        const flare = (long ? 0.645 : 0.51) * v;
        const fold = cos(8 * u + wave * v) * (0.031 + 0.036 * v);
        pos.setXYZ(
          i,
          side * (0.201 + v * 0.109 + u * (0.271 + 0.212 * v)) +
            v * v * (lean * 0.125 + 0.078 * wave),
          (long ? 0.722 : 0.874) -
            flare * (1 - 0.38 * wind) +
            u * v * 0.194 +
            v * v * (0.074 * wave + fold) * wind,
          -0.144 - flare * (0.194 + wind * 0.835) + fold,
        );
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }
  };
}
