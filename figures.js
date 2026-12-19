// Rounded vinyl figures. Each articulated piece is merged once at creation.
function makeFigure(id) {
  const [base, lock, coat, trim, iris, skinTone] = [
    [0x8b361d, 0xb9501d, 0x136277, 0xffad31, 0x68b899, 0xffbd8c],
    [0x1c1824, 0x2e2732, 0x99542d, 0xe2ceab, 0x46c3b2, 0xffc595],
    [0x777eac, 0xd3d8ed, 0x2e3458, 0x4bcbec, 0x5aa9f8, 0xd9875e],
    [0x19162a, 0x2b203d, 0x7f285e, 0xff9a42, 0xca678e, 0xffb78a],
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
    if (id >= 2)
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
    if (id === 0) {
      mesh(
        eye,
        new T.TorusGeometry(0.231, 0.021, 10, 40),
        0x51302b,
        0,
        0,
        0.092,
        1,
        1,
        1,
      );
      line(
        head,
        0x51302b,
        0.018,
        [s * 0.581, -0.145, 0.842],
        [s * 0.717, -0.089, 0.641],
        [s * 0.903, -0.014, 0.104],
      );
      orb(eye, brass, s * 0.229, 0, 0.103, 0.069, 0.07, 0.059);
    }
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
        0.258,
        -0.704 * cos(a) - 0.104,
        0.527,
        1.25 - i * 0.043,
        0.491,
        20,
      ).rotation.z = -s * 0.16;
    }
  }
  if (id === 0)
    line(
      head,
      0x51302b,
      0.019,
      [-0.128, -0.133, 0.983],
      [0, -0.094, 1],
      [0.128, -0.133, 0.983],
    );
  const smile = id === 1 ? -0.017 : 0.047;
  line(
    head,
    0x602734,
    0.016,
    [-0.084, -0.358 + smile, 0.823],
    [0, -0.358, 0.829],
    [0.084, -0.358 + smile, 0.823],
  );
  if (id === 0) {
    for (let i = -2; i <= 2; i++)
      strand(
        i * 0.228,
        0.579 - 0.032 * i * i,
        0.56 - 0.051 * i * i,
        0.456,
        0.754 + 0.066 * cos(i * 2),
        0.542,
        0.239,
        i % 2 ? lock : 0xbb5223,
      );
    strand(-0.632, 0.44, 0.31, 0.429, 0.829, 0.432, -0.151);
    orb(head, lock, -0.245, 0.845, -0.01, 0.658, 0.279, 0.392, 18).rotation.z =
      -0.415;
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
  } else {
    for (let i = -2; i <= 2; i++)
      strand(
        i * 0.24,
        0.576 - 0.03 * i * i,
        0.613 - 0.05 * i * i,
        0.408,
        0.731,
        0.404,
        0.032,
      );
    for (let s of [-1, 1]) {
      orb(head, base, s * 0.754, -0.282, -0.348, 0.464, 1.541, 0.571, 24);
      for (let j = 0; j < 5; j++)
        orb(
          head,
          brass,
          s * 0.671 + 0.102 * sin(j * pi * 0.4),
          0.342 + 0.102 * cos(j * pi * 0.4),
          0.625,
          0.138,
          0.138,
          0.108,
        );
      orb(head, 0xfff6cd, s * 0.671, 0.342, 0.68, 0.107, 0.107, 0.074);
    }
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
