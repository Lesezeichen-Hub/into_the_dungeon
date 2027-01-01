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
    veil:[1.2,1.48],wonder:[1.04,1.08],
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

  const realms = window.createRealms(art, noise);
  const grove = window.createGrove(art, noise);
  sizes.cluster=[.38,.29];
  const heartIcon = art(24, 24, (r, p) => {
    p("#184837", [[1,6],[5,2],[9,2],[12,5],[15,2],[20,2],[23,6],[23,12],[12,23],[1,12]]);
    p("#60cf76", [[2,6],[5,3],[9,3],[12,6],[15,3],[19,3],[22,6],[22,11],[12,21],[2,11]]);
    p("#319660", [[4,12],[12,15],[21,7],[21,11],[12,20]]);
    r("#c9ffac", 5, 4, 4, 2); r("#c9ffac", 3, 6, 2, 3);
    r("#122920", 7, 8, 10, 5); r("#122920", 9, 7, 6, 9);
    r("#e1ffc8", 8, 9, 3, 3); r("#e1ffc8", 13, 9, 3, 3);
    r("#60cf76", 11, 12, 2, 2); r("#60cf76", 10, 15, 1, 2); r("#60cf76", 13, 15, 1, 2);
  });
  const guardSprites = new WeakMap();
  function undead(sprite) {
    if (!guardSprites.has(sprite)) {
      const copy = canvasOf(sprite.width, sprite.height);
      const ctx = copy.getContext("2d");
      ctx.drawImage(sprite, 0, 0);
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "#43ff9780";
      ctx.fillRect(0, 0, copy.width, copy.height);
      guardSprites.set(sprite, copy);
    }
    return guardSprites.get(sprite);
  }
  const bombIcon = art(24,24,(r,p) => {
    r("#c7974f",10,5,7,5); r("#efbc59",13,3,2,4); r("#ede0bd",14,2,6,2);
    r("#ff5837",19,0,2,7); r("#ffd55f",17,2,6,2);
    p("#15131c",[[2,12],[8,7],[16,7],[21,12],[21,19],[16,24],[7,24],[2,19]]);
    p("#717580",[[3,12],[8,8],[15,8],[20,12],[20,18],[15,22],[7,22],[3,18]]);
    p("#2b2936",[[5,16],[11,11],[17,10],[20,15],[17,20],[9,21]]);
    r("#fff1cc",7,11,4,2);r("#a8a6ac",5,13,2,3);
  });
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
  Object.assign(sizes,Visions.sizes);
  Object.assign(sprites,Visions.sprites);
  Object.assign(sizes,MythArt.sizes);
  Object.assign(sprites,MythArt.sprites);

  const pigments = {
    gallows: ["#ffe023", "#ff4894", "#281028", "#0f0913"],
    ink: ["#f2eee0", "#a9c1cd", "#465569", "#0c101a"],
    ember: ["#ffd890", "#ce7742", "#613934", "#1a1519"],
  };
  function drawPortrait(canvas, role, theme,mask="base") {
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
        r(light, 9, 11, 16, 2); r(light, 16, 3, 2, 14);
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
      if(mask!=="base")collectionArt.face(r,p,mask);
    });
    canvas.getContext("2d").drawImage(portrait, 0, 0);
  }

  function drawEmblem(canvas, theme) {
    if(theme==="moss")return grove.emblem(canvas);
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

  const drawWeapon = window.weaponArt(art, noise, iconArt);
  const collectionArt=window.createCollectionArt({sprites,realms,bosses,iconArt});

  function ray(level, x, y, dx, dy, rooms, spans, horizon, scale,eye,furniture) {
    let mx = Math.floor(x), my = Math.floor(y);
    let room=rooms[my][mx];
    spans.length=0;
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
      if(!isFloor(level,mx,my)&&!Dungeon.gap(level,mx,my)){
        if(!furniture||Sanctums.cell(level,mx,my)!=="=")break;
        SanctumArt.furniture(furniture,level,x,y,dx,dy,mx,my,distance,Math.min(edgeX,edgeY),side);
        continue;
      }
      const next=rooms[my][mx];
      if(next.height!==room.height && distance>.00001){
        // A low ceiling hides the top of everything beyond it. At a descent
        // the exposed wall above the passage is visible from the taller side.
        const top=horizon-(room.height-eye)*scale/distance;
        if(top>0)spans.push({end:top, distance, height:room.height});
        if(next.height<room.height){
          const end=horizon-(next.height-eye)*scale/distance;
          if(end>0){
            const hit=side ? x+distance*dx : y+distance*dy;
            spans.push({end,distance,face:true,top,u:Math.floor(hit*64)&63});
          }
        }
      }
      room=next;
    } while (true);
    const hit = side ? x + distance * dx : y + distance * dy;
    const u = Math.floor((hit - Math.floor(hit)) * textureSize);
    return { distance: Math.max(.035, distance), side, mx, my, u, room };
  }

  class Renderer {
    constructor(canvas, map) {
      this.canvas = canvas;
      this.map = map;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.viewportRatio=canvas.clientWidth/canvas.clientHeight;
      new ResizeObserver(([entry])=>{
        const {width,height}=entry.contentRect;
        if(height>0)this.viewportRatio=width/height;
      }).observe(canvas);
    }

    resize(){
      // Keep the 270-line pixel art and cast additional rays on wide screens.
      // An even width leaves the crosshair on a whole pixel.
      const {canvas}=this;
      const ratio=this.viewportRatio || 16/9;
      const width=Math.max(432,Math.min(720,2*Math.round(canvas.height*ratio/2)));
      if(this.frame&&width===canvas.width)return;
      canvas.width=width;
      this.ctx.imageSmoothingEnabled=false;
      this.frame=this.ctx.createImageData(width,canvas.height);
      this.depth=new Float32Array(width);
      this.furniture=Array.from({length:width},()=>[]);
    }

    prepare(level) {
      if (this.level === level && this.torchCount===level.torches.length && this.upper===level.upper) return;
      this.upper=level.upper;
      this.torchCount=level.torches.length;
      this.grove=grove.prepare(level,this.floor??{});
      this.details=Architecture.details(level,this.grove.rooms);
      this.ribs=Living.ribs(level,this.grove.rooms);
      this.motes=[];
      this.grove.rooms.forEach((row,y)=>row.forEach(({architecture:kind},x)=>{
        const n=x*13+y*7;
        if(["woods","ice","library","abyss","tentacles","stacks","foundry","spores"].includes(kind)&&(isFloor(level,x,y)||Dungeon.gap(level,x,y))
          &&(kind!=="library"||n%4===0))this.motes.push({x,y,n,kind});
      }));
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
      // Changing canvas.width clears the image. Only do it when repainting.
      this.resize();
      const { level, player } = state;
      if(motion.entrance&&!motion.attack){
        const scene=motion.entrance;
        const base=collectionArt.beasts[DungeonCollection.identify(state,scene.enemy)];
        BossEntrance.paint(this.ctx,scene,base);
        return;
      }
      this.prepare(level);
      const { width, height } = this.canvas;
      const { data } = this.frame;
      const palette = palettes[level.theme];
      const mural=DepthArt.mural(level.realm);
      const realm = realms[level.theme];
      const ink = level.theme === "ink";
      const cursed = level.theme === "gallows";
      const event=level.phenomenon?.kind;
      const night=event==="night";
      const darkness = ink && player.light === 0;
      const cathedral=level.enemies.find(e=>e.hp>0&&e.kind==="cathedral"&&Math.hypot(e.x-player.x,e.y-player.y)<9);
      const flesh=cathedral&&Combat.roomArea(level,cathedral).has(Dungeon.key(player.x,player.y));
      const pulseLight=flesh?.65+.35*Math.sin(now/175):0;
      const [darkR, darkG, darkB] = palette.dark;
      const flicker = 1 + .055 * Math.sin(now / 83) + .038 * Math.sin(now / 39);
      const dx = Math.sin(camera.angle), dy = -Math.cos(camera.angle);
      const {rooms}=this.grove;
      const impacts=Impacts.frame(now);
      const marks=Impacts.decals(level);
      const attack=motion.attack;
      const windingUp=attack&&attack.progress<attack.impact;
      const raining=level.rain&&!(windingUp&&attack.kind==="hand"&&attack.forged)
        ? new Set(level.rain.cells.map(cell=>{
          const [x,y]=cell.split(",").map(Number);
          return y*64+x;
        })) : null;
      const ground=level.upper?level.other:level;
      const upper=level.upper?level:level.other;
      const elevation=level.upper?1.35:0;
      const stair=motion.stair??1;
      const lift=level.upper?stair:1-stair;
      const eye=.5+1.35*lift;
      const shake=impacts.shake*Math.sin(now*.147);
      const markPixel=(index,pixel)=>{
        if(!pixel)return;
        data[index]=data[index]*.18+(pixel>>16)*.79;
        data[index+1]=data[index+1]*.18+((pixel>>8)&255)*.79;
        data[index+2]=data[index+2]*.18+(pixel&255)*.79;
      };
      const style=rooms[Math.floor(camera.y)][Math.floor(camera.x)].style;
      // Keep the lens constant on the whole level, even mid-step in a doorway.
      const tallRoom=this.grove.height>1;
      const fov = (tallRoom ? .9 : .76)*width/480;
      const scale = height * (tallRoom ? .81 : .92);
      const horizon = Math.floor(height * ((tallRoom ? .585 : .47)-.215*lift) + camera.bob + shake*5 + Math.sin(stair*Math.PI*10)*3);
      const halfWidth = width / 2;
      const paint = (index, texture, pixel, intensity) => {
        data[index] = texture[pixel] * intensity;
        data[index + 1] = texture[pixel + 1] * intensity;
        data[index + 2] = texture[pixel + 2] * intensity;
        data[index + 3] = 255;
      };
      const glow = darkness ? .25 : ink ? .81 + Math.min(10, player.light) * .04 : 1.18;
      const write = (index, color, value, light, torch, fog) => {
        data[index] = (color[0] * light * (1 + (palette.warm[0] - 1) * torch) * value) + darkR * fog;
        data[index + 1] = (color[1] * light * (1 + (palette.warm[1] - 1) * torch) * value) + darkG * fog;
        data[index + 2] = (color[2] * light * (1 + (palette.warm[2] - 1) * torch) * value) + darkB * fog;
        data[index + 3] = 255;
      };
      const spans=[];
      const domain=level.sanctum;
      const material=domain&&SanctumArt.surface(domain);
      const furnished=domain==="baphomet"||domain==="krampus";
      for (let col = 0; col < width; col++) {
        const screen = (col / halfWidth - 1) * fov;
        const rx = dx - dy * screen, ry = dy + dx * screen;
        const hits=furnished?this.furniture[col]:null;
        if(hits)hits.length=0;
        const wall = ray(ground,camera.x,camera.y,rx,ry,rooms,spans,horizon,scale,eye,hits);
        const ceiling=wall.room.height;
        let spanIndex=0;
        this.depth[col] = wall.distance;
        const projected = scale / wall.distance;
        const top = horizon - projected * (ceiling-eye);
        const bottom = horizon + projected * eye;
        const overgrown=event==="skin"&&(!domain||wall.room.architecture!==domain)&&(wall.mx+wall.my)%3===0;
        const kind=overgrown?"flesh":wall.room.architecture;
        const alive=kind==="flesh"||kind==="ichor"||kind==="gulletHall"||kind==="tentacles";
        const phase=now*.004+wall.mx+wall.my*3;
        const gaze=kind==="flesh"?Math.round(9*Math.tanh((wall.side?camera.x-wall.mx-.5:camera.y-wall.my-.5)/wall.distance)):0;
        const blink=kind==="flesh"?Math.min(1,Math.abs(phase%18-9)*2):1;
        const variant=domain&&kind===domain?SanctumArt.variant(level,wall,kind):(wall.mx*3+wall.my)%4;
        const custom=kind&&kind!=="forest"?Architecture.wall(kind,ceiling,variant):null;
        const dir=wall.side?(ry<0?0:2):(rx>0?1:3);
        const scars=marks?.get((wall.my*64+wall.mx)*5+dir+1);
        const wallTexture = wallTextures[(wall.mx * 3 + wall.my * 7) % wallTextures.length];
        const relief = realm?.walls[(wall.mx * 5 + wall.my * 7) % 3];
        const growth=wall.room.style!=="none"?this.grove.material(wall.mx,wall.my,wall.side,wall.room):null;
        const skyX = Math.floor((camera.angle + Math.atan(screen)) * (3 * 512 / (2 * Math.PI)) + 256) & 511;
        const wallWarmth = this.lightGrid[wall.my]?.[wall.mx] ?? 0;
        const wallFog = 1 - 1 / (1 + wall.distance * .22);
        const wallLight = (.18 + .81 / (1 + wall.distance * .50) + wallWarmth * flicker * .8) * (wall.side ? 1 : .79);
        for (let row = 0; row < height; row++) {
          const index = (row * width + col) * 4;
          while(spanIndex<spans.length&&row>=spans[spanIndex].end)spanIndex++;
          const span=spans[spanIndex];
          if((kind==="centaur"||kind==="fenrir")&&row<top&&!span){
            paint(index,SanctumArt.sky,(Math.min(159,row)*512+skyX)*4,1);
            continue;
          }
          if((kind==="stars"||kind==="oracle")&&row<top&&!span){
            paint(index,Vaults.sky,(Math.min(159,row)*512+skyX)*4,.95+.05*Math.sin(now*.001+skyX));
            continue;
          }
          if(level.architecture==="city"&&row<top&&!span){
            paint(index,Architecture.night,(Math.min(159,row)*512+skyX)*4,1);
            continue;
          }
          if(span?.face){
            const v=Math.floor((row-span.top)*span.distance/scale*64);
            const u=span.u;
            const mortar=wallTextures[0][(v&63)*64+u];
            const trim=(span.end-row)*span.distance/scale;
            const light=(darkness ? .12 : .87)/(1+span.distance*.31);
            write(index,palette.stone,mortar*(trim<.04 ? .4 : trim<.075 ? 1.7 : 1),light,wallWarmth,wallFog);
            continue;
          }
          if (cursed && (span||row<top) && (span?.height??ceiling)===1) {
            const skyY = Math.max(0, Math.min(127, Math.floor(row - camera.bob)));
            paint(index, realm.sky, (skyY * 512 + skyX) * 4, 1 - player.doom * .045);
            continue;
          }
          if (!span && row >= top && row <= bottom) {
            const fullV = Math.min(ceiling*textureSize - 1, Math.floor((row - top) / projected * textureSize));
            const v=fullV%textureSize;
            const edge = ((col - halfWidth) / halfWidth) ** 2;
            if(custom){
              const u=alive?(wall.u+Math.round(2*Math.sin(phase+v*.12)))&63:wall.u;
              const k=(fullV*64+u)*4;
              const lit=custom[k]+custom[k+1]+custom[k+2]>430;
              const hearth=kind==="krampus"&&variant>=4&&variant<=6&&fullV>27;
              const light=.31+.76/(1+wall.distance*.24)+wallWarmth*flicker*.32+(hearth?.23*flicker:0);
              const shimmer=alive?1+.17*Math.sin(phase):(kind==="foundry"||kind==="krampus")&&custom[k]>200?1+.21*Math.sin(now*.012+u*.14):1;
              paint(index,custom,k,(lit&&kind!=="bones"?1.15:light*(wall.side?1:.8))*(darkness?.22:shimmer));
              if(kind==="tentacles"&&(u-32)**2+2*(v-24)**2<108){
                const gaze=Math.round(4*Math.sin(phase*.42));
                const rgb=Math.abs(u-32-gaze)<3?[13,7,30]:[102,255,194];
                write(index,rgb,Math.min(1,Math.abs(phase%12-6)*4),darkness?.18:1,0,0);
              }
              if(kind==="flesh"&&(u-32)**2*.28+(v-27)**2<=84){
                const x=u-32-gaze,y=v-27;
                if(Math.abs(y)>9*blink)write(index,[146,31,59],1,light,0,0);
                else if(x*x+y*y<=58){
                  const color=x>=-4&&x<=-2&&y>=-5&&y<=-3?[255,255,200]:Math.abs(x)<3?[15,6,25]:[237,43,59];
                  write(index,color,1,darkness?.24:1.2,0,0);
                }
              }
              if(kind==="woods"&&!darkness){
                const haze=Math.min(.8,wall.distance*.085);
                const fog=haze*Math.max(0,1-(bottom-row)/projected*2.7+.12*Math.sin(now*.001+wall.u*.11));
                data[index]+=84*fog;data[index+1]+=82*haze+137*fog;data[index+2]+=80*haze+140*fog;
              }
            }else if(growth){
              const k=(fullV*64+wall.u)*4;
              const light=.23+.9/(1+wall.distance*.24)+wallWarmth*flicker*.32;
              const emission=growth[k+3]/255;
              const shine=emission*(.68+.12*Math.sin(now/530+wall.mx));
              paint(index,growth,k,(light*(wall.side ? .95 : .82)+shine)*(darkness ? .25 : 1));
            }else if (realm) {
              const light = (.28 + 1 / (1 + wall.distance * .22) + wallWarmth * flicker * .32) * glow;
              paint(index, relief, (v * 64 + wall.u) * 4, light * (wall.side ? 1 : .79) * (1 - edge * .3));
            }else write(index, palette.stone, wallTexture[v * textureSize + wall.u] * (1 - edge * .26), wallLight, wallWarmth, wallFog);
            if(event==="skin"&&!overgrown){
              const beat=.5+.5*Math.sin(phase);
              data[index]=data[index]*(1+.22*beat)+18*beat;
              data[index+1]*=.82;
            }
            if(night){
              const tint=Math.min(.91,.18+.5/wall.distance+wallWarmth*flicker);
              data[index]*=tint*.75;data[index+1]*=tint;data[index+2]*=tint*1.14;
            }
            if(mural&&(wall.mx+wall.my)%3===0&&fullV>>6===Math.max(0,ceiling-2)){
              const k=(v*64+wall.u)*4;
              if(mural[k+3])paint(index,mural,k,(.88+.12*Math.sin(phase))*(1-wallFog*.8)*wallTexture[v*64+wall.u]);
            }
            if(scars&&fullV>=(ceiling-1)*64)markPixel(index,scars[v*64+wall.u]);
            continue;
          }
          const below = row > horizon;
          const distance = scale * (below ? eye : (span?.height??ceiling)-eye) / Math.max(1, Math.abs(row - horizon));
          const wx = camera.x + rx * distance;
          const wy = camera.y + ry * distance;
          const tx = Math.floor(wx), ty = Math.floor(wy);
          const u = Math.floor((wx - tx) * textureSize);
          const v = Math.floor((wy - ty) * textureSize);
          const warmth = this.lightGrid[ty]?.[tx] ?? 0;
          const light = (.15 + .63 / (1 + distance * .66) + warmth * flicker * .71) * (below ? 1 : .57);
          const surface = below ? floorTexture : ceilingTexture;
          if (realm) {
            const rune = cursed && (tx + 2 * ty) % 4 === 1;
            const tile = rune ? realm.runes : below ? realm.floor : realm.ceiling;
            const intensity = below ? .44 + light : .27 + light * .85;
            paint(index, tile, (v * 64 + u) * 4, intensity * glow);
          } else {
            write(index, palette.floor, surface[v * textureSize + u], light, warmth, 1 - 1 / (1 + distance * .22));
          }
          const room=rooms[ty]?.[tx]?.architecture;
          if(material&&room===domain&&(below||domain==="krampus")){
            const runner=below&&furnished&&tx===level.start.x;
            paint(index,runner?material.runner:material.floor,(v*64+u)*4,darkness?.14:.41+light);
          }
          if(!below&&Vaults.roofs[room])paint(index,Vaults.roofs[room],(v*64+u)*4,darkness?.12:.35+light);
          if(!below&&(room==="ice"||room==="woods"||room==="flesh"||room==="tentacles")){
            paint(index,Living.floors[room],(v*64+u)*4,darkness?.1:.12+light*.64);
          }
          if(below){
            const tile=Living.floors[room];
            if(tile){
              const shine=room==="ice"?.16*Math.sin(wx*3+wy*2+now*.001):room==="flesh"?.1*Math.sin(now*.004):
                room==="tentacles"?.24*Math.sin(distance*2-now*.003):0;
              paint(index,tile,(v*64+u)*4,darkness?.16:.24+light+shine);
              if(room==="web"&&Dungeon.web(level,tx,ty)&&!darkness){
                data[index]+=32;data[index+1]+=56;data[index+2]+=52;
              }
              if(room==="woods"&&!darkness){
                const fog=Math.min(.76,distance*.086)*(.78+.18*Math.sin(wx*3+wy*4+now*.0008));
                data[index]+=87*fog;data[index+1]+=180*fog;data[index+2]+=187*fog;
              }
            }else if(room==="lake"||room==="abyss"){
              const edge=level.architecture==="abyss"?7:15;
              const bridge=room==="abyss"&&!Dungeon.gap(ground,tx,ty)&&(u>edge&&u<63-edge||v>edge&&v<63-edge&&
                (u<32?isFloor(ground,tx-1,ty):isFloor(ground,tx+1,ty)));
              if(bridge||room==="lake"&&(tx===ground.start.x||ty%6===0)){
                const grain=(u*3+v*17)%11;
                const plank=v%8>0?1:.28;
                write(index,[151,96,60],plank*(.83+grain*.035),.33+light,warmth,.25);
                if(bridge&&(Math.abs(u-32)===28-edge||Math.abs(u-32)===29-edge)){
                  write(index,[204,157,86],v%4===0?.62:1,.45+light,warmth,0);
                }
              }else if(room==="abyss"){
                const mist=.5+.4*Math.sin(wx*2+wy+now*.0006);
                write(index,[50,19,78],mist,1,0,0);
              }else{
                const wave=Math.sin(now*.003+row*.43+wx*1.5);
                const mirror=(Math.max(0,Math.floor(horizon*2-row+wave*4))*width+col)*4;
                const tint=.76;
                const shine=(v+Math.floor(wave*5))%17===2&&u<38?65:0;
                for(let k=0;k<3;k++)data[index+k]=data[index+k]*(1-tint)
                  +tint*(data[mirror+k]*.53+[6,47,63][k]+shine);
              }
            }else if(room==="glass"&&((wx+.58*wy)%3)<1.25){
              const pane=Math.floor((wx+.58*wy)%3*4);
              data[index]+=pane%2?70:18;data[index+1]+=pane%2?14:64;data[index+2]+=76;
            }
            if(marks&&!level.upper)markPixel(index,marks.get((ty*64+tx)*5)?.[v*64+u]);
            if(raining?.has(ty*64+tx)){
              data[index]+=75*flicker;
              data[index+1]+=15;
            }
          }
          if(night){
            const tint=Math.min(1,.18+.48/(distance+.1)+warmth);
            data[index]*=tint*.73;data[index+1]*=tint;data[index+2]*=tint*1.18;
          }
          if (below && motion.aim&&!level.upper) {
            const hit = motion.aim.area.get(tx + "," + ty);
            if (hit !== undefined) {
              const edge = u < 3 || v < 3 || u > 60 || v > 60;
              data[index] = edge ? 255 : 140 + data[index] * .4;
              data[index + 1] = hit === 0 ? 40 : edge ? 206 : 68;
              data[index + 2] = edge ? 20 : 49;
            }
          }
        }
        if(furnished){
          if(hits.length)SanctumArt.column(hits,horizon,scale,data,width,height,col,darkness||night);
          if(!darkness&&!night)SanctumArt.beams(level,camera,rx,ry,wall.distance,horizon,scale,data,width,col);
        }
        if(!darkness)grove.archColumn(this.grove,camera,rx,ry,wall.distance,horizon,scale,data,width,col,spans);
        if(!darkness&&this.ribs.length)Living.ribColumn(this.ribs,camera,rx,ry,wall.distance,horizon,scale,data,width,col,spans);
        if(level.architecture==="glass")Architecture.shafts(camera,rx,ry,wall.distance,horizon,eye,scale,data,width,height,col);
        if(upper)Architecture.deck(upper,camera,rx,ry,wall.distance,horizon,eye,scale,data,width,height,col,level.upper?motion.aim:null,level.upper?marks:null,markPixel);
      }
      const ctx = this.ctx;
      if(event==="moon")for(let i=0;i<data.length;i+=4){
        data[i]=data[i]*1.18+13;data[i+1]*=.62;data[i+2]*=.74;
      }
      if(flesh||level.feeding){
        // The chamber breathes in sync with its heart.
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){
          const i=(y*width+x)*4;
          const vein=Math.sin(x*.061+Math.sin(y*.12)*2+now*.002)>.93;
          data[i]=data[i]*1.3+(vein?55:22)*pulseLight;
          data[i+1]*=vein?.21:.58;
          data[i+2]*=.74;
        }
      }
      ctx.putImageData(this.frame, 0, 0);
      if(level.feeding){
        const bite=level.feeding%3===1?10:0;
        for(let x=0;x<width;x+=10){
          const size=7+bite+Math.round(4*Math.sin(x*.17+now*.004));
          for(const y of [0,height-1]){
            ctx.fillStyle="#75172f";ctx.fillRect(x,y,10,y?-size:size);
            ctx.fillStyle="#ffd2a1";
            for(let i=0;i<8;i++)ctx.fillRect(x+i,y+(y?-size:size),1,(y?-1:1)*(11-Math.abs(4-i)*2));
          }
        }
      }
      const enemies = windingUp ? attack.enemies : level.enemies;
      const points = [];
      if (attack) {
        for (const target of attack.targets) {
          const sx = target.x + .5 - camera.x, sy = target.y + .5 - camera.y;
          const distance = sx * dx + sy * dy;
          if (distance < .2) continue;
          const col = Math.round(halfWidth + halfWidth * (sy * dx - sx * dy) / (distance * fov));
          if (col < 0 || col >= width || distance > this.depth[col] + .02) continue;
          const targetY = horizon + scale * (.5 - sizes[target.kind][1] * .53) / distance;
          points.push([col, Math.round(targetY)]);
        }
        if (!points.length) points.push([halfWidth,horizon]);
      }
      const guard = player.guard;
      const pulse = motion.guardEffect ? Math.sin(Math.PI * (now - motion.guardEffect.start) / 540) : 0;
      const bite = motion.guardEffect?.target;
      const objects = [
        ...this.grove.clumps.filter(t=>isFloor(level,Math.round(t.x),Math.round(t.y))),
        ...this.details.filter(t=>(!t.table||!isFloor(level,Math.round(t.x),Math.round(t.y)))&&
          (!t.scenery||!enemies.some(e=>e.hp>0&&Dungeon.at(e,Math.round(t.x),Math.round(t.y))))),
        ...(level.upper?[]:[{ ...level.exit, sprite: "exit" }]),
        ...(level.stairs??[]).map(t=>({...t,sprite:level.upper?"descending":"ascending"})),
        ...(level.upper?ground.enemies.filter(e=>e.hp>0).map(e=>({...e,sprite:e.kind,lower:true})):[]),
        ...level.items.map(item => ({ ...item, sprite: item.open ? "open" : "chest" })),
        ...level.traps.map(trap => ({ ...trap, sprite: trap.active ? "trap" : "sprung" })),
        ...level.torches.filter(t=>!Dungeon.gap(level,t.x,t.y)&&!level.stairs?.some(st=>Dungeon.at(st,t.x,t.y))).map(torch => ({ ...torch, sprite: "torch" })),
        ...level.props.filter(t=>!(["blood","corpse"].includes(t.type)
          &&(impacts.pending.some(e=>Dungeon.at(t,e.x,e.y))||
            impacts.visible.some(e=>e.mode==="fall"&&Dungeon.at(t,e.x,e.y))||
            windingUp&&attack.targets.some(e=>Dungeon.at(t,e.x,e.y))))).map(t=>({...t,sprite:t.type})),
        ...state.meta.extra.map(g=>({...g,sprite:g.kind,ally:true})),
        ...enemies.filter(enemy => enemy.hp > 0).concat(windingUp?[]:impacts.pending)
          .map(enemy => ({ ...Impacts.pose(enemy,now), sprite: enemy.kind })),
        ...(motion.throwing?.fragments ?? []),
        ...impacts.visible,
        ...(guard && (guard.x !== player.x || guard.y !== player.y) ? [{
          ...guard,sprite:guard.kind,ally:true,
          x: guard.x + (bite ? (bite.x - guard.x) * pulse * .32 : 0),
          y: guard.y + (bite ? (bite.y - guard.y) * pulse * .32 : 0),
        }] : []),
      ].map(object => {
        const sx = object.x + .5 + (object.offset ?? 0) - camera.x;
        const sy = object.y + .5 - camera.y;
        return { ...object, distance: sx * dx + sy * dy, lateral: -sx * dy + sy * dx };
      }).filter(object => object.distance > (object.scenery?.65:.19) && object.distance < 19)
        .sort((a, b) => b.distance - a.distance);
      let visibleBoss=null;
      for (const object of objects) {
        const xray=(object.hp>0||object.debris==="enemy")&&!object.ally&&state.meta.gear.includes("eye");
        const luminous=object.site||["torch","glowcap","greatCap","cap","fire","forge"].includes(object.sprite);
        if(!xray&&night&&!luminous&&object.distance>2.2&&!object.ally&&
            (this.lightGrid[Math.round(object.y)]?.[Math.round(object.x)]??0)<.24){
          if(object.hp>0&&!object.lower){
            const cx=Math.round(halfWidth+object.lateral/(object.distance*fov)*halfWidth);
            const size=Math.max(1,Math.floor(scale*.04/object.distance));
            const cy=Math.round(horizon-scale*.13/object.distance);
            for(const sign of [-1,1]){
              const col=cx+sign*size*2;
              if(this.depth[col]>object.distance){
                ctx.fillStyle="#ff495d";ctx.fillRect(col,cy,size*2,size);
                ctx.fillStyle="#ffec8c";ctx.fillRect(col,cy,size,1);
              }
            }
          }
          continue;
        }
        if (!xray&&darkness && object.distance > 1.7 && !luminous) continue;
        if((object.sprite==="door"||object.sprite==="gate")&&["flesh","ichor","gulletHall"].includes(rooms[object.y][object.x].architecture)){
          object.sprite=object.sprite==="door"?"gullet":"jawsGate";
        }
        if(domain==="baphomet"&&object.sprite==="altar")object.sprite="blackAltar";
        let [wide, tall] = sizes[object.sprite]??Architecture.sizes[object.sprite];
        if(object.sprite==="key"){wide=.38;tall=.29;}
        let sprite = sprites[object.sprite]??Architecture.sprites[object.sprite];
        if(object.sprite==="cluster")sprite=grove.clusters[object.variant];
        if (object.sprite === "torch") sprite = torchFrames[Math.floor(now / 95 + object.x + object.y) % torchFrames.length];
        if (Object.hasOwn(Dungeon.bestiary,object.sprite)){
          sprite=collectionArt.beasts[DungeonCollection.identify(state,{kind:object.sprite,variant:object.variant})];
        }
        if (realm?.sprites[object.sprite]) {
          sprite = realm.sprites[object.sprite];
          if (object.sprite === "chest" || object.sprite === "open") wide = tall = .98;
          if (object.sprite === "torch") { wide = .6; tall = 1.2; }
          if (object.sprite === "slime") { wide = .98; tall = .86; }
        }
        if(object.gilded&&collectionArt.gold[object.sprite])sprite=collectionArt.gold[object.sprite];
        if(object.headless)sprite=Impacts.headless(sprite);
        if (object.ally) {
          sprite = undead(sprite);
          if(!object.victories&&!object.fused){wide *= .78;tall *= .78;}
        }
        const lunge=object.hp&&!object.ally?Visions.lunge(object,now):0;
        if(MythArt.sprites[object.sprite])sprite=MythArt.frame(object.sprite,now+object.x*55,lunge);
        if(object.site||object.pet)sprite=DepthArt.site(object.site??object.pet,now);
        if(object.affix||object.strain||object.fused||object.victories||object.native||object.necro)sprite=DepthArt.mutant(sprite,object);
        if(object.fragment){wide*=.62;tall*=.62;}
        if(object.site==="bars"||object.site==="maw"){wide*=1.6;tall*=1.3;}
        const grow=1+.22*lunge+Math.min(.6,(object.growth||0)*.14)+(object.kind==="cathedral"?.1*pulseLight:0);
        if(object.sprite==="fire"||object.sprite==="gas") tall*=1+.17*Math.sin(now/120+object.x);
        if(object.sprite==="gullet"||object.sprite==="jawsGate"){
          const breath=Math.sin(now*.003+object.y);
          tall*=1+.065*breath;
          wide*=1-.045*breath;
        }
        tall*=grow;wide*=grow;
        const screenX = halfWidth + object.lateral / (object.distance * fov) * halfWidth;
        const spriteWidth = scale * wide / object.distance;
        const spriteHeight = scale * tall / object.distance;
        const left = screenX - spriteWidth / 2;
        let bob=object.sprite==="leviathan"?.11*Math.sin(now*.003+object.y):-(object.lift??0);
        if(object.site==="eye")bob-=.48;
        if(object.pet==="head")bob-=.25+.06*Math.sin(now*.005);
        if(object.sprite==="weaver")bob-=.42+.54*Math.sin(now*.0018+object.y);
        else if(object.sprite==="hammer")bob+=.45*Math.sin(now*.005+object.y);
        else if(object.sprite==="hangingBook"||object.sprite==="cocoon")bob+=.19*Math.sin(now*.002+object.y);
        const top = Math.floor(horizon + scale * ((object.lower?eye:eye-elevation)+bob) / object.distance - spriteHeight);
        if(object.sprite==="pendulum"){
          if(this.depth[Math.round(screenX)]>=object.distance-.02){
            ctx.save();
            ctx.translate(screenX,top);
            ctx.rotate(Math.sin(now*.004+object.x)*.32);
            ctx.drawImage(sprite,-spriteWidth/2,0,spriteWidth,spriteHeight);
            ctx.restore();
          }
          continue;
        }
        if(object.mode&&object.t!==undefined){
          if(this.depth[Math.round(screenX)]>=object.distance-.02)
            Impacts.draw(ctx,object,sprite,sprites.skeleton,left,top,spriteWidth,spriteHeight);
          continue;
        }
        if (object.debris && motion.throwing) {
          this.drawFragments(object, sprite, left, top, spriteWidth, spriteHeight, motion.throwing.blast);
          continue;
        }
        if(!object.lower&&object.hp&&this.depth[Math.round(screenX)]>object.distance){
          ctx.fillStyle="#09051087";ctx.beginPath();
          ctx.ellipse(screenX+Math.sin(now/340)*spriteWidth*.12,top+spriteHeight*.96,spriteWidth*.52,spriteHeight*.08,0,0,Math.PI*2);ctx.fill();
        }
        ctx.globalAlpha = object.ally ? .72 + .15 * pulse : domain&&(object.scenery||object.kind===domain||object.sprite==="blackAltar")
          ? 1 : Math.max(.28, 1 - object.distance * .037);
        let spotted=false;
        for (let col = Math.max(0, Math.ceil(left)); col < Math.min(width, left + spriteWidth); col++) {
          if (object.distance > this.depth[col] + .02) {
            if(xray){
              ctx.fillStyle="#f83f7855";ctx.fillRect(col,top,1,spriteHeight);
              if(col%2===0)ctx.drawImage(sprite,Math.floor((col-left)/spriteWidth*sprite.width),0,1,sprite.height,col,top,1,spriteHeight);
            }
            continue;
          }
          const sourceX = Math.min(sprite.width - 1, Math.floor((col - left) / spriteWidth * sprite.width));
          let visible=1;
          if(furnished)for(const hit of this.furniture[col]){
            if(hit.a>=object.distance)break;
            visible=Math.min(visible,(hit.top-top)/spriteHeight);
          }
          if(object.lower){
            const s=(col/halfWidth-1)*fov;
            const vx=dx-dy*s,vy=dy+dx*s;
            for(let py=top;py<top+spriteHeight;py+=2){
              const d=scale*.5/(py-horizon);
              if(d>0&&d<object.distance&&isFloor(level,Math.floor(camera.x+vx*d),Math.floor(camera.y+vy*d))){
                visible=(py-top)/spriteHeight;break;
              }
            }
          }
          if(visible>0){
            ctx.drawImage(sprite, sourceX, 0, 1, sprite.height*visible, col, top, 1, Math.ceil(spriteHeight*visible));
            if(sourceX>sprite.width*.22&&sourceX<sprite.width*.78)spotted=true;
          }
          if(object.iced){
            const frost=Math.floor(spriteHeight*(1.12-.32*Math.abs(sourceX/sprite.width-.5)+.095*noise(sourceX,3)));
            ctx.fillStyle=sourceX%7===1?"#caffffc2":"#35c4f985";
            ctx.fillRect(col,top+Math.ceil(spriteHeight)-frost,1,frost);
            ctx.fillStyle="#dcffff";
            ctx.fillRect(col,top+Math.ceil(spriteHeight)-frost,1,2);
          }else if (object.frozen) {
            ctx.fillStyle = col % 7 === 0 ? "#ddffffaf" : "#47cdff64";
            const frost = Math.floor(spriteHeight * (.54 + .25 * noise(Math.floor(col / 4), 3)));
            ctx.fillRect(col, top + Math.ceil(spriteHeight) - frost, 1, frost);
          }
        }
        if(spotted&&object.hp>0&&!object.ally&&object.kind){
          this.onSpot?.(state,object);
          if(Chronicle.boss(object.kind))visibleBoss=object;
        }
        const glow=object.gilded?"#ffdb54":object.sprite==="forge"?"#ff902d":object.burning?"#c866ff":object.poisoned?"#c1ff62":object.bleeding?"#ff1a48":null;
        if(glow&&object.distance<=this.depth[Math.round(screenX)]+.02){
          const anvil=object.sprite==="forge";
          ctx.fillStyle=glow;
          for(let i=0;i<18;i++){
            const t=(now/850+noise(i,1))%1;
            const x=left+spriteWidth*(.15+noise(i,6)*.7);
            const y=object.bleeding?.35+t*.6:(anvil?.42:.9)-t*.68;
            ctx.globalAlpha=1-t;
            ctx.fillRect(Math.floor(x),Math.floor(top+y*spriteHeight),2,3);
          }
          ctx.globalAlpha=1;
        }
        if (object.ally && object.distance <= this.depth[Math.round(screenX)] + .02) {
          const size = Math.round((23 + pulse * 12) / object.distance);
          const y = top - size - 2 + Math.round(2 * Math.sin(now / 220));
          ctx.globalAlpha = 1;
          ctx.drawImage(heartIcon, Math.round(screenX - size / 2), y, size, size);
          for (let i = 0; i < 16; i++) {
            const t = (now / 1200 + noise(i, 2)) % 1;
            const x = left + spriteWidth * noise(i, 4);
            if (object.distance > this.depth[Math.floor(x)] + .02) continue;
            ctx.globalAlpha = (1 - t) * (.6 + .4 * pulse);
            ctx.fillStyle = i % 2 ? "#adff93" : "#39ff9e";
            ctx.fillRect(Math.floor(x), Math.floor(top + spriteHeight * (1 - t)), 2, 3 + pulse * 6);
          }
        }
      }
      ctx.globalAlpha = 1;
      if(raining){
        ctx.save();
        for(const cell of raining){
          const x=cell%64,y=Math.floor(cell/64);
          const sx=x+.5-camera.x,sy=y+.5-camera.y,d=sx*dx+sy*dy;
          if(d<.15||d>12)continue;
          const center=halfWidth+(sy*dx-sx*dy)*halfWidth/(d*fov);
          for(let i=0;i<8;i++){
            const t=(now/670+noise(i,x,y))%1;
            const col=Math.round(center+(noise(i,y,x)-.5)*halfWidth/(d*fov));
            if(col<0||col>=width||this.depth[col]<d-.02)continue;
            const row=Math.floor(horizon+(t*1.6-1.1)*scale/d);
            ctx.fillStyle="#ff5c26aa";ctx.fillRect(col,row-8,2,11);
            ctx.fillStyle="#ffef96";ctx.fillRect(col,row,2,4);
          }
        }
        ctx.restore();
      }
      if(!darkness)Living.drift(ctx,this.motes,camera,dx,dy,this.depth,fov,horizon,scale,now);
      if(style==="fungi"||style==="wild"||rooms[player.y][player.x].architecture==="spores")grove.spores(ctx,camera.angle,now,darkness);
      if (ink) {
        const flame = torchFrames[Math.floor(now / 95) % torchFrames.length];
        const y = Math.floor(height - 128 + camera.bob);
        if (darkness) {
          ctx.drawImage(flame, 0, 24, 32, 40, 15, y + 72, 96, 120);
        } else {
          const halo = ctx.createRadialGradient(64, y+52, 4, 64, y+52, 98);
          halo.addColorStop(0, "rgba(255,154,53,.42)");
          halo.addColorStop(1, "rgba(255,126,37,0)");
          ctx.fillStyle = halo;
          ctx.fillRect(0,y-52,166,210);
          ctx.drawImage(flame, 15, y, 96, 192);
        }
      }
      if (motion.aim) {
        ctx.drawImage(bombIcon, width - 113, height - 90, 84, 84);
        if (motion.aim.range) {
          const targetY = Math.min(height - 18, Math.floor(horizon + scale * .43 / motion.aim.range));
          ctx.fillStyle = "#ffcc58";
          ctx.fillRect(halfWidth - 10, targetY, 20, 2);
          ctx.fillRect(halfWidth - 1, targetY - 7, 2, 15);
        }
      } else if (motion.throwing) {
        this.drawThrow(motion.throwing, width, height, horizon, scale);
      } else {
        // Animation keyframes use a 480-pixel stage centered on the sight.
        const offset=halfWidth-240;
        ctx.save();
        ctx.translate(offset,0);
        drawWeapon(ctx,player.weapon,camera.bob,now,attack,points.map(([x,y])=>[x-offset,y]),Forge.active(state,player.weapon));
        ctx.restore();
      }
      Visions.paintEffects(ctx,state,camera,now,this.depth,fov,visibleBoss,impacts.visible);
      if (motion.hurt > 0) {
        ctx.fillStyle = `rgba(182,46,34,${motion.hurt * .32})`;
        ctx.fillRect(0, 0, width, height);
      }
    }

    drawFragments(object, sprite, left, top, width, height, t) {
      const ctx = this.ctx;
      const wood = object.debris === "wood";
      // The posts and lintel stay in place as the open gate. Only the door
      // leaf flies apart, in long pieces along its grain.
      const cols = 6, rows = wood ? 2 : 6;
      const sw = sprite.width / cols * (wood ? .75 : 1);
      const sh = sprite.height / rows * (wood ? .875 : 1);
      const unit = Math.min(175, 175 / object.distance);
      const seed = object.x * 31 + object.y * 17;
      const floor = top + height;
      if (left > this.canvas.width || left + width < 0) return;
      for (let i = 0; i < cols * rows; i++) {
        const sx = (wood ? sprite.width / 8 : 0) + (i % cols) * sw;
        const sy = (wood ? sprite.height / 8 : 0) + Math.floor(i / cols) * sh;
        const u = (sx + sw / 2) / sprite.width;
        const v = (sy + sh / 2) / sprite.height;
        const origin = left + u * width;
        if (object.distance > this.depth[Math.floor(origin)] + .02) continue;
        const spread = (u - .5) * 2.4 + (noise(i, seed) - .5) * .75;
        const lift = .38 + (1 - v) * .85 + noise(i, seed + 1) * .72;
        const x = origin + spread * unit * t;
        const y = top + v * height + unit * (2.65 * t * t - lift * t);
        if (object.distance > this.depth[Math.floor(x)] + .02) continue;
        const size = 1 - t * (wood ? .3 : .68);
        const w = Math.ceil(width * sw / sprite.width * size);
        const h = Math.ceil(height * sh / sprite.height * size);
        ctx.save();
        ctx.globalAlpha = Math.min(1, (1 - t) * 2.6);
        ctx.translate(Math.round(x), Math.round(Math.min(floor - h / 3, y)));
        ctx.rotate(t * (spread * 3 + (noise(i, seed + 2) - .5) * 7));
        ctx.drawImage(sprite, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
        if (t < .45 && (wood || i % 3 === 0)) {
          ctx.fillStyle = wood ? "#ffcd76" : "#ff743b";
          ctx.fillRect(-w / 2, -h / 2, 2, Math.ceil(h * (.45 - t)));
        }
        ctx.restore();
      }
    }

    drawThrow({ flight, blast, range }, width, height, horizon, scale) {
      const ctx = this.ctx;
      const x = width / 2;
      const y = Math.min(height - 14, horizon + scale * .42 / range);
      if (blast === null) {
        const t = flight;
        const size = 58 * (1 - t) + 35 / range;
        ctx.drawImage(bombIcon, Math.floor(x + (1 - t) * 130 - size / 2),
          Math.floor(height * (1 - t) + y * t - 120 * Math.sin(t * Math.PI) - size), size, size);
        return;
      }
      const t = Math.min(1, blast * 1.65);
      const radius = (19 + t * 88) / Math.sqrt(range);
      ctx.globalAlpha = Math.max(0, .45 - blast * 3);
      ctx.fillStyle = "#ffca70";
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1 - t * t;
      for (let i = 0; i < 95; i++) {
        const angle = i * 2.4, speed = noise(i, 7);
        const size = Math.ceil((1 - t) * 12 + speed * 7);
        ctx.fillStyle = ["#ff6327", "#fff4a8", "#ffcb26", "#dd462d", "#8d7971"][i % 5];
        ctx.fillRect(Math.floor(x + Math.cos(angle) * radius * speed),
          Math.floor(y + (Math.sin(angle) - .55) * radius * speed - t * 25), size, size);
      }
      for (let i = 0; i < 36; i++) {
        const speed = noise(i, 57);
        const rise = (1 + speed) * blast * 110 / Math.sqrt(range);
        ctx.globalAlpha = (1 - blast) * speed;
        ctx.fillStyle = i % 2 ? "#ffe685" : "#ff7d32";
        ctx.fillRect(Math.floor(x + Math.cos(i * 2.4) * rise), Math.floor(y - rise), 2, 3);
      }
      ctx.globalAlpha = 1;
    }

    drawMap(state, aim, area) {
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
        const tint=Dungeon.sections[level.sections?.[y][x]]?.color;
        const path = area?.has(id) && !aim ? "#c3923e" : tint??"#5d5547";
        tile(x, y, isFloor(level, x, y) ? path : "#303432");
        if(Dungeon.blade(level,x,y))tile(x,y,state.turns%2?"#ff3e47":"#ffba80",1);
      }
      for (const item of level.items) if (!item.open && level.seen[`${item.x},${item.y}`]) tile(item.x, item.y, "#c99254", 1);
      for (const trap of level.traps) if (trap.active && level.seen[`${trap.x},${trap.y}`]) tile(trap.x, trap.y, "#b2685b", 1);
      if (!level.upper&&level.seen[`${level.exit.x},${level.exit.y}`]) tile(level.exit.x, level.exit.y, "#8cc3b3");
      for(const t of level.stairs??[])if(level.seen[t.x+","+t.y])tile(t.x,t.y,"#ffd451");
      if (aim) {
        for (const [id, distance] of aim.area) {
          if (!level.seen[id]) continue;
          const [x,y] = id.split(",").map(Number);
          tile(x, y, ["#fff196","#ff8f3f","#ba4e35"][distance]);
        }
      }
      for(const t of level.props)if(t.type==="forge"||level.seen[t.x+","+t.y]){
        const color=({veil:"#39ffe3",wonder:"#ff60b2",forge:"#ff6528",trader:"#ffe359",altar:"#ec448a",key:"#ffcc61",door:"#f9af76",rift:"#8d72ff",water:"#50bfd0",gate:"#9a7863"})[t.type];
        if(color)tile(t.x,t.y,color,1);
      }
      if(state.meta.gear.includes("eye"))for(const e of level.enemies)if(e.hp>0)tile(e.x,e.y,"#ff4172",1);
      for(const g of Chronicle.guards(state)) tile(g.x,g.y,"#72ff94",size>4?1:0);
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

  window.DungeonRenderer = { Renderer, iconArt, bombIcon, heartIcon, drawPortrait, drawEmblem, sprites, collectionArt };
})();
