(() => {
  "use strict";
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const weapons = {
    sword: { name: "Schwert", damage: 6, range: 1, duration: 360, detail: "Schneller Hieb direkt vor dir." },
    axe: { name: "Streitaxt", damage: 11, range: 1, turns: 2, duration: 630, detail: "Rundhieb nach vorn, links und rechts. Kostet zwei Züge." },
    spear: { name: "Speer", damage: 7, range: 2, duration: 430, detail: "Durchbohrt beide Felder vor dir." },
    organ: { name: "Zahnorgel", damage: 13, range: 6, charges: 4, duration: 640, detail: "Eine Salve aus Backenzähnen trifft das erste Ziel auf bis zu sechs Feldern." },
    hook: { name: "Galgenhaken", damage: 8, range: 5, charges: 3, duration: 770, detail: "Zerrt ein Ziel aus bis zu fünf Feldern Entfernung vor deine Füße und betäubt es für diesen Zug." },
    maw: { name: "Höllenschlund", damage: 10, range: 3, charges: 3, duration: 780, detail: "Spuckt einen drei Felder langen Feuerkegel. Ab dem zweiten Feld brennen die Seiten mit." },
    storm: { name: "Donnerwirbel", damage: 9, range: 4, charges: 3, duration: 760, detail: "Blitz auf vier Felder. Springt bis zu dreimal über jeweils zwei begehbare Felder weiter." },
    chalice: { name: "Blutkelch", damage: 8, range: 3, charges: 2, duration: 860, detail: "Entzieht dem ersten Ziel auf drei Feldern Leben. Heilt bis zu 6 LP." },
    bell: { name: "Totenglocke", damage: 6, range: 2, charges: 3, duration: 830, detail: "Schallwelle in alle Richtungen. Stößt Feinde in zwei Feldern Umkreis zurück." },
    eye: { name: "Frostauge", damage: 5, range: 4, charges: 3, duration: 770, detail: "Friert das erste Ziel in vier Feldern Reichweite für drei Gegnerzüge ein." },
    wheel: { name: "Ketzerrad", damage: 6, range: 5, charges: 3, duration: 940, detail: "Sägekranz trifft auf Hin- und Rückweg alle Gegner in einer Linie von fünf Feldern." },
    hand: { name: "Hand Gottes", charges: 1, duration: 1500, detail: "Tilgt alle Gegner im markierten Raum, auch Bosse. In schmalen Gängen wirkt sie bis zur nächsten Kreuzung." },
  };
  const relics = Object.keys(weapons).filter(id => weapons[id].charges);
  const fullCharges = () => Object.fromEntries(relics.map(id => [id, weapons[id].charges]));
  const bestiary = {
    rat: { name: "Gruftratte", hp: 5, damage: 2, gold: 3 },
    skeleton: { name: "Skelettwache", hp: 11, damage: 3, gold: 7 },
    slime: { name: "Grabkriecher", hp: 13, damage: 3, gold: 8 },
    sentinel: { name: "Eisenwache", hp: 17, damage: 4, gold: 12 },
    boss: { name: "Aschenkönig", hp: 29, damage: 5, gold: 40 },
  };
  const themes = ["ember", "moss", "iron", "gallows", "ink"];
  const key = (x, y) => `${x},${y}`;
  const neighbors = (x, y) => directions.map(([dx, dy]) => [x + dx, y + dy]);
  const clampInt = (value, fallback, min, max) => Number.isFinite(value)
    ? Math.max(min, Math.min(max, Math.floor(value))) : fallback;
  const pickName = (value, fallback) => typeof value === "string" && value.trim() ? value.trim() : fallback;

  function normalizeProfiles(raw) {
    const profiles = {};
    for (const [id, source] of Object.entries(raw?.profiles ?? {})) {
      if (!/^[a-z0-9_-]+$/i.test(id) || Object.hasOwn(Object.prototype, id) || !Array.isArray(source?.floors) || !source.floors.length) continue;
      profiles[id] = {
        name: pickName(source.name, id),
        description: pickName(source.description, ""),
        health: clampInt(source.health, 32, 12, 100),
        potions: clampInt(source.potions, 2, 0, 15),
        heal: clampInt(source.heal, 13, 1, 100),
        rest: clampInt(source.rest, 0, 0, 100),
        floors: source.floors.slice(0, 20).map((value, index) => {
          const floor = value ?? {};
          const enemies = Array.isArray(floor.enemies) ? floor.enemies.filter(kind => kind !== "boss" && Object.hasOwn(bestiary, kind)) : [];
          return {
            name: pickName(floor.name, `Ebene ${index + 1}`),
            width: clampInt(floor.width, 19, 11, 51) | 1,
            height: clampInt(floor.height, 17, 11, 51) | 1,
            rooms: clampInt(floor.rooms, 6, 0, 60),
            loops: clampInt(floor.loops, 8, 0, 300),
            monsters: clampInt(floor.monsters, 8, 0, 300),
            treasures: clampInt(floor.treasures, 5, 0, 300),
            traps: clampInt(floor.traps, 4, 0, 300),
            torches: clampInt(floor.torches, 15, 0, 300),
            theme: themes.includes(floor.theme) ? floor.theme : themes[0],
            enemies: enemies.length ? enemies : ["rat", "skeleton"],
            weapon: Object.hasOwn(weapons, floor.weapon) ? floor.weapon : null,
            boss: floor.boss === true,
          };
        }),
      };
    }
    return profiles;
  }

  function randomFor(seed) {
    let value = 2166136261;
    for (const letter of seed) value = Math.imul(value ^ letter.codePointAt(0), 16777619);
    return () => {
      value = (value + 0x6d2b79f5) | 0;
      let n = Math.imul(value ^ (value >>> 15), 1 | value);
      n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  const isFloor = (level, x, y) => level.grid[y]?.[x] === 0;
  const at = (entity, x, y) => entity.x === x && entity.y === y;

  function distances(level, x, y, limit = Infinity) {
    const found = new Map([[key(x, y), 0]]);
    const queue = [[x, y]];
    for (let index = 0; index < queue.length; index++) {
      const [cx, cy] = queue[index];
      const distance = found.get(key(cx, cy));
      if (distance >= limit) continue;
      for (const [nx, ny] of neighbors(cx, cy)) {
        const id = key(nx, ny);
        if (!isFloor(level, nx, ny) || found.has(id)) continue;
        found.set(id, distance + 1);
        queue.push([nx, ny]);
      }
    }
    return found;
  }

  function bombTarget(level, player, requestedRange) {
    const [dx, dy] = directions[player.dir];
    let reach = 0;
    while (reach < 5 && isFloor(level, player.x + dx * (reach + 1), player.y + dy * (reach + 1))) reach++;
    const range = Math.min(reach, Math.max(1, requestedRange));
    const x = player.x + dx * range, y = player.y + dy * range;
    // Pressure travels along open tiles, including around corners, never through rock.
    const area = range ? distances(level, x, y, 2) : new Map();
    return { x, y, range, reach, area };
  }

  function carveSanctuary(grid, start, theme) {
    const height = grid.length, width = grid[0].length;
    const open = (x, y) => {
      if (x > 0 && x < width - 1 && y > 0 && y < height - 1) grid[y][x] = 0;
    };
    if (theme === "gallows") {
      // Central nave and regularly spaced cross aisles.
      const axis = Math.floor(width / 2);
      for (let y = 2; y < height - 2; y++) {
        open(axis, y);
        if (y % 6 === 3) for (let x = 2; x < width - 2; x++) open(x, y);
      }
      for (let x = 1; x <= axis; x++) open(x, start.y - 3);
      for (let y = start.y - 5; y < start.y; y++) open(start.x, y);
    } else {
      // A winding fissure opens into pockets of differing widths.
      for (let y = 1; y < height - 1; y++) {
        const axis = Math.round(width / 2 + Math.sin(y * .57) * width * .23);
        const radius = y % 5 < 2 ? 2 : 1;
        for (let x = axis - radius; x <= axis + radius; x++) open(x, y);
      }
      for (let x = 1; x < 6; x++) open(x, start.y - 2);
    }
  }

  function generate(floor, seed, depth, layout = 2) {
    const random = randomFor(JSON.stringify([seed, depth]));
    const integer = max => Math.floor(random() * max);
    function shuffle(items) {
      for (let index = items.length - 1; index > 0; index--) {
        const other = integer(index + 1);
        [items[index], items[other]] = [items[other], items[index]];
      }
      return items;
    }
    const { width, height } = floor;
    const grid = Array.from({ length: height }, () => Array(width).fill(1));
    const start = { x: 3, y: height - 2 };
    const level = { grid, start, exit: null, enemies: [], items: [], traps: [], torches: [], seen: {}, theme: floor.theme };
    const stack = [[start.x, start.y]];
    grid[start.y][start.x] = 0;
    while (stack.length) {
      const [x, y] = stack.at(-1);
      const choices = directions.filter(([dx, dy]) => grid[y + dy * 2]?.[x + dx * 2] === 1);
      if (!choices.length) {
        stack.pop();
        continue;
      }
      const [dx, dy] = choices[integer(choices.length)];
      grid[y + dy][x + dx] = 0;
      grid[y + dy * 2][x + dx * 2] = 0;
      stack.push([x + dx * 2, y + dy * 2]);
    }
    for (let room = 0; room < floor.rooms; room++) {
      const x = 1 + integer(width - 2);
      const y = 1 + integer(height - 2);
      const right = Math.min(width - 1, x + 3 + integer(4));
      const bottom = Math.min(height - 1, y + 3 + integer(4));
      for (let cy = y; cy < bottom; cy++) for (let cx = x; cx < right; cx++) grid[cy][cx] = 0;
    }
    const shortcuts = [];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        if (grid[y][x] && ((!grid[y][x - 1] && !grid[y][x + 1]) || (!grid[y - 1][x] && !grid[y + 1][x]))) shortcuts.push([x, y]);
      }
    }
    for (const [x, y] of shuffle(shortcuts).slice(0, floor.loops)) grid[y][x] = 0;
    for (let y = height - 6; y < height - 1; y++) {
      for (let x = 2; x <= 4; x++) grid[y][x] = 0;
    }
    if (layout === 2 && ["gallows", "ink"].includes(floor.theme)) {
      carveSanctuary(grid, start, floor.theme);
      level.layout = layout;
    }
    const reachable = [...distances(level, start.x, start.y)].map(([id, distance]) => {
      const [x, y] = id.split(",").map(Number);
      return { x, y, distance };
    });
    reachable.sort((a, b) => b.distance - a.distance);
    const [exit, ...remaining] = reachable;
    level.exit = { x: exit.x, y: exit.y };
    const chest = { x: start.x, y: start.y - 3 };
    const free = shuffle(remaining.filter(tile => tile.distance > 0 && !at(chest, tile.x, tile.y)));
    const distant = free.filter(tile => tile.distance >= 6);
    const occupied = new Set();
    const take = (tiles = free) => {
      const tile = tiles.find(({ x, y }) => !occupied.has(key(x, y)));
      if (!tile) return null;
      const { x, y } = tile;
      occupied.add(key(x, y));
      return { x, y };
    };
    const addEnemy = (kind, point) => {
      if (point) level.enemies.push({ ...point, kind, hp: bestiary[kind].hp });
    };
    if (floor.boss) {
      const nearExit = distant.filter(tile => Math.abs(tile.x - exit.x) + Math.abs(tile.y - exit.y) === 1);
      addEnemy("boss", take(nearExit) ?? take(distant) ?? take());
    }
    if (floor.weapon || floor.treasures > 0) {
      level.items.push({ ...chest, gold: 8 + depth * 3, potion: true, weapon: floor.weapon, open: false });
    }
    for (let count = 1; count < floor.treasures; count++) {
      const point = take(distant) ?? take();
      if (!point) break;
      level.items.push({ ...point, gold: 7 + depth * 4 + integer(12), potion: count % 2 === 1, weapon: null, open: false });
    }
    for (let count = 0; count < floor.monsters; count++) {
      const point = take(distant);
      if (!point) break;
      addEnemy(floor.enemies[integer(floor.enemies.length)], point);
    }
    for (let count = 0; count < floor.traps; count++) {
      const point = take(distant);
      if (!point) break;
      level.traps.push({ ...point, damage: 4 + Math.min(depth, 5), active: true });
    }
    for (let count = 0; count < Math.min(floor.torches, 2); count++) {
      level.torches.push({ x: count ? 4 : 2, y: start.y - (count ? 3 : 2), offset: count ? 0.18 : -0.18 });
    }
    const torchPaths = shuffle(free.filter(tile => tile.distance >= 4
      && !level.torches.some(torch => at(torch, tile.x, tile.y))
      && neighbors(tile.x, tile.y).some(([x, y]) => !isFloor(level, x, y))));
    for (const point of torchPaths.slice(0, Math.max(0, floor.torches - 2))) {
      level.torches.push({ x: point.x, y: point.y, offset: 0 });
    }
    return level;
  }

  window.Dungeon = { directions, weapons, relics, fullCharges, bestiary, normalizeProfiles, isFloor, distances, generate, bombTarget, at, key };
})();
