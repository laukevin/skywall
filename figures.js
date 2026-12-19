// Rounded vinyl figures. Each articulated piece is merged once at creation.
function makeFigure(id) {
  const [base, lock, coat, trim, iris, skinTone] = [
    [0xe19f33, 0xffd45c, 0x975329, 0xf2e2ba, 0x50baff, 0xffd4aa],
    [0x1c1824, 0x2e2732, 0x99542d, 0xe2ceab, 0x46c3b2, 0xffc595],
    [0x777eac, 0xd3d8ed, 0x2e3458, 0x4bcbec, 0x5aa9f8, 0xd9875e],
    [0x211b21, 0x38292c, 0xe2cfbf, 0xffffff, 0x69463f, 0xffcdaa],
    [0xb48a49, 0xe3bf72, 0xdfd3c0, 0xfff8ec, 0x70a0b2, 0xf2bd8d],
  ][id];
  const brass = 0xffb737,
    ink = 0x25172a,
    boots = 0x462533;
  const root = group(),
    body = group(root),
    head = group(body, 0, 1.864, 0),
    trunk = group(body);
  const orb = (p, c, x, y, z, w, h, d, detail = 14) =>
    mesh(
      p,
      new T.SphereGeometry(0.5, detail, Math.round(detail * 0.72)),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
    );
  function line(p, c, r, ...points) {
    const curve = new T.CatmullRomCurve3(
      points.map((a) => new T.Vector3(...a)),
    );
    return mesh(
      p,
      new T.TubeGeometry(curve, 12, r, 8, false),
      c,
      0,
      0,
      0,
      1,
      1,
      1,
    );
  }
  // Vary the cross section and curve of each fringe lock.
  function strand(x, y, z, w, h, d, sweep, c = lock) {
    const geo = new T.SphereGeometry(0.5, 20, 16),
      a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const t = 0.5 - a.getY(i);
      a.setXYZ(
        i,
        a.getX(i) * w * (1.35 - 0.65 * t) + sweep * (t * t - 0.25),
        a.getY(i) * h,
        a.getZ(i) * d + 0.13 * Math.sin(t * pi) - 0.22 * (1 - t) ** 2,
      );
    }
    geo.computeVertexNormals();
    mesh(head, geo, c, x, y, z, 1, 1, 1);
  }
  orb(head, base, 0, 0.075, -0.127, 1.92, 1.747, 1.752, 36);
  orb(head, skinTone, 0, -0.054, 0.08, 1.799, 1.522, 1.617, 42);
  for (let s of [-1, 1]) {
    orb(head, skinTone, s * 0.862, -0.182, 0.042, 0.327, 0.418, 0.279, 20);
    orb(head, 0xe97a69, s * 0.916, -0.182, 0.141, 0.164, 0.23, 0.077);
    if (id === 2)
      orb(head, brass, s * 0.928, -0.351, 0.134, 0.106, 0.106, 0.106);
    let eye = group(head, s * 0.337, -0.151, 0.826);
    eye.rotation.y = s * 0.353;
    eye.rotation.x = 0.092;
    orb(eye, ink, 0, 0, 0, 0.296, 0.339, 0.104, 28);
    orb(eye, iris, 0, -0.043, 0.022, 0.237, 0.211, 0.082, 22);
    orb(eye, 0x281827, 0, 0.008, 0.042, 0.209, 0.217, 0.066, 20);
    orb(eye, 0xffffff, -0.047, 0.057, 0.073, 0.081, 0.084, 0.032);
    orb(eye, 0xfffaf6, 0.053, 0.026, 0.075, 0.04, 0.04, 0.014);
    orb(
      eye,
      0xff786e,
      s * 0.147,
      -0.175,
      -0.005,
      0.162,
      0.074,
      0.04,
      18,
    ).rotation.y = s * 0.231;
    orb(
      eye,
      id === 2 ? base : ink,
      s * 0.013,
      0.221,
      -0.004,
      0.268,
      0.054,
      0.047,
      20,
    ).rotation.z = s * (id === 1 ? 0.39 : id === 3 ? -0.11 : 0.18);
    if (id === 3)
      line(
        eye,
        ink,
        0.017,
        [s * 0.112, 0.074, 0.015],
        [s * 0.15, 0.085, 0],
        [s * 0.18, 0.112, -0.005],
      );
    strand(
      s * 0.771,
      0.224,
      0.324,
      0.331,
      id === 3 ? 1.414 : 0.917,
      0.381,
      s * 0.045,
    );
    for (let i = 0; i < 4; i++) {
      const a = 0.35 + i * 0.424;
      orb(
        head,
        i % 2 ? base : lock,
        s * 0.701 * sin(a),
        id === 0 ? 0.08 : 0.258,
        -0.704 * cos(a) - (id === 0 ? 0.175 : 0.104),
        0.527,
        id === 0 ? 1.54 : 1.25 - i * 0.043,
        0.491,
        20,
      ).rotation.z = -s * 0.16;
    }
  }
  const smile = id === 1 || id >= 3 ? -0.017 : 0.047;
  line(
    head,
    0x602734,
    0.016,
    [-0.084, -0.358 + smile, 0.823],
    [0, -0.358, 0.829],
    [0.084, -0.358 + smile, 0.823],
  );
  if (id === 0) {
    for (let j = -3; j <= 3; j++) {
      let x = j * 0.205;
      strand(
        x,
        0.462 - 0.12 * x * x,
        0.651 - 0.46 * x * x,
        0.365,
        0.837 + 0.065 * cos(j * 2),
        0.442,
        0.018,
        j % 2 ? lock : 0xffda68,
      );
    }
    for (let s of [-1, 1]) {
      strand(s * 0.786, 0.078, 0.364, 0.381, 1.219, 0.51, s * 0.028);
      orb(head, lock, s * 0.653, 0.027, -0.12, 0.687, 1.359, 1.09, 26);
    }
  } else if (id === 1) {
    for (let s of [-1, 1])
      for (let j = 0; j < 3; j++)
        strand(
          s * (0.096 + 0.222 * j),
          0.481 - 0.017 * j * j,
          0.599 - 0.061 * j * j,
          0.446,
          0.882,
          0.447,
          s * (j === 1 ? 0.065 : 0.279),
          j === 1 ? base : lock,
        );
    strand(-0.056, 0.541, 0.696, 0.336, 1.063, 0.36, 0.18);
  } else if (id === 2) {
    for (let i = -2; i <= 2; i++)
      strand(
        i * 0.228,
        0.521 - 0.026 * i * i,
        0.57 - 0.046 * i * i,
        0.447,
        0.853 - i * 0.056,
        0.472,
        -0.347,
        i % 2 ? lock : 0xbac4e4,
      );
    orb(head, lock, 0.453, 0.749, -0.489, 0.811, 0.772, 0.811, 24);
    orb(head, trim, 0.358, 0.632, -0.417, 0.768, 0.327, 0.78, 24);
  } else if (id === 3) {
    // Long center-parted waves framing Pieck's cheeks.
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        strand(
          s * (0.25 + 0.196 * j),
          0.565 - j * 0.065,
          0.56 - j * 0.093,
          0.551,
          0.796,
          0.481,
          s * 0.481,
          j === 1 ? base : lock,
        );
        orb(
          head,
          j === 1 ? base : lock,
          s * (0.76 - 0.162 * j),
          -0.303,
          -0.308 - 0.19 * j,
          0.493,
          1.94,
          0.679,
          24,
        ).rotation.z = s * 0.116;
      }
      line(
        head,
        lock,
        0.121,
        [s * 0.798, 0.22, 0.34],
        [s * 0.748, -0.33, 0.389],
        [s * 0.867, -0.811, 0.147],
        [s * 0.693, -1.163, 0.157],
      );
    }
    for (let j = -2; j <= 2; j++)
      orb(
        head,
        j % 2 ? base : lock,
        j * 0.221,
        -0.32,
        -0.664,
        0.478,
        1.972,
        0.573,
        22,
      );
  } else {
    const beard = 0xb88a45,
      metal = 0x40373c;
    for (let s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        strand(
          s * (0.208 + 0.201 * j),
          0.52 - 0.046 * j,
          0.587 - 0.079 * j,
          0.453,
          0.872,
          0.474,
          s * 0.38,
          j === 1 ? base : lock,
        );
      mesh(
        head,
        new T.TorusGeometry(0.233, 0.018, 10, 40),
        metal,
        s * 0.337,
        -0.152,
        0.95,
        1,
        1,
        1,
      );
      line(
        head,
        metal,
        0.015,
        [s * 0.559, -0.094, 0.95],
        [s * 0.78, -0.089, 0.58],
        [s * 0.916, -0.06, 0.142],
      );
      line(
        head,
        metal,
        0.012,
        [0, 0.12, 0.953],
        [s * 0.41, 0.12, 0.953],
        [s * 0.467, 0.042, 0.958],
      );
      for (let j = 0; j <= 7; j++) {
        let a = j * 0.175;
        orb(
          head,
          beard,
          s * 0.701 * sin(a),
          -0.689 + 0.342 * (1 - cos(a)),
          0.57 * cos(a) + 0.069,
          0.298,
          0.398,
          0.243,
          18,
        );
      }
      orb(
        head,
        beard,
        s * 0.101,
        -0.31,
        0.848,
        0.266,
        0.092,
        0.096,
        20,
      ).rotation.z = -s * 0.338;
      orb(head, beard, s * 0.184, -0.425, 0.773, 0.078, 0.251, 0.102);
    }
    line(
      head,
      metal,
      0.018,
      [-0.105, -0.121, 0.964],
      [0, -0.084, 0.972],
      [0.105, -0.121, 0.964],
    );
    orb(head, beard, 0, -0.53, 0.739, 0.114, 0.158, 0.087);
    box(trunk, 0x18212f, 0, 0.786, 0.339, 0.096, 0.393, 0.049);
    for (let s of [-1, 1])
      box(
        trunk,
        0xfffaf0,
        s * 0.114,
        0.857,
        0.326,
        0.12,
        0.314,
        0.048,
      ).rotation.z = -s * 0.412;
  }
  orb(trunk, coat, 0, 0.743, 0, 0.799, 0.877, 0.639, 26);
  orb(trunk, ink, 0, 0.491, 0, 0.73, 0.172, 0.59, 18);
  orb(trunk, trim, 0, 1.078, 0, 0.997, 0.254, 0.881, 24);
  box(trunk, brass, 0, 0.498, 0.302, 0.152, 0.104, 0.064);
  line(
    trunk,
    trim,
    0.017,
    [0, 0.941, 0.306],
    [0, 0.773, 0.326],
    [0, 0.555, 0.286],
  );
  for (let j = 0; j < 3; j++)
    orb(trunk, brass, 0.069, 0.633 + j * 0.12, 0.314, 0.048, 0.048, 0.043);
  // A small backpack with straps and clasp is visible from chase camera.
  orb(trunk, boots, 0, 0.75, -0.267, 0.657, 0.647, 0.314, 20);
  orb(
    trunk,
    id === 1 ? 0x99542d : coat,
    0,
    0.779,
    -0.307,
    0.589,
    0.54,
    0.31,
    20,
  );
  orb(trunk, trim, 0, 0.883, -0.429, 0.479, 0.196, 0.11);
  orb(trunk, brass, 0, 0.825, -0.484, 0.09, 0.09, 0.039);
  let legs = [],
    arms = [];
  for (let s of [-1, 1]) {
    let arm = group(body, s * 0.367, 0.959, 0),
      leg = group(body, s * 0.184, 0.467, 0);
    orb(leg, ink, 0, -0.117, 0, 0.311, 0.446, 0.321, 18);
    orb(leg, boots, 0, -0.317, 0.066, 0.337, 0.318, 0.448, 20);
    orb(leg, 0x9d5c39, 0, -0.24, 0, 0.342, 0.086, 0.346);
    orb(arm, coat, 0, -0.166, 0, 0.313, 0.5, 0.368, 18);
    orb(arm, trim, 0, -0.31, 0.015, 0.302, 0.124, 0.322);
    orb(
      arm,
      id === 2 ? boots : skinTone,
      0,
      -0.414,
      0.039,
      0.277,
      0.286,
      0.284,
      18,
    );
    arm.rotation.z = s * 0.325;
    if (id === 2) {
      box(arm, brass, 0, -0.421, -0.151, 0.281, 0.086, 0.066);
      box(arm, 0xbbeafe, 0, -0.421, -0.62, 0.134, 0.05, 0.919);
    }
    legs.push(bake(leg));
    arms.push(bake(arm));
  }
  bake(head);
  bake(trunk);
  root.pose = (t, run) => {
    const f = sin(t);
    body.position.y = run ? 0.137 * Math.abs(f) : 0.016 * (1 + f);
    body.rotation.z = 0.026 * f;
    head.rotation.y = 0.082 * f;
    head.rotation.x = run ? 0.042 * cos(t * 2) : 0.044 * sin(t * 0.51);
    arms.forEach((arm, j) => {
      const swing = (j ? 1 : -1) * f;
      arm.rotation.x = -0.313 - swing * (run ? 0.971 : 0.15);
      legs[j].rotation.x = swing * (run ? 0.955 : 0.052);
    });
  };
  return root;
}

// The Cart runs low on four limbs, with its saddle strapped over the shoulders.
function cartHead(p) {
  const skin = 0xe0a17b,
    hair = 0x2c2026;
  ball(p, skin, 0, 0, 0, 1.49, 1.32, 1.365);
  ball(p, hair, 0, 0.274, -0.207, 1.55, 1.179, 1.27);
  ball(p, skin, 0, -0.252, 0.669, 1.039, 0.838, 1.44).rotation.x = 0.406;
  ball(p, 0xcf906b, 0, -0.587, 0.761, 0.998, 0.426, 1.24).rotation.x = 0.258;
  for (let s of [-1, 1]) {
    ball(p, skin, s * 0.728, -0.045, -0.035, 0.242, 0.41, 0.212);
    ball(p, 0xac6044, s * 0.784, -0.048, 0.047, 0.119, 0.206, 0.079);
    let eye = group(p, s * 0.318, 0.091, 0.597);
    eye.rotation.y = s * 0.48;
    ball(eye, 0x573432, 0, 0, 0, 0.446, 0.211, 0.107).rotation.z = s * 0.22;
    ball(eye, 0xfff2cf, 0, 0, 0.035, 0.351, 0.129, 0.092).rotation.z = s * 0.21;
    ball(eye, hair, -s * 0.033, 0.006, 0.069, 0.135, 0.131, 0.066);
    ball(eye, white, -s * 0.053, 0.025, 0.107, 0.038, 0.041, 0.025);
    ball(eye, hair, 0, 0.116, 0.023, 0.431, 0.064, 0.077).rotation.z = s * 0.29;
    ball(p, 0x6d3931, s * 0.141, -0.162, 1.141, 0.08, 0.046, 0.072);
    for (let j = 0; j < 4; j++) {
      ball(
        p,
        hair,
        s * (0.087 + j * 0.166),
        0.533 - 0.022 * j * j,
        0.456 - 0.019 * j * j,
        0.33,
        0.619,
        0.397,
      ).rotation.z = s * 0.24;
    }
  }
  return bake(p);
}
function cartRunner() {
  const root = group(),
    body = group(root),
    torso = group(body),
    head = cartHead(group(body, 0, 1.29, 0.858)),
    legs = [];
  ball(torso, 0xd99668, 0, 0.895, 0, 1.131, 0.937, 2.08);
  ball(torso, 0xba794e, 0, 0.93, -0.557, 1.241, 0.905, 1.137);
  for (let s of [-1, 1]) {
    box(torso, 0x533339, 0, 1, s * 0.395, 1.094, 0.794, 0.119);
    box(torso, 0x753e2b, s * 0.573, 1.13, -0.119, 0.47, 0.648, 1.15);
    box(torso, 0xaa6635, s * 0.573, 1.32, -0.105, 0.5, 0.291, 1.186);
    for (let j of [-1, 1])
      box(
        torso,
        0x402930,
        s * 0.573,
        1.149,
        -0.119 + j * 0.344,
        0.531,
        0.666,
        0.093,
      );
    box(torso, gold, s * 0.832, 1.197, -0.119, 0.057, 0.136, 0.213);
    for (let z of [-1, 1]) {
      let leg = group(body, s * 0.495, 0.896, z * 0.63);
      ball(leg, 0xe0a17b, 0, -0.219, 0, 0.387, 0.711, 0.455);
      ball(leg, 0xda946d, 0, -0.586, 0.019, 0.256, 0.577, 0.283);
      ball(leg, 0xe0a17b, 0, -0.786, 0.114, 0.331, 0.208, 0.496);
      legs.push([bake(leg), z * s]);
    }
  }
  box(torso, 0x80402c, 0, 1.392, -0.151, 1.22, 0.209, 1.174);
  ball(torso, 0x507a73, 0, 1.604, -0.317, 1.422, 0.439, 0.506);
  bake(torso);
  root.pose = (t, run) => {
    const f = sin(t);
    body.position.y = 0.03 + Math.abs(f) * (run ? 0.153 : 0.034);
    head.rotation.x = 0.07 * cos(t);
    head.rotation.y = 0.087 * f;
    for (const [leg, phase] of legs)
      leg.rotation.x = phase * f * (run ? 0.801 : 0.103);
  };
  shade(root, 2.1);
  vinyl(root);
  return root;
}
