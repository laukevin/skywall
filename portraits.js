// Paint in frontal coordinates (one unit = 400 px), then project onto
// the cheek planes. Ink follows the sculpt when seen in three-quarter view.
function drawPortrait(id, closed, small) {
  const tex = document.createElement("canvas");
  tex.width = tex.height = 768;
  const g = tex.getContext("2d");
  g.translate(384, 384);
  g.scale(0.96, 0.96);
  const ink = "#211724",
    sepia = "#743933";
  function path(shape, fill, stroke, w = 2) {
    const p = new Path2D(shape);
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = w;
      g.stroke(p);
    }
    return p;
  }
  function oval(x, y, w, h, c) {
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, 2 * pi);
    g.fillStyle = c;
    g.fill();
  }
  function gradient(y, z, ...colors) {
    const a = g.createLinearGradient(0, y, 0, z);
    colors.forEach((c, i) => a.addColorStop(i / (colors.length - 1), c));
    return a;
  }
  g.fillStyle = gradient(
    -207,
    338,
    "#d58662",
    ["#ffe4c6", "#ffceab", "#ffe2ca", "#f8c399"][id],
    "#ffdaba",
    "#ef9c78",
  );
  g.fillRect(-400, -400, 800, 800);
  g.lineJoin = "round";
  g.lineCap = "round";
  const palettes = [
    ["#182641", "#426da1", "#abdff8"],
    ["#132229", "#117569", "#9dfae1"],
    ["#241726", "#6a4850", "#d5a382"],
    ["#231e19", "#514932", "#ad9c63"],
  ];
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    const tint = g.createRadialGradient(188, 129, 0, 188, 129, 90);
    tint.addColorStop(0, id === 2 ? "#f66d7177" : "#f36a5855");
    tint.addColorStop(1, "#ff776600");
    oval(188, 129, 99, 81, tint);
    for (let j = 0; j < 4; j++)
      path(`M${159 + j * 15} 143l9 -15`, null, "#c7655966", 2.4);
    g.translate(139, 67);
    g.rotate([-0.043, -0.23, 0.039, -0.083][id]);
    g.scale([0.99, 1.06, 1.057, 0.954][id], [1.03, 0.825, 0.832, 0.75][id]);
    const shape = [
      "M-88 21 Q-78 -59 1 -69 Q65 -73 87 -15 Q70 49 1 53 Q-55 56 -88 21Z",
      "M-97 24 Q-63 -46 79 -53 L90 -29 Q63 47 9 49 Q-58 53 -97 24Z",
      "M-93 21 Q-64 -61 34 -58 Q75 -55 94 -26 Q76 30 30 45 Q-39 64 -93 21Z",
      "M-89 -18 Q-28 -34 82 -22 Q68 58 -8 55 Q-66 54 -89 -18Z",
    ][id];
    const lash = [
      "M-89 25 Q-78 -58 -1 -62 Q61 -68 83 -7 L99 -25 L84 -25 Q57 -88 -11 -75 Q-86 -65 -89 25",
      "M-98 25 Q-48 -37 83 -42 L105 -68 L70 -60 Q-62 -55 -98 25",
      "M-95 25 Q-49 -67 77 -34 L89 -16 L116 -54 Q104 -45 81 -49 Q40 -81 -26 -59 Q-80 -41 -95 25",
      "M-96 -8 Q-55 -34 85 -14 L104 -34 Q-57 -54 -96 -8",
    ][id];
    path("M-98 23 Q-77 -98 98 -73 L100 -18 Q48 -79 -98 23", "#b6615066");
    if (!closed) {
      g.save();
      const clip = path(
        shape,
        gradient(-69, 50, "#9b777a", "#fbefdf", "#fffdf7"),
        sepia,
        3,
      );
      g.clip(clip);
      const [top, mid, bottom] = palettes[id];
      const cx = -12,
        cy = -8,
        r = id === 1 ? 51 : 59;
      oval(cx, cy, r, 68, ink);
      oval(cx, cy, r - 7, 60, gradient(-46, 48, top, mid, bottom));
      for (let k = -7; k <= 7; k++) {
        const a = k * 0.165;
        path(
          `M${cx + sin(a) * (r - 16)} ${cy + cos(a) * 49}l${sin(a) * 6} ${cos(a) * 8}`,
          null,
          bottom,
          2,
        );
      }
      oval(cx, cy - 4, r * 0.55, 46, "#181421");
      path("M-100 -90 H100 V-23 Q22 -40 -95 11Z", "#24172e61");
      oval(cx - side * 24, -32, 13, 15, "white");
      oval(cx + side * 26, 20, 6, 6, "#fffdeb");
      oval(cx - side * 4, 34, 14, 4, bottom);
      g.restore();
      path(lash, ink);
      path("M-52 46 Q8 65 62 25 Q13 69 -52 46", ink);
      if (id === 2)
        for (let j = 0; j < 4; j++)
          path(`M${58 + j * 7} -47l16 -20 -7 25`, ink);
    } else path("M-91 15Q-9 51 99 2 Q17 77 -91 15", ink);
    path("M-77 -37 Q-37 -90 64 -74", null, "#a6644e", 3);
    if (id === 2 || id === 3) path("M-53 53 Q-8 79 57 42", null, "#ac6553", 3);
    if (id === 1)
      for (let i = 0; i < 3; i++)
        path(
          `M${12 + i * 19} ${62 - i * 5}l${-9 + i * 4} 18`,
          null,
          "#8c3c37",
          3,
        );
    if (id === 3) {
      path("M-64 52 Q-26 84 24 66 M-63 64 Q-43 82 -15 81", null, "#754d3f", 4);
    }
    g.restore();
    g.save();
    g.scale(side, 1);
    if (id === 3) path("M28 -52 Q22 -21 39 -9", null, "#714837", 4);
    path(
      [
        "M45 -5Q98 -56 236 -28 Q116 -43 60 1Z",
        "M36 14 Q64 8 152 -48 L237 -55 L169 -39 Q60 37 36 14",
        "M51 -16Q123 -74 238 -27 Q137 -61 59 -8Z",
        "M41 -21L74 -14L206 -36L246 -24L154 -20L63 2Z",
      ][id],
      ["#98633c", ink, "#463034", "#785136"][id],
    );
    g.restore();
  }
  if (id === 3) {
    oval(-9, 150, 4, 3, sepia);
    oval(9, 150, 4, 3, sepia);
  } else {
    path("M-4 117 L-17 157 L5 168 L-4 151Z", "#bc614d91");
    path("M-15 156 L-5 161", null, sepia, 2.6);
    path("M3 138L6 147", null, "#ffefd4", 4);
  }
  path(
    [
      "M-51 211 Q-7 194 49 209",
      "M-62 219 Q0 195 60 210",
      "M-64 200 Q-8 219 66 191",
      "M-52 212 L4 203 L51 210",
    ][id],
    null,
    "#57252a",
    6,
  );
  path("M-20 226 Q-1 232 22 224", null, "#d5826d", 3);
  if (id === 3) {
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      path(
        "M-1 159 Q37 154 75 194 L97 224 Q148 228 232 158 L298 75 L305 346 H-1 V241 L36 239 L62 227 Q59 187 -1 185Z",
        gradient(161, 339, "#af7438", "#c89548", "#83512e"),
      );
      for (let j = 0; j < 11; j++) {
        const x = 16 + j * 17,
          y = 267 - 0.00185 * x * x;
        path(`M${x} ${y} l7 23 4 -29`, "#79462f99");
        path(`M${x} ${y + 12} l12 29 3 -20`, "#ebbf76");
      }
      g.restore();
    }
  }
  const map = new T.CanvasTexture(tex);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function mangaHead(head, id, small = false) {
  const jaw = [0.63, 0.58, 0.59, 0.689][id],
    chin = [0.86, 0.922, 0.91, 0.87][id];
  const profile = [
    [0.8, 0, 0],
    [0.607, 0.546, 0.551],
    [0.344, 0.754, 0.773],
    [0.033, 0.8, 0.861],
    [-0.176, 0.788, 0.881],
    [-0.365, 0.733, 0.849],
    [-0.543, jaw, 0.805],
    [-0.713, jaw * 0.619, 0.746],
    [-chin + 0.058, 0.165, 0.643],
    [-chin, 0.031, 0.526],
    [-chin + 0.005, 0, 0.479],
  ];
  const geo = new T.SphereGeometry(1, small ? 24 : 80, small ? 20 : 60);
  const { position: v, uv } = geo.attributes;
  for (let i = 0; i < v.count; i++) {
    const t =
      (Math.acos(T.MathUtils.clamp(v.getY(i), -1, 1)) / pi) *
      (profile.length - 1);
    const k = Math.min(profile.length - 2, Math.floor(t)),
      u = t - k;
    const [y, width, depth] = profile[k].map(
      (a, m) => a + (profile[k + 1][m] - a) * u,
    );
    const a = Math.atan2(v.getX(i), v.getZ(i)),
      c = cos(a),
      x = width * sin(a);
    const gauss = (d, w) => Math.exp(-((d / w) ** 2));
    const edge = 1 - Math.abs(c),
      rear = y < -0.36 ? Math.max(0, (-y - 0.36) * 1.46) : 0;
    const socket =
      0.039 * gauss(Math.abs(x) - 0.341, 0.17) * gauss(y + 0.159, 0.109);
    const nose =
      gauss(x, 0.074) *
      (0.066 * gauss(y + 0.377, 0.081) + 0.043 * gauss(y + 0.273, 0.141));
    const z =
      c > 0
        ? depth -
          (0.493 - 0.226 * rear) * edge -
          0.137 * edge * edge +
          (nose - socket) * c
        : depth - 0.63 + 0.226 * rear + 0.525 * c * (1 - rear) * width;
    v.setXYZ(i, x, y, z);
    uv.setXY(i, c > 0.01 ? 0.5 + 0.5 * x : 0.01, 0.5 + 0.5 * y);
  }
  geo.computeVertexNormals();
  const maps = [
    drawPortrait(id, false, small),
    small ? null : drawPortrait(id, true, small),
  ];
  const mat = new T.MeshStandardMaterial({ map: maps[0], roughness: 0.93 });
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float light=dot(normal,normalize(vec3(-.61,.51,.63)));
      vec3 bal=mix(vec3(.716,.536,.592),vec3(1.07,1.02,.994),smoothstep(-.05,.202,light));
      outgoingLight=mix(outgoingLight,diffuseColor.rgb*bal,.76);
      #include <opaque_fragment>
      gl_FragColor.a=.25;
    `,
    );
  };
  head.add(new T.Mesh(geo, mat));
  if (small) return;
  return () => {
    const clock = (time + id * 0.759) % (3.53 + 0.15 * id);
    mat.map = maps[clock > 3.37 && clock < 3.464 ? 1 : 0];
  };
}

// Apply one continuous taper to all baked surfaces so teeth, temples,
// sideburns and the jaw remain aligned at every viewing angle.
function shapeJaw(mesh, style) {
  const geometry = mesh.geometry,
    v = geometry.attributes.position;
  const [width, height, taper, chin] = style;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i);
    const jaw = T.MathUtils.smoothstep(-y, 0.051, 0.744);
    const temple = T.MathUtils.smoothstep(y, 0.152, 0.79);
    const hollow = Math.exp(-(((y + 0.234) / 0.132) ** 2));
    v.setXYZ(
      i,
      x * width * (1 - taper * jaw - 0.093 * temple - 0.037 * hollow),
      y * height - chin * jaw * (1 - Math.min(1, Math.abs(x) * 1.24)),
      z + chin * jaw * 0.43,
    );
  }
  geometry.computeVertexNormals();
}

// Cylindrical UVs keep the jaw markings continuous around the temples.
// The Colossal's exposed muscle, Attack's slanted green stare and the
// Founder's recessed eyes each have a separately drawn set of contours.
const titanPaint = new Map();
function titanPortrait(type) {
  if (titanPaint.has(type)) return titanPaint.get(type);
  const col = type === "colossal",
    ancient = type === "founder";
  const canvas = document.createElement("canvas");
  canvas.width = 1536;
  canvas.height = 768;
  const c = canvas.getContext("2d");
  c.translate(768, 384);
  c.scale(768 / (pi * 258), 0.96);
  c.lineJoin = "round";
  c.lineCap = "round";
  function draw(d, fill, edge, width = 3) {
    const shape = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(shape);
    }
    return shape;
  }
  function oval(x, y, w, h, color) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, pi * 2);
    c.fillStyle = color;
    c.fill();
  }
  const black = "#21131c",
    bone = "#ffdfb5",
    rust = "#8d382e";
  const wash = c.createLinearGradient(0, -270, 0, 292);
  wash.addColorStop(0, col ? "#ffdab9" : ancient ? "#9b7965" : "#bc7859");
  wash.addColorStop(0.48, col ? "#f7b497" : ancient ? "#e9cda3" : "#ffd4a3");
  wash.addColorStop(1, col ? "#b73b34" : ancient ? "#99634e" : "#a34b32");
  c.fillStyle = wash;
  c.fillRect(-850, -400, 1700, 800);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    if (col) {
      draw(
        "M43 8L104 -35Q202 -54 259 -132L280 -259Q315 -105 318 -64L514 -172L690 162L319 317L47 277L75 195L36 123L61 84Z",
        "#a02328",
        rust,
        4,
      );
      for (let j = 0; j < 13; j++) {
        const x = 239 + j * 16;
        draw(
          `M${x} -68Q${x + 10} 44 ${x + 75} 196`,
          null,
          j % 3 ? "#ef6853" : "#66222a",
          6,
        );
      }
      draw(
        "M16 17 L131 -23 Q216 -49 262 -105 L231 -33 Q196 49 88 74L31 61Z",
        "#541821",
        black,
        5,
      );
      draw("M34 97 Q178 146 254 41L290 53Q206 213 67 139Z", bone, rust, 4);
      for (let j = 0; j < 8; j++)
        draw(
          `M${58 + j * 22} ${61 - j * j * 0.75} l${16 + j} ${42 - j * 0.9}`,
          null,
          "#f78c79",
          4,
        );
      for (let j = 0; j < 6; j++)
        draw(
          `M${20 + j * 24} ${-53 - j * 9}q${-12 + j * 9} -35 ${-22 + j * 15} ${-94 - j * 16}l${36 - j * 3} 68Z`,
          "#c4795966",
          rust,
          1.6,
        );
      draw(
        "M4 -95 L24 -16 L128 -52 Q185 -62 240 -92 L195 -60 L25 12L10 -1Z",
        "#9e4336",
      );
      draw("M28 10Q94 -14 207 -53 Q204 48 135 66 Q51 67 28 10", black);
    } else if (ancient) {
      draw(
        "M27 -14Q149 -133 237 -34L262 54L194 114L122 82L37 95L59 39Z",
        "#48272b",
        black,
        5,
      );
      draw("M44 -11Q94 -66 185 -50L232 -5L207 68L101 76L53 43Z", "#180f1a");
      for (let k = 0; k < 6; k++) {
        draw(
          `M${71 + k * 27} 58l${k * 7 - 18} 74 -9 43 -10 -68Z`,
          "#743e34",
          black,
          2,
        );
      }
      draw("M8 -18L52 -79 L207 -124L96 -70 L32 -6Z", "#6c4432", black, 3);
      draw("M0 85L35 24L42 123L96 140L12 142Z", "#f3d8a7", rust, 2);
    } else {
      draw("M19 16L79 -17L220 -59L175 19L98 53L29 42Z", "#84412c");
      draw("M22 10Q108 -16 228 -71L204 -23L130 11L47 31Z", black);
      draw("M43 63Q148 113 226 -9L206 53L152 87L88 104Z", "#a34735");
      for (let j = 0; j < 6; j++) {
        const x = 76 + j * 23;
        draw(
          `M${x} ${66 - j * j * 1.35}l${-9 + j * 6} ${28 + j * 4} -8 19`,
          null,
          "#70262a",
          3,
        );
      }
      draw("M31 -10L49 -68L56 -38L164 -89L85 -36Z", "#a15d40");
      draw(
        "M20 11Q66 -8 100 -21L201 -58L222 -88L237 -64L122 -9L54 26Z",
        "#2c1720",
      );
    }
    const eye = col
      ? "M46 19Q85 -4 193 -37Q186 40 137 52Q71 63 46 19Z"
      : ancient
        ? "M57 12Q104 -11 192 3 Q168 40 83 38Z"
        : "M44 29Q91 3 197 -33Q158 62 79 53Z";
    c.save();
    c.clip(draw(eye, ancient ? "#d3ae78" : "#fff6df", black, 6));
    const x = col ? 117 : 113,
      y = col ? 15 : 16,
      r = col ? 32 : ancient ? 19 : 39;
    oval(x, y, r, r + 4, black);
    oval(x, y, r - 6, r - 3, col ? "#687786" : ancient ? "#ee9b36" : "#229969");
    oval(
      x,
      y + 12,
      r * 0.72,
      r * 0.41,
      col ? "#ced9db" : ancient ? "#ffe7a6" : "#98ffbb",
    );
    oval(x, y, r * 0.5, r * 0.68, black);
    oval(x - 11 * s, y - 12, 8, 8, "white");
    draw("M37 38L57 -53L247 -62L211 -17L88 17Z", "#29112b4d");
    c.restore();
    draw("M13 48Q9 74 31 89 L18 98", null, "#974934", 3);
    oval(18, 103, 7, 3, black);
    draw(
      "M52 127Q159 154 247 66L281 33L279 75L229 127L170 152Z",
      col ? "#ffc399" : "#844232",
      black,
      2,
    );
    if (!col) draw("M29 244 L166 231L133 270L34 289Z", "#77362655");
    c.restore();
  }
  draw(
    "M-260 79Q-160 157 0 149Q160 157 260 79Q217 232 0 244Q-217 232 -260 79Z",
    black,
    black,
    8,
  );
  for (let i = -9; i <= 9; i++) {
    const x = i * 25,
      u = x / 249,
      mid = 194 - 69 * u * u;
    for (const side of [-1, 1]) {
      c.save();
      c.translate(x, mid);
      c.rotate(-u * 0.552);
      c.scale(0.99, side * (1 - 0.4 * u * u));
      const length = ancient ? 57 : !col && Math.abs(i) === 4 ? 58 : 43;
      draw(
        `M-12 4Q-3 0 12 4L11 ${length - 8}Q6 ${length + 5} -10 ${length - 3}Z`,
        bone,
        "#613529",
        2.5,
      );
      draw("M-8 5L-2 6L-6 33Z", "#fff9de");
      c.restore();
    }
  }
  draw("M-108 251Q-33 268 108 251Q25 277 -108 251", rust);
  if (!col)
    draw(
      "M-820 -410 H820 V-140 L335 -155 L158 -195 L0 -208 L-158 -195 L-335 -155 L-820 -140Z",
      "#2c1e28",
    );
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const mat = new T.MeshStandardMaterial({ map, roughness: 0.85 });
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float halfTone=smoothstep(-.1,.08,dot(normal,normalize(vec3(-.6,.53,.7))));
    outgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(vec3(.56,.4,.465),vec3(1.11,1.02,.983),halfTone),.57);
    #include <opaque_fragment>
    gl_FragColor.a=.25;
  `,
    );
  };
  titanPaint.set(type, mat);
  return mat;
}
function titanSculpt(p, type) {
  const col = type === "colossal",
    founder = type === "founder";
  const rings = [
    [0.911, 0, 0],
    [0.865, 0.334, 0.287],
    [0.705, 0.564, 0.531],
    [0.425, 0.733, 0.712],
    [0.184, 0.745, 0.738],
    [0.018, 0.734, 0.739],
    [-0.207, 0.705, 0.756],
    [-0.388, col ? 0.661 : 0.589, 0.735],
    [-0.567, col ? 0.528 : 0.474, 0.673],
    [-0.696, 0.382, 0.615],
    [-0.789, 0.23, 0.48],
    [-0.821, 0, 0.224],
  ];
  const shape = new T.SphereGeometry(1, 96, 66, -pi / 2);
  const { position: v, uv } = shape.attributes;
  const gauss = (x, w) => Math.exp(-((x / w) ** 2));
  for (let i = 0; i < v.count; i++) {
    const a = (uv.getX(i) - 0.5) * 2 * pi;
    const t = (1 - uv.getY(i)) * (rings.length - 1),
      j = Math.min(rings.length - 2, Math.floor(t));
    const [y, w, d] = rings[j].map(
      (f, k) => f + (rings[j + 1][k] - f) * (t - j),
    );
    const x = w * sin(a),
      f = cos(a),
      u = Math.abs(x);
    const socket = gauss(u - 0.313, 0.199) * gauss(y + 0.011, 0.106);
    const brow = gauss(u - 0.281, 0.222) * gauss(y - 0.134, 0.085);
    const ridge =
      gauss(x, 0.079) *
      (0.095 * gauss(y + 0.124, 0.21) + 0.066 * gauss(y + 0.232, 0.052));
    const z =
      (d + 0.02) * f +
      0.012 +
      Math.max(0, f) *
        (ridge +
          0.062 * brow -
          (founder ? 0.117 : 0.071) * socket +
          0.059 * gauss(u - 0.398, 0.166) * gauss(y + 0.212, 0.115));
    v.setXYZ(i, x * (founder ? 0.877 : 1), y * (founder ? 1.081 : 1), z);
    uv.setY(i, 0.5 + y * 0.5);
  }
  shape.computeVertexNormals();
  p.add(new T.Mesh(shape, titanPortrait(type)));
}
