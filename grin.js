// The same painted head and articulated rig are shared by the chase and lane enemies.
function grinningTitan() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const c = canvas.getContext("2d");
  c.fillStyle = "#df995e";
  c.fillRect(0, 0, 2048, 1024);
  c.translate(1024, 512);
  c.scale(1.6, 1.6);
  c.lineCap = "round";
  c.lineJoin = "round";
  const ink = "#3d1c17";
  function path(d, fill, stroke, width = 2) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
    return p;
  }
  function oval(x, y, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 2 * pi);
    c.fill();
  }
  const shadow = c.createLinearGradient(0, -160, 0, 270);
  shadow.addColorStop(0, "#ffd88e");
  shadow.addColorStop(0.54, "#e7a166");
  shadow.addColorStop(1, "#985334");
  c.fillStyle = shadow;
  c.fillRect(-645, -325, 1290, 650);
  path("M-83 -102 Q-27 -80 5 -90 T79 -93 Q49 -100 7 -96 T-83 -102", "#995735");
  path("M-50 -78 Q0 -67 35 -76", null, "#b97545", 2);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    path(
      "M-2 -196 C55 -255 173 -268 218 -186 C245 -136 226 -23 261 42 L277 -4 Q327 13 343 88 Q417 160 654 155 L654 -332 L-2 -332Z",
      "#31201c",
    );
    // Combed hair, drawn in tapered groups down to the nape.
    for (let j = 0; j < 47; j++) {
      let x = 281 + j * 8.15,
        y = 40 + 92 * Math.min(1, (x - 281) / 147);
      c.beginPath();
      c.moveTo(x - 74, -233);
      c.bezierCurveTo(x - 82, -98, x + 18, -58, x, y - 17 * cos(j * 0.4));
      c.lineWidth = j % 4 === 0 ? 4.4 : 2.2;
      c.strokeStyle = j % 4 === 0 ? "#21171a" : j % 2 ? "#4e3026" : "#392520";
      c.stroke();
    }
    path(
      "M18 -53 Q8 -25 25 4 Q55 48 115 16 Q135 11 154 23 Q124 -29 94 -38Z",
      "#9f5835",
    );
    path("M25 -15 Q60 -41 122 -3 Q81 34 44 13Z", "#693524");
    const socket = "M30 -7 Q57 -24 111 0 Q70 30 30 -7Z";
    c.save();
    c.clip(path(socket, "#ffefbe"));
    oval(65, -6, 17, 16, "#643822");
    oval(65, -6, 11, 12, "#261419");
    oval(70, -10, 4, 4, "white");
    c.restore();
    path(socket, null, ink, 4);
    path(
      "M15 -64 Q20 -32 49 -39 Q110 -52 139 -13 Q101 -37 56 -27 Q15 -15 15 -64",
      ink,
    );
    path("M36 14 Q66 37 115 13 M106 7 Q130 5 146 18", null, "#824327", 3);
    path(
      "M36 38 Q44 67 97 57 Q143 41 157 86 Q140 61 118 67 Q65 81 36 38",
      "#ac6339",
    );
    path("M128 64 Q171 58 147 119 M103 140 Q70 172 22 168", null, "#874327", 4);
    c.restore();
  }
  path("M-149 74 Q0 132 149 74 Q119 161 0 164 Q-119 161 -149 74Z", "#9b5536");
  path(
    "M-146 71 C-79 101 87 101 146 71 Q114 151 0 153 Q-114 151 -146 71Z",
    "#32161a",
    ink,
    5,
  );
  for (let j = -7; j < 7; j++) {
    const tooth = (i, row) => {
      let u = i / 7;
      return [
        u * 139 * (1 - row * 0.21),
        80 + row * 63 + (15 - row * 23) * (1 - u * u) - row * 41 * u * u,
      ];
    };
    for (let r of [0, 0.5]) {
      let pts = [
        tooth(j, r),
        tooth(j + 1, r),
        tooth(j + 1, r + 0.5),
        tooth(j, r + 0.5),
      ];
      path(
        "M" + pts.join(" L") + "Z",
        r ? "#ffe0a1" : "#fff1c5",
        "#532c1c",
        2.7,
      );
    }
  }
  path("M-48 181 Q0 190 56 176", null, "#935434", 4);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const root = group(),
    body = group(root),
    head = group(body, 0, 1.82, 0.13),
    bust = group(body);
  const skull = new T.Mesh(
    new T.SphereGeometry(1, 64, 44, -pi / 2),
    new T.MeshStandardMaterial({ map, roughness: 0.56 }),
  );
  skull.material.onBeforeCompile = satin.onBeforeCompile;
  shapeJaw(skull,[.928,1.037,.181,.065]);
  skull.scale.set(0.91, 0.99, 0.854);
  head.scale.setScalar(0.85);
  head.add(skull);
  const tan = 0xe7a166,
    shade = 0xa25936;
  const details = group(head);
  ball(details, tan, 0, -0.105, 0.85, 0.207, 0.417, 0.216).rotation.x = -0.43;
  ball(details, tan, 0, -0.251, 0.946, 0.242, 0.202, 0.229);

  for (const s of [-1, 1]) {
    ball(details, tan, s * 0.891, -0.101, 0, 0.274, 0.424, 0.247);
    ball(details, shade, s * 0.947, -0.097, 0.091, 0.129, 0.251, 0.072);
    ball(details, tan, s * 0.106, -0.239, 0.879, 0.119, 0.12, 0.126);
    ball(details, 0x74361f, s * 0.081, -0.295, 1, 0.055, 0.029, 0.022);
    ball(bust, tan, s * 0.225, 0.978, 0.142, 0.631, 0.448, 0.487);
    ball(bust, tan, s * 0.385, 1.018, -0.081, 0.514, 0.505, 0.501);
    ball(
      bust,
      0xe09a60,
      s * 0.234,
      0.984,
      -0.205,
      0.583,
      0.411,
      0.345,
    ).rotation.z = s * 0.32;
    ball(
      bust,
      0xf4b572,
      s * 0.206,
      0.959,
      -0.373,
      0.194,
      0.044,
      0.028,
    ).rotation.z = s * 0.42;
    ball(bust, 0xcf8656, s * 0.149, 0.785, -0.269, 0.317, 0.287, 0.191);
    const arm = group(body, s * 0.55, 1.07, 0.02),
      leg = group(body, s * 0.217, 0.505, 0);
    ball(arm, tan, 0, -0.218, 0, 0.35, 0.762, 0.391);
    ball(arm, tan, 0, -0.626, 0.114, 0.274, 0.622, 0.301).rotation.x = -0.44;
    ball(arm, tan, 0, -0.882, 0.25, 0.321, 0.301, 0.301);
    for (let j = -1; j <= 1; j++)
      ball(arm, tan, j * 0.08, -0.95, 0.32, 0.106, 0.204, 0.134);
    ball(leg, 0x53353b, 0, -0.108, 0, 0.417, 0.37, 0.424);
    ball(leg, tan, 0, -0.291, 0, 0.303, 0.399, 0.293);
    ball(leg, tan, 0, -0.432, 0.085, 0.364, 0.222, 0.523);
    bake(leg);
    bake(arm);
  }
  ball(bust, tan, 0, 0.88, 0, 1.121, 1.013, 0.743);
  ball(bust, 0x53353b, 0, 0.505, 0, 0.932, 0.384, 0.669);
  bake(details);
  ribMantle(bust, "grin");
  bake(bust);
  vinyl(root);
  root.pose = function (t, run) {
    const body = this.children[0],
      head = body.children[0];
    const f = sin(t);
    body.position.y = 0.045 + (run ? 0.109 : 0.026) * Math.abs(f);
    body.rotation.z = f * (run ? 0.079 : 0.023);
    head.rotation.set(
      run ? 0.1 : -0.176,
      0.094 * sin(0.49 * t),
      -0.166 + 0.057 * f,
    );
    for (let i = 0; i < 2; i++) {
      const s = i * 2 - 1,
        arm = body.children[2 + i * 2],
        leg = body.children[3 + i * 2];
      arm.rotation.z = s * (0.263 + 0.074 * f);
      arm.rotation.x = run ? -0.48 - s * f * 1.04 : -0.69 + s * 0.196 * f;
      leg.rotation.x = s * f * (run ? 0.996 : 0.1);
    }
  };
  root.pose(0, false);
  return root;
}
