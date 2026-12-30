(() => {
  "use strict";
  const { isFloor } = window.Dungeon;
  const palettes = {
    gallows: { stone: [176, 143, 57], floor: [131, 98, 68], dark: [21, 8, 24], warm: [1.32, 1.06, .48] },
    ink: { stone: [151, 160, 164], floor: [114, 126, 131], dark: [5, 9, 18], warm: [1.19, 1.1, .9] },
    ember: { stone: [118, 102, 98], floor: [99, 86, 89], dark: [23, 19, 28], warm: [1.32, .91, .61] },
    moss: { stone: [92, 113, 108], floor: [81, 102, 91], dark: [16, 29, 29], warm: [1.27, 1.03, .69] },
    iron: { stone: [103, 101, 125], floor: [82, 77, 97], dark: [20, 19, 34], warm: [1.36, .86, .65] },
  };
  const sizes = {
    torch: [.44, .93], chest: [.69, .48], open: [.69, .52], trap: [.78, .23], sprung: [.78, .15],
    exit: [.88, .97], rat: [.62, .43], skeleton: [.74, .91], slime: [.76, .64], sentinel: [.8, .96], boss: [.96, 1.09],
  };
  const textureSize = 64;

  function noise(x, y, seed = 0) {
    let n = Math.imul(x + 97, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul(seed + 12, 144664877);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function makeTexture(floor, variant) {
    const data = new Float32Array(textureSize ** 2);
    const brickHeight = floor ? 32 : 16;
    const brickWidth = floor ? 32 : 32;
    for (let y = 0; y < textureSize; y++) {
      const row = Math.floor(y / brickHeight);
      for (let x = 0; x < textureSize; x++) {
        const shifted = x + (floor ? 0 : row % 2 * 16);
        const brick = Math.floor(shifted / brickWidth);
        const px = shifted % brickWidth;
        const py = y % brickHeight;
        const chip = noise(Math.floor(x / 2), Math.floor(y / 2), variant);
        const fleck = noise(x, y, variant + 4);
        let value = .79 + noise(brick, row, variant) * .32 + chip * .23 + fleck * .12;
        if (px === 0 || py === 0 || (px === 1 && chip < .25)) value *= .42;
        else if (px === 1 || py === 1) value *= 1.27;
        else if (px === brickWidth - 1 || py === brickHeight - 1) value *= .65;
        else if (px === brickWidth - 2 || py === brickHeight - 2) value *= .84;
        if (py > 3 && py < brickHeight - 3 && (x + y * 2 + variant * 3) % 31 < 2 && chip > .54) value *= .69;
        data[y * textureSize + x] = value;
      }
    }
    return data;
  }

  const wallTextures = Array.from({ length: 5 }, (_, i) => makeTexture(false, i));
  const floorTexture = makeTexture(true, 7);
  const ceilingTexture = makeTexture(true, 14);

  function canvasOf(width, height = width) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function art(width, height, paint) {
    const canvas = canvasOf(width, height);
    const ctx = canvas.getContext("2d");
    const rect = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
    const poly = (color, points) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fill();
    };
    paint(rect, poly);
    const bitmap = ctx.getImageData(0, 0, width, height);
    for (let i = 3; i < bitmap.data.length; i += 4) bitmap.data[i] = bitmap.data[i] < 128 ? 0 : 255;
    ctx.putImageData(bitmap, 0, 0);
    return canvas;
  }

  const torchFrames = [0, 1, 2].map(frame => art(32, 64, (r, p) => {
    r("#1c1517", 9, 60, 14, 4); r("#49322e", 12, 54, 8, 7);
    r("#271b20", 13, 26, 6, 30); r("#8a5540", 14, 29, 2, 26); r("#c5824b", 15, 32, 1, 12);
    p("#25191d", [[6, 23], [26, 23], [22, 32], [10, 32]]);
    p("#87412b", [[7, 24], [25, 24], [21, 29], [11, 29]]);
    r("#df8a45", 8, 24, 16, 2); r("#eab063", 10, 25, 8, 1);
    p("#9b3824", [[7, 23], [6, 17], [9, 10], [11, 13], [14, 6], [17 + frame, 2 + frame], [19, 10], [23, 7], [24, 14], [27, 20], [23, 24]]);
    p("#f68034", [[9, 23], [8, 17], [11, 13], [12, 18], [15, 10], [17 + frame, 5], [19, 14], [22, 11], [23, 17], [25, 20], [22, 24]]);
    p("#ffbf55", [[11, 23], [11, 18], [14, 20], [16, 12], [18, 9 + frame], [20, 19], [22, 15], [23, 22], [20, 24]]);
    p("#fff1a7", [[14, 23], [15, 19], [17, 16 - frame], [19, 21], [21, 23]]);
    r("#feb459", 8 + frame, frame * 2 + 3, 1, 2); r("#f38348", 24 - frame, frame + 5, 1, 1);
  }));

  function chestArt(open) {
    return art(48, 34, (r, p) => {
      r("#1a1317", 2, 29, 44, 5);
      p("#2e1d1b", [[3, 16], [9, 11], [36, 11], [45, 16], [45, 30], [40, 33], [5, 33], [3, 29]]);
      if (open) {
        p("#4f2e21", [[5, 16], [9, 4], [36, 1], [43, 14], [39, 19]]);
        p("#201116", [[9, 14], [12, 7], [34, 5], [39, 14], [34, 16]]);
        r("#af7743", 9, 5, 7, 2); r("#d3a568", 29, 2, 7, 2);
      } else {
        p("#955632", [[5, 17], [9, 11], [34, 11], [42, 16], [39, 21], [6, 21]]);
        r("#c7854b", 9, 12, 26, 2); r("#b5693a", 7, 16, 30, 2);
      }
      r("#6f3b2a", 5, 21, 35, 10); r("#9d5832", 7, 22, 29, 2);
      r("#492725", 5, 25, 34, 1); r("#ab6537", 7, 27, 29, 1);
      r("#ae7850", 8, 17, 3, 15); r("#aa7449", 34, 17, 3, 15);
      r("#735041", 40, 19, 3, 10);
      if (!open) {
        r("#4e3230", 20, 18, 8, 10); r("#e3a650", 21, 19, 6, 7); r("#f2d07d", 21, 19, 6, 2); r("#42272a", 23, 22, 2, 3);
      }
    });
  }

  function trapArt(active) {
    return art(42, 16, (r, p) => {
      p("#302227", [[2, 15], [10, 6], [34, 6], [41, 15]]);
      p("#695354", [[3, 14], [11, 8], [33, 8], [39, 14]]);
      for (let x = 8; x < 36; x += 6) {
        r("#2b2026", x, 12, 3, 2);
        if (active) p("#c89b83", [[x, 13], [x + 1, (x % 4) + 3], [x + 3, 13]]);
      }
    });
  }

  const sprites = {
    chest: chestArt(false), open: chestArt(true), trap: trapArt(true), sprung: trapArt(false),
    exit: art(48, 56, (r, p) => {
      p("#2b3135", [[1, 55], [1, 23], [9, 8], [18, 2], [30, 2], [39, 8], [47, 23], [47, 55]]);
      p("#658881", [[4, 53], [4, 23], [12, 10], [19, 5], [29, 5], [36, 10], [44, 23], [44, 53]]);
      p("#14242b", [[9, 53], [9, 24], [14, 15], [21, 10], [27, 10], [34, 15], [39, 24], [39, 53]]);
      r("#8bb3a0", 18, 7, 11, 2); r("#accbbb", 5, 25, 2, 24); r("#accbbb", 41, 24, 2, 25);
      for (let i = 0; i < 5; i++) r(["#375154", "#465e5f"][i % 2], 14 - i * 2, 34 + i * 4, 20 + i * 4, 2);
      r("#9acaba", 23, 18, 2, 9); r("#9acaba", 20, 24, 8, 2); r("#9acaba", 22, 27, 4, 2);
    }),
    rat: art(46, 32, (r, p) => {
      p("#271c22", [[0, 29], [3, 25], [11, 25], [12, 17], [17, 12], [25, 12], [29, 8], [33, 8], [35, 13], [44, 19], [46, 24], [38, 29], [31, 31], [9, 31]]);
      p("#795050", [[4, 27], [13, 26], [14, 19], [20, 14], [31, 15], [33, 12], [36, 16], [43, 20], [43, 24], [33, 27], [18, 26], [11, 29], [4, 29]]);
      p("#a26a5d", [[15, 20], [20, 15], [30, 16], [26, 20], [19, 22]]);
      r("#b56f62", 31, 11, 3, 5); r("#ffac53", 36, 18, 3, 2); r("#efe0b3", 40, 24, 3, 2); r("#b38570", 18, 27, 5, 2); r("#b38570", 31, 27, 5, 2);
    }),
    slime: art(44, 38, (r, p) => {
      p("#1b2725", [[1, 35], [3, 27], [8, 22], [11, 11], [17, 8], [21, 3], [31, 3], [38, 10], [41, 25], [44, 35], [39, 38], [4, 38]]);
      p("#3c6952", [[4, 34], [9, 27], [14, 13], [21, 8], [28, 6], [34, 9], [37, 17], [38, 28], [41, 34]]);
      p("#70965f", [[10, 28], [15, 14], [24, 8], [30, 9], [26, 15], [21, 17], [18, 29]]);
      r("#acb97d", 18, 13, 4, 3); r("#192c27", 18, 22, 5, 6); r("#192c27", 30, 22, 5, 6);
      r("#eceaa5", 19, 23, 3, 2); r("#eceaa5", 31, 23, 3, 2); r("#25483c", 21, 31, 10, 3);
    }),
  };

  function humanoid(kind) {
    const royal = kind === "boss";
    const armored = kind !== "skeleton";
    const shade = royal ? "#77444b" : armored ? "#586373" : "#72695e";
    const light = royal ? "#b56763" : armored ? "#8f9c9b" : "#c2af8d";
    return art(56, 70, (r, p) => {
      r("#211a23", 7, 65, 44, 5);
      if (armored) p("#2a222e", [[15, 22], [39, 20], [44, 32], [51, 65], [8, 66]]);
      p("#26202a", [[19, 5], [35, 5], [39, 17], [36, 27], [43, 27], [49, 39], [46, 48], [38, 45], [38, 54], [42, 67], [31, 68], [28, 53], [26, 53], [23, 68], [12, 68], [16, 54], [17, 43], [9, 49], [3, 44], [7, 31], [15, 26], [18, 22], [15, 17]]);
      r(shade, 17, 31, 22, 21);
      p(light, [[17, 31], [23, 27], [33, 27], [39, 31], [35, 35], [29, 34], [26, 38], [22, 34], [19, 35]]);
      r(shade, 9, 35, 7, 9); r(light, 10, 34, 3, 7); r(shade, 40, 36, 6, 9); r(light, 40, 35, 5, 3);
      r(shade, 16, 52, 8, 13); r(shade, 31, 52, 7, 13); r(light, 18, 52, 3, 10); r(light, 32, 53, 3, 10);
      if (armored) {
        r("#302630", 18, 45, 20, 4); r("#d1a26d", 26, 45, 4, 4);
        r(shade, 16, 9, 22, 14); r(light, 18, 8, 17, 4); r(light, 19, 13, 3, 9);
      } else {
        r("#272128", 23, 36, 3, 13); r("#272128", 30, 36, 5, 12);
        for (let y = 37; y <= 46; y += 4) r(light, 19, y, 17, 2);
        r(light, 18, 9, 18, 13); r(light, 22, 21, 11, 6);
        r("#e2cd9e", 20, 9, 13, 3); r("#67564e", 24, 24, 7, 2);
      }
      r("#261c24", 21, 15, 14, 5);
      r(royal ? "#fff189" : "#ef7446", 22, 16, 3, 2); r(royal ? "#fff189" : "#ef7446", 31, 16, 3, 2);
      if (royal) {
        p("#d3a15e", [[17, 9], [15, 0], [22, 4], [27, 0], [32, 4], [40, 0], [37, 10]]);
        r("#fae191", 19, 7, 17, 2); r("#a6413c", 26, 5, 3, 3);
      }
      p("#9d9c97", [[5, 44], [0, 21], [2, 13], [6, 20], [9, 44]]);
      p("#dbd8bb", [[2, 16], [4, 22], [7, 40], [5, 42], [1, 22]]);
      r("#9e744f", 3, 42, 9, 3);
    });
  }
  for (const kind of ["skeleton", "sentinel", "boss"]) sprites[kind] = humanoid(kind);

  const pigments = {
    gallows: ["#ffe023", "#ff4894", "#281028", "#0f0913"],
    ink: ["#f2eee0", "#a9c1cd", "#465569", "#0c101a"],
    ember: ["#ffd890", "#ce7742", "#613934", "#1a1519"],
  };
  function drawPortrait(canvas, role, theme) {
    const [light, accent, mid, dark] = pigments[theme] ?? pigments.ember;
    const portrait = art(32, 32, (r, p) => {
      r(dark, 0, 0, 32, 32);
      for (let i = 0; i < 32; i += 2) r(mid, i, 0, 1, 32 - i);
      p(mid, [[0, 32], [2, 26], [10, 22], [8, 12], [13, 5], [21, 5], [26, 13], [22, 23], [31, 27], [32, 32]]);
      p("#bf805b", [[11, 12], [22, 11], [23, 18], [20, 23], [15, 23], [12, 19]]);
      r("#ffce93", 17, 13, 5, 5);
      r(dark, 12, 14, 4, 2); r(dark, 19, 14, 4, 2);
      r("#fff7cc", 15, 15, 1, 1); r("#fff7cc", 21, 15, 1, 1);
      r(dark, 16, 20, 4, 1);
      if (role === "guard") {
        p(accent, [[7, 14], [9, 7], [15, 3], [21, 4], [25, 9], [26, 14]]);
        r(light, 9, 11, 16, 2); r(light, 16, 5, 2, 14);
        r(dark, 10, 18, 14, 5);
        for (let i = 13; i < 23; i += 3) r(light, i, 19, 1, 3);
      } else {
        p(role === "hunter" ? "#b95836" : accent, [[5, 23], [7, 10], [14, 3], [20, 4], [26, 13], [18, 10], [12, 14], [11, 22]]);
        r(light, 10, 9, 4, 1); r(light, 12, 7, 4, 1);
        if (role === "scout") r(dark, 11, 17, 12, 6);
        if (role === "hunter") p(light, [[9, 11], [2, 1], [6, 2], [10, 6]]);
      }
      p(accent, [[3, 32], [5, 26], [10, 24], [18, 28], [24, 24], [27, 25], [21, 32]]);
      r(light, 13, 27, 4, 3); r(dark, 14, 28, 2, 1);
    });
    canvas.getContext("2d").drawImage(portrait, 0, 0);
  }

  function drawEmblem(canvas, theme) {
    const [light, accent, mid, dark] = pigments[theme] ?? pigments.ember;
    const ink = theme === "ink", plague = theme === "gallows";
    const { width, height } = canvas;
    const cx = width / 2;
    const scene = art(width, height, (r, p) => {
      r(light, 0, 0, width, height);
      if (width > 48) {
        for (let x = 0; x < width; x++) {
          const ridge = Math.floor(34 + Math.sin(x / 23) * 7 + Math.sin(x / 5) * 3 + noise(x, 2) * 5);
          r(ink ? accent : mid, x, ridge, 1, height);
          if (noise(x, 1) < .18) r(mid, x, Math.floor(noise(x, 5) * 30), 10, 1);
        }
        for (const x of [19, 35, 44, 58, 106, 122, 240, 289, 304, 316, 338]) {
          const y = Math.floor(12 + noise(x, 6) * 33);
          r(dark, x, y, 9, 55);
          p(dark, [[x - 2, y], [x + 4, y - 14], [x + 11, y]]);
          r(light, x + 3, y + 3, 2, 5);
        }
        for (let x = 0; x < width; x++) {
          const ridge = Math.floor(47 + 12 * Math.sin(x / 32) + noise(x, 7) * 5);
          r(dark, x, ridge, 1, 50);
          if (x % 3 === 0) r(mid, x, ridge + 2, 1, 4);
        }
      }
      for (let y = -20; y <= 20; y++) {
        const w = Math.round(Math.sqrt(400 - y * y));
        r(dark, cx - w, 23 + y, w * 2, 1);
      }
      if (plague) {
        p(accent, [[cx - 14, 8], [cx - 11, 19], [cx, 24], [cx + 11, 19], [cx + 14, 8], [cx + 16, 21], [cx, 32], [cx - 16, 21]]);
        p(light, [[cx - 11, 17], [cx, 13], [cx + 11, 17], [cx + 7, 26], [cx + 3, 28], [cx, 40], [cx - 4, 28], [cx - 7, 26]]);
        r(dark, cx - 7, 20, 5, 4); r(dark, cx + 2, 20, 5, 4);
      } else {
        p(light, [[cx - 9, 26], [cx - 4, 14], [cx - 2, 20], [cx + 3, 6], [cx + 8, 22], [cx + 4, 27]]);
        p(mid, [[cx - 4, 26], [cx + 1, 17], [cx + 4, 26]]);
        r(accent, cx - 10, 28, 20, 2); r(accent, cx - 2, 31, 4, 10);
      }
      for (let i = 0; i < width * 2; i++) r(dark, Math.floor(noise(i, 2) * width), Math.floor(noise(i, 9) * height), 1, 1);
    });
    canvas.getContext("2d").drawImage(scene, 0, 0);
  }

  const bosses = {};
  for (const theme of ["ink", "gallows"]) {
    const [light, accent, mid, dark] = pigments[theme];
    bosses[theme] = art(64, 72, (r, p) => {
      for (let side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const y = i * 13 + 15;
          const arm = (color, thickness) => p(color, [[32, y], [32 + side * 24, y - 4],
            [32 + side * 31, y - 15], [32 + side * 29, y + thickness], [32, y + thickness + 7]]);
          arm(dark, 7); arm(accent, 3); arm(mid, 1);
        }
      }
      for (let y = 0; y < 62; y++) {
        const w = Math.floor(7 + Math.sin(y / 20) * 10 + Math.sin(y * .55) * 2);
        const x = 32 + Math.round(4 * Math.sin(y / 8));
        r(dark, x - w - 3, y + 7, w * 2 + 6, 1);
        r(y % 6 === 0 ? dark : mid, x - w, y + 7, w * 2, 1);
        r(light, x - w, y + 7, y % 4 + 1, 1);
      }
      p(light, [[15, 19], [32, 7], [49, 19], [44, 38], [32, 50], [20, 38]]);
      p(dark, [[18, 24], [32, 14], [46, 24], [41, 37], [32, 47], [23, 37]]);
      for (let i = 0; i < 5; i++) {
        const x = 22 + i * 4;
        p(light, [[x, 21], [x + 3, 21], [x + 2, 28]]);
        p(light, [[x + 1, 38], [x + 4, 38], [x + 2, 31]]);
      }
      r(accent, 27, 27, 11, 5); r(dark, 31, 26, 3, 7);
    });
  }

  const iconArt = {
    sword: art(32, 32, (r, p) => {
      p("#272226", [[3, 29], [5, 24], [9, 21], [7, 18], [10, 16], [13, 18], [24, 5], [30, 2], [29, 9], [17, 23], [19, 26], [15, 29], [12, 26], [7, 31]]);
      p("#a7b3b0", [[13, 19], [25, 5], [29, 3], [27, 9], [16, 22]]);
      p("#eee0b7", [[14, 19], [27, 5], [24, 10], [16, 21]]);
      p("#d7a354", [[8, 18], [11, 18], [18, 25], [16, 27]]);
      p("#956347", [[6, 29], [5, 27], [11, 22], [13, 24], [8, 29]]);
    }),
    axe: art(32, 32, (r, p) => {
      p("#45302a", [[3, 29], [21, 6], [25, 9], [7, 32]]);
      p("#b37e52", [[5, 29], [22, 7], [24, 9], [6, 30]]);
      p("#576468", [[11, 9], [15, 3], [22, 3], [26, 7], [29, 10], [27, 19], [23, 22], [22, 16], [14, 10]]);
      p("#b9c9c0", [[13, 8], [16, 4], [23, 4], [21, 7], [17, 8], [15, 11]]);
      p("#d3d5bc", [[28, 10], [28, 16], [24, 20], [25, 14]]);
    }),
    spear: art(32, 32, (r, p) => {
      p("#4e3029", [[2, 30], [21, 10], [24, 13], [5, 32]]);
      p("#c49360", [[3, 30], [21, 10], [23, 12], [4, 31]]);
      p("#778783", [[18, 15], [21, 7], [31, 1], [27, 10], [22, 16]]);
      p("#e1dec0", [[21, 11], [29, 3], [25, 10], [21, 14]]);
      r("#d0a469", 19, 14, 4, 2);
    }),
  };

  function ray(level, x, y, dx, dy) {
    let mx = Math.floor(x), my = Math.floor(y);
    const scaleX = Math.abs(1 / dx), scaleY = Math.abs(1 / dy);
    const stepX = dx < 0 ? -1 : 1, stepY = dy < 0 ? -1 : 1;
    let edgeX = (dx < 0 ? x - mx : mx + 1 - x) * scaleX;
    let edgeY = (dy < 0 ? y - my : my + 1 - y) * scaleY;
    let side, distance;
    do {
      if (edgeX < edgeY) {
        side = 0;
        distance = edgeX;
        edgeX += scaleX;
        mx += stepX;
      } else {
        side = 1;
        distance = edgeY;
        edgeY += scaleY;
        my += stepY;
      }
    } while (isFloor(level, mx, my));
    const hit = side ? x + distance * dx : y + distance * dy;
    const u = Math.floor((hit - Math.floor(hit)) * textureSize);
    return { distance: Math.max(.035, distance), side, mx, my, u };
  }

  class Renderer {
    constructor(canvas, map) {
      this.canvas = canvas;
      this.map = map;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.ctx.imageSmoothingEnabled = false;
      this.frame = this.ctx.createImageData(canvas.width, canvas.height);
      this.depth = new Float32Array(canvas.width);
    }

    prepare(level) {
      if (this.level === level) return;
      this.level = level;
      this.lightGrid = level.grid.map((row, y) => row.map((_, x) => {
        let intensity = 0;
        for (const torch of level.torches) {
          const distance = Math.hypot(torch.x - x, torch.y - y);
          if (distance < 3.65) intensity += (1 - distance / 3.65) ** 2 * .7;
        }
        return Math.min(1, intensity);
      }));
    }

    draw(state, camera, now, motion) {
      const { level, player } = state;
      this.prepare(level);
      const { width, height } = this.canvas;
      const { data } = this.frame;
      const palette = palettes[level.theme];
      const ink = level.theme === "ink";
      const cursed = level.theme === "gallows";
      const darkness = ink && player.light === 0;
      const [darkR, darkG, darkB] = palette.dark;
      const flicker = 1 + .055 * Math.sin(now / 83) + .038 * Math.sin(now / 39);
      const dx = Math.sin(camera.angle), dy = -Math.cos(camera.angle);
      const fov = .76;
      const scale = height * .92;
      const horizon = Math.floor(height * .47 + camera.bob);
      const halfWidth = width / 2;
      const write = (index, color, value, light, torch, fog) => {
        if (ink) {
          const hatch = ((index / 4 + Math.floor(index / 4 / width)) % 4 === 0) ? .78 : 1;
          light *= hatch * (darkness ? .3 : .8 + Math.min(player.light, 10) * .04);
          value = Math.floor(value * 5) / 4;
        } else if (cursed) {
          value = Math.max(.12, Math.floor(value * 4) / 3);
          light *= 1 + player.doom * .025;
        }
        data[index] = (color[0] * light * (1 + (palette.warm[0] - 1) * torch) * value) + darkR * fog;
        data[index + 1] = (color[1] * light * (1 + (palette.warm[1] - 1) * torch) * value) + darkG * fog;
        data[index + 2] = (color[2] * light * (1 + (palette.warm[2] - 1) * torch) * value) + darkB * fog;
        data[index + 3] = 255;
      };
      for (let col = 0; col < width; col++) {
        const screen = (col / halfWidth - 1) * fov;
        const rx = dx - dy * screen, ry = dy + dx * screen;
        const wall = ray(level, camera.x, camera.y, rx, ry);
        this.depth[col] = wall.distance;
        const projected = scale / wall.distance;
        const top = horizon - projected / 2;
        const bottom = horizon + projected / 2;
        const wallTexture = wallTextures[(wall.mx * 3 + wall.my * 7) % wallTextures.length];
        const wallWarmth = this.lightGrid[wall.my]?.[wall.mx] ?? 0;
        const wallFog = 1 - 1 / (1 + wall.distance * .22);
        const wallLight = (.18 + .81 / (1 + wall.distance * .50) + wallWarmth * flicker * .8) * (wall.side ? 1 : .79);
        for (let row = 0; row < height; row++) {
          const index = (row * width + col) * 4;
          if (row >= top && row <= bottom) {
            const v = Math.min(textureSize - 1, Math.floor((row - top) / projected * textureSize));
            const edge = ((col - halfWidth) / halfWidth) ** 2;
            write(index, palette.stone, wallTexture[v * textureSize + wall.u] * (1 - edge * .26), wallLight, wallWarmth, wallFog);
            continue;
          }
          const below = row > horizon;
          const distance = scale / (2 * Math.max(1, Math.abs(row - horizon)));
          const wx = camera.x + rx * distance;
          const wy = camera.y + ry * distance;
          const tx = Math.floor(wx), ty = Math.floor(wy);
          const u = Math.floor((wx - tx) * textureSize);
          const v = Math.floor((wy - ty) * textureSize);
          const warmth = this.lightGrid[ty]?.[tx] ?? 0;
          const light = (.15 + .63 / (1 + distance * .66) + warmth * flicker * .71) * (below ? 1 : .57);
          const surface = below ? floorTexture : ceilingTexture;
          write(index, palette.floor, surface[v * textureSize + u], light, warmth, 1 - 1 / (1 + distance * .22));
        }
      }
      const ctx = this.ctx;
      ctx.putImageData(this.frame, 0, 0);
      const objects = [
        { ...level.exit, sprite: "exit" },
        ...level.items.map(item => ({ ...item, sprite: item.open ? "open" : "chest" })),
        ...level.traps.map(trap => ({ ...trap, sprite: trap.active ? "trap" : "sprung" })),
        ...level.torches.map(torch => ({ ...torch, sprite: "torch" })),
        ...level.enemies.filter(enemy => enemy.hp > 0).map(enemy => ({ ...enemy, sprite: enemy.kind })),
      ].map(object => {
        const sx = object.x + .5 + (object.offset ?? 0) - camera.x;
        const sy = object.y + .5 - camera.y;
        return { ...object, distance: sx * dx + sy * dy, lateral: -sx * dy + sy * dx };
      }).filter(object => object.distance > .19 && object.distance < 19)
        .sort((a, b) => b.distance - a.distance);
      for (const object of objects) {
        if (darkness && object.distance > 1.7 && object.sprite !== "torch") continue;
        const [wide, tall] = sizes[object.sprite];
        let sprite = sprites[object.sprite];
        if (object.sprite === "torch") sprite = torchFrames[Math.floor(now / 95 + object.x + object.y) % torchFrames.length];
        if (object.sprite === "boss" && bosses[level.theme]) sprite = bosses[level.theme];
        const screenX = halfWidth + object.lateral / (object.distance * fov) * halfWidth;
        const spriteWidth = scale * wide / object.distance;
        const spriteHeight = scale * tall / object.distance;
        const left = screenX - spriteWidth / 2;
        const top = Math.floor(horizon + scale * .5 / object.distance - spriteHeight);
        ctx.globalAlpha = Math.max(.28, 1 - object.distance * .037);
        for (let col = Math.max(0, Math.ceil(left)); col < Math.min(width, left + spriteWidth); col++) {
          if (object.distance > this.depth[col] + .02) continue;
          const sourceX = Math.min(sprite.width - 1, Math.floor((col - left) / spriteWidth * sprite.width));
          ctx.drawImage(sprite, sourceX, 0, 1, sprite.height, col, top, 1, Math.ceil(spriteHeight));
        }
      }
      ctx.globalAlpha = 1;
      this.drawWeapon(player.weapon, width, height, camera.bob, motion.swing);
      if (motion.hurt > 0) {
        ctx.fillStyle = `rgba(182,46,34,${motion.hurt * .32})`;
        ctx.fillRect(0, 0, width, height);
      }
    }

    drawWeapon(kind, width, height, bob, swing) {
      const ctx = this.ctx;
      const size = kind === "spear" ? 144 : 127;
      ctx.save();
      ctx.translate(width * .78 - swing * 86, height + 9 + bob * 1.8 - swing * 27);
      ctx.rotate(-.27 - swing * .78);
      ctx.drawImage(iconArt[kind], -27, -size, size, size);
      ctx.fillStyle = "#302329";
      ctx.fillRect(-18, -31, 30, 39);
      ctx.fillStyle = "#805141";
      ctx.fillRect(-20, -35, 27, 16);
      ctx.fillStyle = "#aa7559";
      ctx.fillRect(-20, -35, 19, 4);
      ctx.fillStyle = "#52373a";
      ctx.fillRect(-16, -18, 25, 26);
      ctx.restore();
    }

    drawMap(state) {
      const { level, player } = state;
      const { width, height } = this.map;
      const ctx = this.map.getContext("2d");
      const size = Math.max(2, Math.floor(Math.min((width - 16) / level.grid[0].length, (height - 12) / level.grid.length)));
      const left = Math.floor((width - size * level.grid[0].length) / 2);
      const top = Math.floor((height - size * level.grid.length) / 2);
      ctx.fillStyle = "#111514";
      ctx.fillRect(0, 0, width, height);
      for (let y = 3; y < height; y += 6) for (let x = 3; x < width; x += 6) {
        ctx.fillStyle = "#232924";
        ctx.fillRect(x, y, 1, 1);
      }
      const tile = (x, y, color, inset = 0) => {
        ctx.fillStyle = color;
        ctx.fillRect(left + x * size + inset, top + y * size + inset, Math.max(1, size - inset * 2), Math.max(1, size - inset * 2));
      };
      for (const id of Object.keys(level.seen)) {
        const [x, y] = id.split(",").map(Number);
        tile(x, y, isFloor(level, x, y) ? "#5d5547" : "#303432");
      }
      for (const item of level.items) if (!item.open && level.seen[`${item.x},${item.y}`]) tile(item.x, item.y, "#c99254", 1);
      for (const trap of level.traps) if (trap.active && level.seen[`${trap.x},${trap.y}`]) tile(trap.x, trap.y, "#b2685b", 1);
      if (level.seen[`${level.exit.x},${level.exit.y}`]) tile(level.exit.x, level.exit.y, "#8cc3b3");
      const cx = left + (player.x + .5) * size, cy = top + (player.y + .5) * size;
      const marker = Math.max(3, size / 2 + 1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(player.dir * Math.PI / 2);
      ctx.fillStyle = "#ffe0a2";
      ctx.beginPath();
      ctx.moveTo(0, -marker);
      ctx.lineTo(marker * .8, marker);
      ctx.lineTo(0, marker * .55);
      ctx.lineTo(-marker * .8, marker);
      ctx.fill();
      ctx.restore();
    }
  }

  window.DungeonRenderer = { Renderer, iconArt, drawPortrait, drawEmblem };
})();
