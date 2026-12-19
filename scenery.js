function makeScenery() {
  // Sculpted backdrop and modular, bendable fortress sections.
  const land = group(),
    tiles = [];
  {
    const puff = new T.SphereGeometry(0.5, 12, 8);
    const foliage = new T.SphereGeometry(0.5, 8, 6);
    const drum = new T.CylinderGeometry(0.5, 0.5, 1, 16);
    const tapered = new T.CylinderGeometry(0.18, 0.5, 1, 16);
    const tip = new T.ConeGeometry(0.5, 1, 16);
    const houseRoof = new T.ConeGeometry(0.7071, 1, 4).rotateY(pi / 4);
    const pebble = (p, ...args) => mesh(p, foliage, ...args);

    // Layered clouds above a line of snow-capped hills.
    for (let j = 0; j < 12; j++) {
      const x = -77 + j * 14,
        y = 5 + 6 * rnd(),
        z = -43 - 15 * rnd();
      for (let k = -2; k <= 2; k++) {
        mesh(
          land,
          puff,
          0xfffaff,
          x + k * 2.6,
          y - 0.4 * Math.abs(k),
          z,
          7,
          6 - 2 * Math.abs(k) + rnd() * 2,
          5,
        );
      }
    }
    for (let i = 0; i < 26; i++) {
      const x = (i % 2 === 0 ? -1 : 1) * (12 + Math.floor(i / 2) * 5.6),
        z = -53 - rnd() * 17;
      const h = 12 + rnd() * 13;
      mesh(
        land,
        tapered,
        i % 3 === 0 ? 0x5a8aad : 0x4d8596,
        x,
        h / 2 - 16,
        z,
        20,
        h,
        19,
      );
      mesh(land, tip, 0xe9f7ff, x, h - 14, z, 7.4, 4.2, 7.15);
      mesh(land, puff, 0x529688, x, -8, z + 11, 27, 15 + rnd() * 8, 21);
    }
    bake(land);

    // One open-bottom mesh with soft bevels, shared across every coping stone.
    function stoneShape() {
      const verts = [],
        indices = [];
      for (let k = 0; k < 3; k++) {
        const d = k === 2 ? 0.46 : 0.5;
        for (const [a, b] of [
          [-1, -1],
          [-1, 1],
          [1, 1],
          [1, -1],
        ]) {
          const i = verts.length / 3;
          const f = a * b > 0;
          verts.push(
            a * (d - (f ? 0.055 : 0)),
            k === 0 ? -0.5 : k === 1 ? 0.38 : 0.5,
            b * (d - (f ? 0 : 0.055)),
          );
          verts.push(
            a * (d - (f ? 0 : 0.055)),
            k === 0 ? -0.5 : k === 1 ? 0.38 : 0.5,
            b * (d - (f ? 0.055 : 0)),
          );
          if (k < 2)
            for (let j = i; j <= i + 1; j++) {
              const n = (j + 1) % 8 === 0 ? j - 7 : j + 1;
              indices.push(j, n, n + 8, j, n + 8, j + 8);
            }
        }
      }
      for (let j = 17; j < 23; j++) indices.push(16, j, j + 1);
      const shape = new T.BufferGeometry();
      shape.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
      shape.setIndex(indices);
      shape.computeVertexNormals();
      return shape;
    }
    const stone = stoneShape();
    function tower(p, s, z, y) {
      const turret = group(p, 10.5 * s, y, z);
      const ring = (color, h, d, w) =>
        mesh(turret, drum, color, 0, h, 0, d, w, d);
      ring(0xf2c79e, -4, 3.62, 10.6);
      ring(0xc78366, -0.35, 3.9, 0.18);
      ring(0xffdfb7, -0.19, 4.07, 0.22);
      ring(0x76424a, 1.18, 4.26, 0.31);
      for (let j = -1; j <= 4; j++) {
        const pane = group(turret);
        pane.rotation.y = (-s * j * pi) / 6;
        box(pane, 0x433457, 0, 0.43, 1.8, 0.334, 0.76, 0.06);
        pebble(pane, 0x433457, 0, 0.8, 1.81, 0.335, 0.347, 0.07);
        box(pane, 0xffc271, 0, 0.42, 1.84, 0.15, 0.5, 0.035);
      }
      mesh(turret, tapered, 0xad3346, 0, 2.63, 0, 4.65, 2.72, 4.65);
      mesh(turret, tip, 0xce4851, 0, 4.54, 0, 2, 1.58, 2);
      ring(0xf4a644, 3.89, 1.92, 0.09);
      pebble(turret, gold, 0, 5.39, 0, 0.39, 0.44, 0.39);
      box(turret, 0x765054, 0, 6.02, 0, 0.071, 1.18, 0.071);
      box(turret, 0xb12649, 0.57 * s, 6.25, 0, 1.19, 0.53, 0.048);
    }
    function banner(p, s) {
      const t = group(p, s * 4.88, 0, -3);
      const ruby = 0xb21939;
      box(t, 0x57394e, 0, 3.3, 0, 0.117, 4.48, 0.117);
      pebble(t, 0xfab32d, 0, 5.64, 0, 0.256, 0.32, 0.256);
      box(t, 0x583136, s * 0.73, 5.31, 0, 1.78, 0.1, 0.11);
      const cloth = group(t, s * 0.78, 4.1, 0);
      box(cloth, ruby, 0, 0, 0, 1.28, 2.38, 0.078);
      box(cloth, ruby, 0, -1.14, 0, 0.905, 0.905, 0.078).rotation.z = pi / 4;
      for (const a of [-1, 1]) {
        box(cloth, gold, 0.52 * a, 0, 0.05, 0.039, 2.37, 0.01);
        box(cloth, gold, 0.255 * a, -1.4, 0.05, 0.04, 0.759, 0.01).rotation.z =
          (-a * pi) / 4;
        for (let j = 0; j < 3; j++) {
          box(
            cloth,
            0xffde7a,
            a * (0.23 - j * 0.039),
            0.31 - j * 0.167,
            0.061,
            0.425 - j * 0.067,
            0.104,
            0.014,
          ).rotation.z = a * 0.47;
        }
      }
      box(cloth, gold, 0, -0.343, 0.07, 0.231, 0.231, 0.021).rotation.z =
        pi / 4;
    }
    // Hazard markings line only the two real edges of the gap.
    function gap(tile) {
      for (let z of [-4, -16]) box(tile, 0x805148, 0, -6.12, z, 10, 12, 8);
      for (let z of [-7.78, -12.22]) {
        box(tile, 0x4a3136, 0, 0, z, 9, 0.078, 0.48);
        for (let i = -6; i <= 6; i++)
          box(tile, gold, i * 0.69, 0.05, z, 0.36, 0.05, 0.46).rotation.y =
            0.29;
      }
      for (let l of [-1, 0, 1])
        for (let h of [0, 1])
          for (let side of [-1, 1])
            box(
              tile,
              0xffcb22,
              l * 2.68 + side * 0.29,
              0.018,
              -6.74 + h * 0.85,
              0.78,
              0.036,
              0.225,
            ).rotation.y = -side * 0.61;
    }
    const palette = [0xe8c7aa, 0xe1bfa3, 0xf2d3af, 0xe8c3a2, 0xe8c8a8];
    for (let k = 0; k < 7; k++) {
      const tile = group(),
        broken = k === 6;
      tiles.push(tile);
      if (broken) gap(tile);
      for (let j = 0; j < 16; j++) {
        if (broken && j >= 6 && j <= 9) continue;
        let x = -5,
          z = -j * 1.25 - 0.625;
        if (!broken) box(tile, 0x9b715e, 0, -5.12, z, 10, 10, 1.25);
        while (x < 4.99) {
          let w = Math.min(5 - x, 1.45 + rnd() * 1.35);
          if (5 - x - w < 1) w = 5 - x;
          box(
            tile,
            palette[Math.floor(rnd() * 5)],
            x + w / 2,
            -0.104,
            z,
            w - 0.023,
            0.206,
            1.229,
          );
          x += w;
        }
      }
      for (const s of [-1, 1]) {
        for (let j = 0; j < 10; j++) {
          if (broken && (j === 4 || j === 5)) continue;
          const z = -1 - j * 2;
          box(tile, 0xad7b66, s * 4.77, 0.233, z, 0.94, 0.535, 1.982);
          mesh(tile, stone, 0xf6d5ad, s * 4.77, 0.529, z, 1.06, 0.15, 1.98);
          mesh(tile, stone, 0xd1a485, s * 4.77, 0.885, z, 0.899, 0.6, 1.081);
          mesh(tile, stone, 0xffdfb5, s * 4.77, 1.19, z, 1, 0.174, 1.18);
          if (j % 2 === 0) {
            for (let i = 0; i < 2; i++) {
              const x = s * (9 + i * 5 + rnd() * 1.5),
                y = -3 - rnd() * 5;
              box(tile, 0xffd5a9, x, y - 5, z, 3.76, 10, 3.8);
              mesh(
                tile,
                houseRoof,
                [0xbd4b42, 0xe87549, 0x426983][(j + i + k) % 3],
                x,
                y + 1,
                z,
                4.38,
                2.25,
                4.24,
              );
              box(tile, 0xa7654c, x + 0.96, y + 1.05, z, 0.53, 1.81, 0.5);
            }
          } else {
            const y = -2.9 - rnd() * 2;
            pebble(tile, 0x268275, s * 7, y, z, 3, 5, 3.58);
            pebble(tile, 0x89b454, s * 7.15, y + 1.3, z, 2.8, 3.52, 3.29);
          }
        }
        tower(tile, s, -11 - s * 3, 0.46 - rnd() * 1.74);
        banner(tile, s);
      }
      bake(tile);
      // Soft contact shading at both sides of the causeway.
      const { position, color } = tile.children[0].geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const x = Math.abs(position.getX(i)),
          y = position.getY(i);
        const shade =
          y < 0.1 ? Math.max(0.57, 1 - Math.max(0, x - 3.25) * 0.36) : 1;
        color.setXYZ(
          i,
          color.getX(i) * shade,
          color.getY(i) * shade,
          color.getZ(i) * shade,
        );
      }
    }
  }

  return { land, tiles };
}
