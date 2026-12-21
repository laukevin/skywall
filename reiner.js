// The face wraps around the skull. The seam and the ends of the muscle
// fibers sit under the cropped hair at the nape. Same UV scale as titanPortrait.
function paintArmor(c, draw) {
  const ink = "#351c27",
    seam = "#893537",
    light = "#ffefc6";
  function enamel(
    y,
    end,
    top = "#fff1cf",
    mid = "#eac384",
    bottom = "#ae6f46",
  ) {
    const ramp = c.createLinearGradient(0, y, 0, end);
    ramp.addColorStop(0, top);
    ramp.addColorStop(0.62, mid);
    ramp.addColorStop(1, bottom);
    return ramp;
  }
  c.fillStyle = enamel(-165, 290, "#5c2130", "#b43832", "#661925");
  c.fillRect(-820, -410, 1640, 820);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let j = 0; j < 21; j++) {
      let x = 132 + 19 * j;
      draw(
        `M${x} -154 Q${x + 60} 64 ${x - 16} 282`,
        null,
        j % 3 ? "#e75d47" : "#672028",
        j % 3 ? 5 : 7,
      );
    }
    // Temporal shield and recessed black eye socket.
    draw(
      "M214 -103 L310 -210 L427 -150 L380 -65 L329 12 L274 52 L240 3 Z",
      enamel(-160, 30),
      ink,
      5,
    );
    draw("M14 -14 L238 -50 L211 26 L134 66 L47 59 Z", ink);
    draw("M52 53 L199 20 L227 -9 L215 34 L140 71 Z", "#e95232");
    cutEye(c, "M47 20 Q115 -8 198 -20 L163 17 Q116 50 72 34 Z", "#210f18", 4);
    // Cheek and mandibular plates frame the exposed masseter.
    draw(
      "M58 62 L150 51 L222 12 L276 48 L224 68 L169 113 L106 107 Z",
      enamel(25, 111),
      ink,
      4,
    );
    draw("M77 66 L151 56 L218 21 L178 54 L129 70 Z", light);
    draw(
      "M221 78 L304 37 L389 91 L328 109 L258 155 L211 244 L132 271 L108 236 L190 187 Z",
      enamel(69, 265, "#f8deb0", "#dbad73", "#996243"),
      ink,
      5,
    );
    draw("M230 84 L301 48 L336 69 L264 91 L228 138 Z", light);
    draw("M321 130 L269 182 L216 254 L267 227 L338 165 Z", "#d69564", ink, 4);
    for (let i = 0; i < 4; i++) {
      const x = 162 + 13 * i;
      draw(`M${x} ${100 - i * 7}l-18 66`, null, "#ff7851", 4);
    }
    c.restore();
  }
  // Interlocking forehead and nasal shields. The inner edge falls over the eye.
  draw(
    "M-261 -237 Q0 -309 261 -237 L252 -76 L175 -58 L91 -25 L30 8 L0 -7 L-30 8 L-91 -25 L-175 -58 L-252 -76Z",
    enamel(-228, 22),
    ink,
    5,
  );
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    draw(
      "M32 -11L120 -74L221 -104L290 -158L249 -50L177 -36L50 9L29 2Z",
      enamel(-117, 6),
      ink,
      5,
    );
    draw("M55 -10 L128 -67L225 -98L179 -63Z", light);
    draw("M26 -27L48 -109L44 -59L110 -124L53 -48Z", "#956034");
    draw("M80 -154 L158 -203 L117 -154 L87 -132Z", "#fbe9be");
    c.restore();
  }
  draw(
    "M-37 -1 L0 -41 L37 -1 L43 60 L75 97 L39 121 L0 127 L-39 121 L-75 97 L-43 60Z",
    enamel(-52, 121),
    ink,
    4,
  );
  draw("M0 -32L10 33L4 84L-21 96L-10 68Z", light);
  draw("M-38 101L-11 110L-19 118L-47 110ZM38 101L11 110L19 118L47 110Z", ink);
  draw(
    "M-173 152L-122 124L-59 103L0 132L59 103L122 124L173 152L167 226L101 267H-101L-167 226Z",
    enamel(116, 262),
    ink,
    5,
  );
  draw("M-146 166Q0 135 146 166L134 231Q0 246 -134 231Z", ink, ink, 5);
  for (let j = -5; j <= 5; j++) {
    const x = 25 * j,
      edge = (j * j) / 25;
    const y = 149 + 15 * edge;
    c.save();
    c.translate(x, y);
    c.rotate(j * 0.018);
    draw(
      "M-10 0H10 L9 44L-9 43Z",
      enamel(0, 45, "#fffbe2", "#f1cf98", "#b77849"),
      ink,
      2,
    );
    draw("M-9 50L9 48L10 81L-10 82Z", enamel(46, 81), ink, 2);
    c.restore();
  }
  draw(
    "M-157 213L-91 224L0 230L91 224L157 213L135 267L62 324H-62L-135 267Z",
    enamel(215, 316),
    ink,
    5,
  );
  draw("M-91 239 L0 245 L91 239L37 258H-37Z", light);
  draw("M-67 264L-21 274L0 292L21 274L67 264L31 281L0 307L-31 281Z", "#a96440");
}

// A bevel around a slightly crowned plate catches light from the sides.
// Mirror the outline instead of the mesh so the baked normals face outwards.
function shellPlate(
  parent,
  color,
  outline,
  z,
  thickness,
  side = 1,
  back = false,
) {
  const shape = new T.Shape(
    outline.map(([x, y]) => new T.Vector2(x * side * (back ? -1 : 1), y)),
  );
  const raw = new T.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelThickness: thickness * 0.42,
    bevelSize: Math.min(0.027, thickness * 0.36),
    bevelSegments: 3,
  });
  // bake() expects indexed geometry. Preserve the hard facet normals.
  raw.setIndex(
    Array.from({ length: raw.attributes.position.count }, (_, i) => i),
  );
  raw.rotateY(back ? pi : 0);
  return mesh(parent, raw, color, 0, 0, z, 1, 1, 1);
}

// Cross sections follow the entire bend, including the near-horizontal
// sweep over the crown. A fixed Z offset would flatten the tips in profile.
function sweptLock(parent, color, points, width, depth) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const geo = new T.SphereGeometry(1, 10, 12);
  const v = geo.attributes.position,
    left = new T.Vector3(-1, 0, 0);
  const across = new T.Vector3(),
    up = new T.Vector3(),
    pt = new T.Vector3();
  for (let row = 0; row <= 12; row++) {
    const u = row / 12;
    const axis = path.getTangent(u),
      center = path.getPoint(u);
    up.crossVectors(axis, left).normalize();
    across.crossVectors(up, axis);
    for (let j = 0; j < 11; j++) {
      const i = row * 11 + j,
        r = 1.41 - 1.14 * u;
      pt.copy(center)
        .addScaledVector(across, r * v.getX(i) * width)
        .addScaledVector(up, r * v.getZ(i) * depth);
      v.setXYZ(i, pt.x, pt.y, pt.z);
    }
  }
  geo.computeVertexNormals();
  mesh(parent, geo, color, 0, 0, 0, 1, 1, 1);
}

// Common swept crop. The human has a short undercut and the Titan has
// longer, paler spikes that fan out from the same widow's peak.
function croppedHair(head, titan) {
  const dark = titan ? 0x867465 : 0xad7133,
    mid = titan ? 0xd4c7ad : 0xe3ac4d,
    top = titan ? 0xffebce : 0xffd875;
  const cap = group(head);
  cap.scale.set(titan ? 0.95 : 1, 1, titan ? 0.91 : 1);
  ball(cap, dark, 0, 0.086, -0.148, 1.794, 1.65, 1.65);
  ball(cap, mid, 0, 0.46, -0.048, 1.736, 0.97, 1.625);
  for (let i = -5; i <= 5; i++) {
    const k = i / 5,
      x = k * 0.692,
      wave = sin(i * 4.7 + 1);
    const y =
        0.375 - 0.112 * k * k - 0.093 * Math.exp(-i * i * 0.77) + 0.04 * wave,
      z = 0.789 - 0.335 * k * k;
    const h = 1.017 - 0.29 * k * k + 0.044 * cos(i * 2.42);
    const sweep = titan ? 0.167 * k - 0.081 : 0.19 - 0.125 * k;
    sweptLock(
      cap,
      (i + 1) % 3 === 0 ? mid : top,
      [
        [x, y, z],
        [x - 0.03 + 0.046 * wave, y + 0.19, z + 0.034],
        [x + sweep * 0.38, h - 0.22, z - 0.13],
        [x + sweep, h + (titan ? 0.125 : 0), z - (titan ? 0.342 : 0.616)],
      ],
      0.149,
      0.144,
    );
    // Tile the top of the skull rearwards with staggered layers.
    for (let j = 0; j < 2; j++) {
      const depth = 0.571 - j * 0.509 - 0.184 * k * k;
      const rise = h + 0.025 * j - 0.067 * wave;
      sweptLock(
        cap,
        (j + i) % 3 ? top : mid,
        [
          [x, 0.555 - 0.293 * k * k, depth],
          [x + 0.067, 0.817 - 0.272 * k * k, depth - 0.118],
          [x + 0.024, 0.91 - 0.267 * k * k, depth - 0.407],
          [
            x * 1.12 + 0.056 * wave,
            rise + (titan ? 0.091 : 0.024),
            depth - 0.654,
          ],
        ],
        0.179,
        0.145,
      );
    }
  }
  for (const side of [-1, 1]) {
    const ear = group(head, side * (titan ? 0.729 : 0.813), -0.172, 0.023);
    ball(ear, titan ? 0xe8bd8e : 0xf7b489, 0, 0, 0, 0.32, 0.399, 0.228);
    ball(
      ear,
      titan ? 0x692a29 : 0xb6634f,
      side * 0.046,
      0,
      0.086,
      0.158,
      0.24,
      0.068,
    );
    ball(
      ear,
      titan ? 0xffdda8 : 0xffbf93,
      side * 0.021,
      -0.047,
      0.112,
      0.104,
      0.15,
      0.042,
    );
    for (let j = 0; j < 8; j++) {
      const stripe = group(cap);
      stripe.rotation.y = side * (0.88 + j * 0.194);
      const drop = j === 0 ? 0.16 : 0;
      sweptLock(
        stripe,
        j % 3 ? mid : dark,
        [
          [0, 0.056 - drop + 0.035 * cos(j), 0.778],
          [side * 0.057, 0.24 - drop, 0.845],
          [side * 0.146, 0.519, 0.767],
          [side * 0.32, 0.728 + 0.043 * sin(j) + (titan ? 0.09 : 0), 0.554],
        ],
        0.139,
        0.129,
      );
    }
  }
  for (let i = -6; i <= 6; i++) {
    const k = i / 6,
      x = 0.74 * k;
    const z = -1.014 + 0.423 * k * k;
    sweptLock(
      cap,
      i % 3 ? dark : mid,
      [
        [x * 0.88, -0.554 + 0.196 * k * k, z + 0.298],
        [x, -0.24, z + 0.056],
        [x, 0.149, z],
        [x * 1.04, 0.562 - 0.26 * k * k + 0.067 * sin(i * 5), z + 0.082],
      ],
      0.139,
      0.084,
    );
    sweptLock(
      cap,
      i % 3 ? top : mid,
      [
        [x, 0.189 + 0.063 * sin(i * 2.83), z + 0.143],
        [x, 0.478 - 0.104 * k * k, z + 0.099],
        [x, 0.72 - 0.2 * k * k, z + 0.264],
        [
          x * 1.16 + 0.021,
          0.872 - 0.29 * k * k + 0.056 * cos(i * 2.28) + (titan ? 0.13 : 0),
          z + 0.248,
        ],
      ],
      0.158,
      0.143,
    );
  }
}

function scoutUniform(trunk) {
  const coat = 0x99512e,
    cuff = 0x633020,
    linen = 0xeee5d7,
    belt = 0x42232a,
    metal = 0xe8d5ab;
  ball(trunk, coat, 0, 0.77, 0, 0.943, 0.807, 0.675);
  ball(trunk, linen, 0, 0.753, 0.161, 0.489, 0.747, 0.403);
  ball(trunk, belt, 0, 0.485, 0, 0.784, 0.195, 0.654);
  etchedArc(
    trunk,
    [
      [0.016, 0.602, 0.348],
      [0.016, 0.754, 0.364],
      [0.016, 0.93, 0.344],
    ],
    0.008,
    0xc9a886,
    0.002,
  );
  for (const y of [0.634, 0.735, 0.807])
    ball(trunk, 0x815744, 0, y, 0.365, 0.029, 0.029, 0.021);
  for (const s of [-1, 1]) {
    shellPlate(
      trunk,
      coat,
      [
        [0.128, 0.589],
        [0.231, 1.084],
        [0.371, 1.042],
        [0.389, 0.811],
        [0.33, 0.6],
      ],
      0.201,
      0.078,
      s,
    );
    shellPlate(
      trunk,
      0xb26a39,
      [
        [0.126, 0.816],
        [0.211, 1.11],
        [0.339, 1.054],
        [0.29, 0.948],
      ],
      0.313,
      0.043,
      s,
    );
    box(trunk, cuff, s * 0.272, 0.724, 0.304, 0.159, 0.135, 0.049);
    box(trunk, 0xbb7543, s * 0.272, 0.771, 0.34, 0.171, 0.052, 0.021);
    ball(trunk, metal, s * 0.272, 0.754, 0.356, 0.031, 0.031, 0.021);
    box(trunk, belt, s * 0.172, 0.552, 0.319, 0.048, 0.206, 0.052).rotation.z =
      -s * 0.43;
    etchedArc(
      trunk,
      [
        [s * 0.131, 0.615, 0.364],
        [s * 0.167, 0.731, 0.368],
        [s * 0.2, 0.853, 0.348],
      ],
      0.011,
      0x552920,
      0.003,
    );
    box(trunk, belt, s * 0.194, 0.747, -0.322, 0.086, 0.675, 0.061).rotation.z =
      s * 0.52;
    box(
      trunk,
      metal,
      s * 0.244,
      0.658,
      -0.363,
      0.097,
      0.082,
      0.024,
    ).rotation.z = s * 0.52;
    box(trunk, belt, s * 0.244, 0.658, -0.382, 0.059, 0.038, 0.02).rotation.z =
      s * 0.52;
  }
  for (const y of [0.48, 0.862]) {
    box(trunk, belt, 0, y, 0.35, 0.451, 0.068, 0.039);
    box(trunk, metal, 0, y, 0.387, 0.116, 0.086, 0.022);
    box(trunk, 0x583630, 0, y, 0.404, 0.072, 0.041, 0.018);
  }
  // The shield and crossed blades read from the normal chase camera.
  shellPlate(
    trunk,
    0x422532,
    [
      [-0.184, 0.959],
      [0.184, 0.959],
      [0.16, 0.693],
      [0, 0.591],
      [-0.16, 0.693],
    ],
    -0.337,
    0.025,
    1,
    true,
  );
  shellPlate(
    trunk,
    0x535b66,
    [
      [-0.155, 0.93],
      [0.155, 0.93],
      [0.132, 0.716],
      [0, 0.633],
      [-0.132, 0.716],
    ],
    -0.371,
    0.018,
    1,
    true,
  );
  for (const s of [-1, 1]) {
    box(trunk, 0xf6ead5, 0, 0.807, -0.406, 0.032, 0.298, 0.019).rotation.z =
      s * 0.684;
    box(
      trunk,
      0xb07a42,
      s * 0.071,
      0.709,
      -0.419,
      0.103,
      0.021,
      0.018,
    ).rotation.z = -s * 0.684;
  }
}

function armorHarness(trunk) {
  const plate = 0xefcb94,
    shadow = 0xaa693f,
    pale = 0xffe2ad;
  ball(trunk, 0x781c26, 0, 0.886, 0, 1.206, 1.049, 0.758);
  for (const s of [-1, 1]) {
    ball(trunk, 0xc53832, s * 0.272, 1.049, 0.127, 0.662, 0.529, 0.607);
    for (let i = 0; i < 3; i++) {
      const y = 0.629 + 0.106 * i;
      etchedArc(
        trunk,
        [
          [s * 0.24, y - 0.041, 0.289],
          [s * 0.38, y, 0.309],
          [s * 0.5, y + 0.129, 0.209],
        ],
        0.028,
        0xdf5741,
        0.011,
      );
    }
    // A wide chest shield, three nested abdominal scales and a ribbed flank.
    shellPlate(
      trunk,
      pale,
      [
        [0.05, 1.23],
        [0.425, 1.285],
        [0.584, 1.095],
        [0.436, 0.932],
        [0.133, 0.902],
        [0.045, 1.01],
      ],
      0.328,
      0.118,
      s,
    );
    etchedArc(
      trunk,
      [
        [s * 0.078, 1.186, 0.511],
        [s * 0.225, 1.185, 0.512],
        [s * 0.505, 1.218, 0.511],
      ],
      0.017,
      0xfff5ce,
      0.006,
    );
    for (let i = 0; i < 3; i++) {
      const y = 0.433 + i * 0.158,
        w = 0.177 + i * 0.04;
      shellPlate(
        trunk,
        plate,
        [
          [0.036, y + 0.04],
          [w - 0.024, y],
          [w, y + 0.084],
          [0.043, y + 0.124],
        ],
        0.314,
        0.037,
        s,
      );
      const rib = ball(
        trunk,
        i === 0 ? shadow : plate,
        s * (0.322 + 0.054 * i),
        y + 0.137,
        0,
        0.239,
        0.127,
        0.616,
      );
      rib.rotation.z = s * 0.398;
    }
    // Scapulae sit above muscle channels, leaving the spine visible between them.
    shellPlate(
      trunk,
      plate,
      [
        [0.089, 1.249],
        [0.465, 1.28],
        [0.602, 1.069],
        [0.457, 0.988],
        [0.17, 0.927],
        [0.109, 1.06],
      ],
      -0.292,
      0.138,
      s,
      true,
    );
    for (let j = 0; j < 3; j++) {
      const y = 0.509 + j * 0.151;
      shellPlate(
        trunk,
        j === 2 ? pale : plate,
        [
          [0.094, y],
          [0.343 + j * 0.074, y + 0.096],
          [0.297 + j * 0.084, y + 0.194],
          [0.101, y + 0.105],
        ],
        -0.288,
        0.063,
        s,
        true,
      );
    }
    etchedArc(
      trunk,
      [
        [s * 0.152, 1.087, -0.497],
        [s * 0.301, 1.168, -0.495],
        [s * 0.527, 1.164, -0.494],
      ],
      0.024,
      0xffe5b0,
      0.009,
    );
  }
  for (let i = 0; i < 6; i++) {
    ball(trunk, pale, 0, 0.536 + i * 0.136, -0.4, 0.17, 0.119, 0.16);
  }
}

function reinerLimbs(body, titan) {
  const calf = titan ? 0xa12c2b : 0xe1cbaa,
    boot = titan ? 0xe5be8b : 0x5c3027,
    sleeve = titan ? 0x94262a : 0x985231,
    buckle = 0xf6ce86,
    rim = titan ? 0xffdea2 : 0x432029;
  const arms = [],
    legs = [];
  for (const s of [-1, 1]) {
    const hip = group(
      body,
      s * (titan ? 0.255 : 0.185),
      titan ? 0.554 : 0.467,
      0,
    );
    const shoulder = group(
      body,
      s * (titan ? 0.648 : 0.432),
      titan ? 1.107 : 0.959,
      0,
    );
    hip.name = s < 0 ? "left-hip" : "right-hip";
    shoulder.name = s < 0 ? "left-shoulder" : "right-shoulder";
    ball(
      hip,
      calf,
      0,
      -0.135,
      0,
      titan ? 0.407 : 0.32,
      0.479,
      titan ? 0.419 : 0.329,
    );
    const foot = titan ? -0.414 : -0.32;
    ball(
      hip,
      boot,
      0,
      foot,
      0.081,
      titan ? 0.45 : 0.344,
      0.313,
      titan ? 0.587 : 0.474,
    );
    ball(
      hip,
      titan ? 0x7a352b : 0x321b23,
      0,
      foot - 0.109,
      0.078,
      titan ? 0.446 : 0.346,
      0.099,
      titan ? 0.598 : 0.488,
    );
    if (titan) {
      ball(hip, 0xffdeac, 0, -0.159, 0.169, 0.319, 0.371, 0.165);
      ball(hip, boot, s * 0.115, -0.142, -0.115, 0.214, 0.321, 0.198);
      for (let j = -1; j <= 1; j++)
        ball(hip, rim, j * 0.117, foot - 0.005, 0.294, 0.12, 0.146, 0.187);
      ball(shoulder, sleeve, 0, -0.147, 0, 0.559, 0.654, 0.59);
      for (let j = -1; j <= 1; j++) {
        const u = j * 0.102;
        etchedArc(
          shoulder,
          [
            [s * 0.173, -0.073, u],
            [s * 0.266, -0.204, u],
            [s * 0.175, -0.332, 0.68 * u],
          ],
          0.026,
          0xe05c44,
          0.008,
        );
      }
      ball(shoulder, 0xf0cb95, s * 0.045, 0.013, 0, 0.71, 0.585, 0.718);
      for (const z of [-1, 1]) {
        const panel = ball(
          shoulder,
          rim,
          s * 0.134,
          -0.077,
          z * 0.24,
          0.496,
          0.34,
          0.276,
        );
        panel.rotation.z = s * 0.284;
        for (let i = 0; i < 2; i++)
          etchedArc(
            shoulder,
            [
              [s * 0.009, 0.035 - i * 0.095, z * 0.365],
              [s * 0.155, 0.065 - i * 0.086, z * 0.368],
              [s * 0.296, 0.106 - i * 0.082, z * 0.288],
            ],
            0.016,
            0xb06b47,
            0.008,
          );
      }
      ball(shoulder, boot, 0, -0.497, 0, 0.531, 0.406, 0.517);
      ball(shoulder, 0x8a2a24, 0, -0.664, 0.033, 0.442, 0.347, 0.436);
      for (let i = 0; i < 2; i++)
        ball(
          shoulder,
          rim,
          s * 0.135,
          -0.432 - i * 0.124,
          0.008,
          0.326,
          0.161,
          0.532,
        );
    } else {
      for (const y of [-0.096, -0.191]) {
        ball(hip, 0x50252b, 0, y, 0, 0.337, 0.066, 0.343);
        box(hip, buckle, s * 0.078, y, 0.143, 0.054, 0.053, 0.025);
      }
      ball(hip, boot, 0, -0.263, 0, 0.347, 0.09, 0.348);
      ball(shoulder, sleeve, 0, -0.115, 0, 0.408, 0.525, 0.416);
      ball(shoulder, 0x67351e, 0, -0.312, 0, 0.321, 0.09, 0.332);
      box(shoulder, 0x3d3032, s * 0.03, -0.098, 0.198, 0.137, 0.164, 0.019);
      for (const k of [-1, 1])
        box(
          shoulder,
          0xe7dabe,
          s * 0.03,
          -0.095,
          0.214,
          0.024,
          0.138,
          0.013,
        ).rotation.z = k * 0.649;
    }
    const knuckle = titan ? 0.688 : 0.447,
      hand = titan ? 0xecc491 : 0xf1af7b;
    ball(
      shoulder,
      hand,
      0,
      -knuckle,
      0.064,
      titan ? 0.461 : 0.288,
      titan ? 0.354 : 0.27,
      titan ? 0.474 : 0.274,
    );
    for (let i = -1.5; i <= 1.5; i++) {
      ball(
        shoulder,
        hand,
        s * (titan ? 0.097 : 0.063),
        -knuckle - (titan ? 0.122 : 0.075),
        0.05 + i * (titan ? 0.095 : 0.062),
        titan ? 0.246 : 0.144,
        titan ? 0.185 : 0.136,
        titan ? 0.115 : 0.077,
      );
    }
    ball(
      shoulder,
      hand,
      -s * (titan ? 0.148 : 0.096),
      -knuckle - 0.019,
      titan ? 0.211 : 0.138,
      titan ? 0.169 : 0.115,
      titan ? 0.222 : 0.157,
      titan ? 0.169 : 0.106,
    );
    legs.push(runningLeg(hip, titan, calf, boot));
    arms.push(runningArm(shoulder, titan, sleeve));
  }
  return { legs, arms };
}

function makeReiner(titan) {
  const root = group(),
    body = group(root),
    head = group(body, 0, titan ? 1.798 : 1.745, 0),
    trunk = group(body);
  head.name = titan ? "armored-mask" : "reiner-head";
  croppedHair(head, titan);
  if (titan) {
    armorHarness(trunk);
    head.scale.set(0.849, 0.819, 0.812);
  } else {
    scoutUniform(trunk);
    head.scale.set(0.789, 0.813, 0.787);
  }
  bake(head);
  bake(trunk);
  const expression = titan ? titanSculpt(head, "armored") : mangaHead(head, 4);
  const { legs, arms } = reinerLimbs(body, titan);
  root.pose = (t, run, lift = 0, bank = 0) => {
    runnerPose(
      body,
      head,
      trunk,
      legs,
      arms,
      titan ? 7 : 6,
      t,
      run,
      lift,
      bank,
    );
    if (expression)
      expression(
        run,
        lift,
        bank,
        head.rotation.y + (run ? 0 : root.rotation.y),
      );
  };
  shade(root, titan ? 2.03 : 1.78);
  return root;
}
