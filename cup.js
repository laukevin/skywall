// A cartridge-sized local save. Private windows and restricted file viewers
// can keep playing, with the same book held in memory for this session.
function readSlot(key) {
  try {
    return JSON.parse(localStorage.getItem("skywall:" + key));
  } catch {
    return null;
  }
}
function writeSlot(key, value) {
  try {
    localStorage.setItem("skywall:" + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function makeCup() {
  const finish = 1260,
    stages = ["Highland", "Sunset", "Starlight"];
  const book = $("book"),
    modes = [...document.querySelectorAll("[data-mode]")],
    starts = [...document.querySelectorAll("[data-stage]")];
  let cup = false,
    stage = 0,
    draft = 0,
    pick = 0,
    hits = 0,
    crests = 0,
    leg = -1,
    stampEnd = 0,
    storage = true;
  const records = names.map((_, i) => {
    const r = readSlot("best-v1-" + i);
    const valid = (x) => (Number.isSafeInteger(x) && x >= 0 ? x : 0);
    return {
      metres: valid(r?.metres),
      points: valid(r?.points),
      cup: Math.min(1260, valid(r?.cup)),
      wings: Math.min(9, valid(r?.wings)),
      cups: valid(r?.cups),
    };
  });
  function rank(n) {
    return n === 9 ? "Crown" : n >= 7 ? "Gold" : n >= 4 ? "Silver" : "Bronze";
  }
  function showChoices() {
    modes.forEach((b, i) => b.setAttribute("aria-pressed", i === draft));
    starts.forEach((b, i) => {
      b.setAttribute("aria-pressed", draft === 0 && i === pick);
      b.disabled = !!draft;
    });
    $("rule").textContent = draft
      ? "1,260 m  •  All three districts. Finish with 4 crests for silver, 7 for gold or all 9 for the crown."
      : "Choose a starting district. The scenery changes every 420 m. How far can you go?";
  }
  // A magnified visual viewport can be smaller than the layout viewport.
  // Constrain the native dialog and let focus(including real Tab) reveal the
  // active control without moving focus or borrowing any game-pointer events.
  function fitBook(target) {
    const view = window.visualViewport;
    if (!view) return;
    book.style.setProperty("--book-view-width", view.width + "px");
    book.style.setProperty("--book-view-height", view.height + "px");
    const scroller = $("scores");
    if (!scroller.hidden)
      scroller.style.setProperty(
        "--scores-view-height",
        Math.max(44, view.height - 2 * scroller.offsetTop) + "px",
      );
    if (book.open && book.contains(target))
      target.scrollIntoView({ block: "nearest", inline: "center" });
  }
  window.visualViewport?.addEventListener("resize", () =>
    fitBook(document.activeElement),
  );
  book.addEventListener("close", () => {
    // A modal can pan the visual viewport away from its opener. Native close
    // restores focus first; reveal whichever opener received it without
    // changing focus, browser magnification, or an already-started run.
    setTimeout(() => {
      const target = document.activeElement;
      if (
        book.open ||
        mode !== "home" ||
        ![$("records"), $("course")].includes(target)
      )
        return;
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
    }, 0);
  });
  book.addEventListener("focusin", (e) => {
    const target = e.target.closest('button, [tabindex="0"]');
    if (!target) return;
    // Native focus scrolling runs after this event; reveal again afterwards.
    setTimeout(() => {
      if (document.activeElement === target) fitBook(target);
    }, 0);
  });
  $("scores").addEventListener("keydown", (event) => {
    if (
      event.target !== $("scores") ||
      !["ArrowLeft", "ArrowRight"].includes(event.key)
    )
      return;
    event.preventDefault();
    $("scores").scrollBy({
      left: event.key === "ArrowRight" ? 40 : -40,
      behavior: "instant",
    });
  });
  function openBook(scores) {
    if (mode !== "home") return;
    cancelGestures();
    $("bookTitle").textContent = scores ? "Records" : "Course select";
    $("setup").hidden = scores;
    $("scores").hidden = !scores;
    draft = +cup;
    pick = stage;
    showChoices();
    if (scores) {
      $("bests").replaceChildren();
      records.forEach((r, i) => {
        const row = $("bests").insertRow();
        row.classList.toggle("selected", i === choice);
        for (const t of [
          names[i],
          r.metres ? r.metres + " m" : "—",
          r.cups
            ? rank(r.wings) + " · " + r.wings + "/9"
            : r.cup
              ? r.cup + " m"
              : "—",
        ])
          row.insertCell().textContent = t;
      });
      $("bookNote").textContent = storage
        ? "Best distance and highest cup for each runner."
        : "Records are available for this session only.";
    }
    fitBook();
    book.showModal();
    fitBook(document.activeElement);
    if (!scores) modes[draft].focus();
  }
  $("course").onclick = () => openBook(false);
  $("records").onclick = () => openBook(true);
  $("close").onclick = () => book.close();
  book.onclick = (e) => {
    if (e.target === book) book.close();
  };
  modes.forEach(
    (b, i) =>
      (b.onclick = () => {
        draft = i;
        showChoices();
      }),
  );
  starts.forEach(
    (b, i) =>
      (b.onclick = () => {
        pick = i;
        showChoices();
      }),
  );
  $("accept").onclick = () => {
    cup = !!draft;
    stage = pick;
    $("course").querySelector("span").textContent = cup
      ? "WALL CUP"
      : stage
        ? stages[stage].toUpperCase()
        : "ENDLESS";
    book.close();
  };
  function begin() {
    hits = crests = 0;
    stampEnd = 0;
    leg = -1;
    if (cup) seed = 54723;
    $("crests").textContent = cup ? "0/9" : "0";
    $("stamp").hidden = true;
    $("flash").hidden = $("chase").hidden = true;
    $("race").hidden = false;
  }
  function collect() {
    crests++;
    $("crests").textContent = crests + (cup ? "/9" : "");
    cheer("✦  " + crests + (cup ? " / 9" : "") + "  ✦");
    tone(980, 0.31);
  }
  function cheer(text) {
    $("stamp").textContent = text;
    $("stamp").hidden = false;
    stampEnd = time + 0.69;
    $("stamp")
      .getAnimations()
      .forEach((a) => {
        a.currentTime = 0;
      });
  }
  function update() {
    const district = Math.floor(distance / 420);
    if (leg !== district) {
      leg = district;
      const section = (leg + (cup ? 0 : stage)) % 3;
      $("district").textContent = stages[section];
      $("leg").className = ["day", "dusk", "night"][section];
      if (leg > 0) cheer(stages[section].toUpperCase());
    }
    $("road").firstElementChild.style.transform =
      "scaleX(" + (cup ? distance / finish : (distance % 420) / 420) + ")";
    $("flash").hidden = $("chase").hidden = pressure <= 0;
    if (pressure > 0) {
      const label = pursuerName().toUpperCase() + " CLOSE!";
      if ($("chaseName").textContent !== label)
        $("chaseName").textContent = label;
      const remaining = Math.ceil(pressure) + "s";
      if ($("chaseClock").textContent !== remaining)
        $("chaseClock").textContent = remaining;
      $("chaseBar").firstElementChild.style.transform =
        "scaleX(" + pressure / recovery + ")";
      $("flash").style.opacity =
        Math.min(1, pressure) * (0.54 + 0.27 * cos(12 * time));
    }
    $("stamp").hidden = time >= stampEnd;
  }
  function result(lost, won) {
    $("race").hidden =
      $("flash").hidden =
      $("stamp").hidden =
      $("chase").hidden =
        true;
    const d = Math.floor(distance),
      r = records[choice];
    const pb = cup
      ? won
        ? !r.cups || crests > r.wings
        : d > r.cup
      : d > r.metres;
    if (lost) {
      if (cup) {
        r.cup = Math.max(r.cup, d);
        if (won) {
          r.wings = Math.max(r.wings, crests);
          r.cups++;
        }
      } else {
        r.metres = Math.max(d, r.metres);
        r.points = Math.max(saved, r.points);
      }
      storage = writeSlot("best-v1-" + choice, r);
    }
    $("summary").innerHTML =
      "<span>" +
      d +
      ' m</span><span><svg><use href="#star"/></svg>' +
      saved +
      '</span><span><svg><use href="#medal"/></svg>' +
      crests +
      (cup ? "/9" : "") +
      "</span>";
    $("award").textContent = won
      ? rank(crests).toUpperCase() + "  •  " + (hits ? "WALL CUP" : "FLAWLESS")
      : lost && pb
        ? "NEW RECORD!"
        : names[choice].toUpperCase() +
          "  •  " +
          (cup ? "WALL CUP" : "ENDLESS");
    $("award").classList.toggle("gold", lost && (pb || won));
  }
  return {
    begin,
    collect,
    update,
    result,
    cheer,
    hit() {
      hits++;
    },
    get race() {
      return cup;
    },
    get finish() {
      return finish;
    },
    get offset() {
      return cup ? 0 : stage * 420;
    },
  };
}

// An outlined winged enamel crest. Baked once, then shared by all nine jumps.
function wingCrest() {
  const token = group();
  token.removeFromParent();
  const coin = (r, z, color) => {
    const cylinder = new T.CylinderGeometry(r, r, 0.076, 24).rotateX(pi / 2);
    mesh(token, cylinder, color, 0, 0, z, 1, 1, 1);
  };
  for (const sign of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const feather = group(token, sign * (0.75 - 0.1 * i), 0.22 - 0.23 * i, 0);
      feather.rotation.z = sign * 0.43;
      ball(feather, 0x18366c, 0, 0, 0, 1.23 - i * 0.15, 0.41, 0.18);
      ball(
        feather,
        i === 0 ? 0xffffff : 0x9deaff,
        0,
        0.01,
        0.06,
        1.14 - i * 0.15,
        0.315,
        0.136,
      );
    }
  coin(0.73, 0.1, 0x1a214b);
  coin(0.65, 0.16, 0x23bcff);
  coin(0.53, 0.23, 0x1260ce);
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = pi / 2 + (i * pi) / 5,
      r = i % 2 ? 0.29 : 0.55;
    star[i ? "lineTo" : "moveTo"](r * cos(a), r * sin(a));
  }
  const face = new T.ShapeGeometry(star);
  mesh(token, face, 0xffdb27, 0, 0, 0.31, 1, 1, 1);
  bake(token);
  token.children[0].material = new T.MeshBasicMaterial({
    vertexColors: true,
    fog: false,
  });
  return token;
}

function finishLine() {
  const gate = group();
  for (const side of [-1, 1]) {
    box(gate, 0x132658, side * 4.49, 3, 0, 0.31, 6, 0.3);
    ball(gate, 0xffb911, side * 4.49, 6.02, 0, 0.52, 0.6, 0.52);
    for (let i = 0; i < 5; i++)
      box(gate, 0xffd330, side * 4.49, 1.46 + 0.81 * i, 0, 0.355, 0.25, 0.35);
  }
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 2; j++) {
      const color = (i + j) % 2 ? 0x141b35 : 0xffffff;
      box(gate, color, (i - 9.5) * 0.45, 5.1 + j * 0.45, 0, 0.45, 0.45, 0.12);
      box(gate, color, (i - 9.5) * 0.45, 0.023, j * 0.45, 0.45, 0.038, 0.45);
    }
  bake(gate);
  gate.children[0].material = new T.MeshBasicMaterial({ vertexColors: true });
  gate.visible = false;
  return gate;
}
