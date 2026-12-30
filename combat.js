(() => {
  "use strict";
  const { directions, weapons, isFloor, distances, key, at } = window.Dungeon;

  // Only count uninterrupted floor shared with the caster. A broad winding
  // passage must not connect every chamber in a procedurally generated level.
  function roomArea(level, player) {
    function sharesFloor(x, y) {
      const left = Math.min(x, player.x), right = Math.max(x, player.x);
      const top = Math.min(y, player.y), bottom = Math.max(y, player.y);
      for (let row = top; row <= bottom; row++) {
        for (let col = left; col <= right; col++) {
          if (!isFloor(level, col, row)) return false;
        }
      }
      return true;
    }
    function wideExits(x, y) {
      return directions.filter(([dx, dy]) => isFloor(level, x + dx, y + dy)
        && [-1, 1].some(side => isFloor(level, x - dy * side, y + dx * side)
          && isFloor(level, x + dx - dy * side, y + dy + dx * side)));
    }
    const cells = new Set([key(player.x, player.y)]);
    const queue = [player];
    const corridor = !wideExits(player.x, player.y).length;
    for (let i = 0; i < queue.length; i++) {
      const { x, y } = queue[i];
      let exits = wideExits(x, y);
      if (corridor) {
        if (exits.length) continue;
        exits = directions.filter(([dx, dy]) => isFloor(level, x + dx, y + dy));
        if (i > 0 && exits.length > 2) continue;
      }
      for (const [dx, dy] of exits) {
        const id = key(x + dx, y + dy);
        if (cells.has(id) || (!corridor && !sharesFloor(x + dx, y + dy))) continue;
        cells.add(id);
        queue.push({ x: x + dx, y: y + dy });
      }
    }
    return cells;
  }

  function targeting({ level, player }) {
    const kind = player.weapon;
    const weapon = weapons[kind];
    const living = level.enemies.filter(enemy => enemy.hp > 0);
    const [dx, dy] = directions[player.dir];
    const within = area => living.filter(enemy => area.has(key(enemy.x, enemy.y)));
    if (kind === "hand") {
      const area = roomArea(level, player);
      return { area, targets: within(area) };
    }
    if (kind === "bell") {
      const area = distances(level, player.x, player.y, weapon.range);
      return { targets: within(area) };
    }
    const targets = [];
    for (let step = 1; step <= weapon.range; step++) {
      const x = player.x + dx * step, y = player.y + dy * step;
      if (!isFloor(level, x, y)) break;
      const center = living.find(enemy => at(enemy, x, y));
      if (center) targets.push(center);
      if (kind === "maw" && step > 1) {
        for (const side of [-1, 1]) {
          const adjacent = living.find(enemy => at(enemy, x - side * dy, y + side * dx));
          if (adjacent) targets.push(adjacent);
        }
      }
      if (center && !["spear", "wheel", "maw"].includes(kind)) break;
    }
    if (kind === "axe") {
      for (const side of [-1, 1]) {
        const enemy = living.find(e => at(e, player.x - dy * side, player.y + dx * side));
        if (enemy) targets.push(enemy);
      }
    }
    if (kind === "storm") {
      while (targets.length && targets.length < 4) {
        const last = targets.at(-1);
        const area = distances(level, last.x, last.y, 2);
        const next = within(area).filter(enemy => !targets.includes(enemy))
          .sort((a,b) => area.get(key(a.x,a.y)) - area.get(key(b.x,b.y)))[0];
        if (!next) break;
        targets.push(next);
      }
    }
    return { targets };
  }

  function repel(level, player, targets) {
    const distance = enemy => Math.abs(enemy.x - player.x) + Math.abs(enemy.y - player.y);
    // Move the outer ring first so a nearer target can take its place.
    for (const enemy of [...targets].sort((a,b) => distance(b) - distance(a))) {
      if (enemy.hp <= 0) continue;
      const x = enemy.x + Math.sign(enemy.x - player.x);
      const y = enemy.y + Math.sign(enemy.y - player.y);
      if (isFloor(level, x, y) && !level.enemies.some(e => e.hp > 0 && at(e, x, y))) {
        Object.assign(enemy, { x, y });
      }
    }
  }

  function attack(state, bonus, strike, log, maxHealth) {
    const { level, player } = state;
    const kind = player.weapon;
    const weapon = weapons[kind];
    if (weapon.charges && !player.charges[kind]) {
      log("Erschöpft. Beim nächsten Abstieg laden sich die Relikte auf.");
      return null;
    }
    const { targets } = targeting(state);
    const effect = { kind, enemies: level.enemies.filter(e => e.hp > 0).map(e => ({ ...e })),
      targets: targets.map(enemy => ({ ...enemy })) };
    if (!targets.length) {
      log(weapon.charges ? "Kein Ziel in Reichweite. Ladung behalten." : "Dein Angriff geht ins Leere.");
      return effect;
    }
    if (weapon.charges) player.charges[kind]--;
    for (const enemy of targets) {
      const amount = kind === "hand" ? enemy.hp : weapon.damage + bonus;
      const drained = Math.min(amount, enemy.hp, 6);
      strike(enemy, amount);
      if (kind === "chalice") {
        const recovery = Math.min(drained, maxHealth() - player.health);
        player.health += recovery;
        if (recovery) log(`Der Kelch füllt sich. +${recovery} LP.`);
      }
      if (enemy.hp <= 0) continue;
      if (kind === "wheel") strike(enemy, amount);
      if (kind === "eye") enemy.frozen = 3;
      if (kind === "hook") {
        const [dx, dy] = directions[player.dir];
        Object.assign(enemy, { x: player.x + dx, y: player.y + dy, frozen: enemy.frozen || 1 });
      }
    }
    if (kind === "bell") repel(level, player, targets);
    if (kind === "hand") log(`Das Urteil fällt. ${targets.length} Gegner ausgelöscht.`);
    return effect;
  }

  window.Combat = { targeting, attack };
})();
