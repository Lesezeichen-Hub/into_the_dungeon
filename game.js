(() => {
  "use strict";
  const { directions, weapons, bestiary, normalizeProfiles, isFloor, distances, generate, at, key } = window.Dungeon;
  const { Renderer, iconArt } = window.DungeonRenderer;
  const $ = id => document.getElementById(id);
  const profiles = normalizeProfiles(window.DUNGEON_CONFIG);
  const profileIds = Object.keys(profiles);
  const defaultProfile = profileIds.includes(window.DUNGEON_CONFIG?.defaultProfile)
    ? window.DUNGEON_CONFIG.defaultProfile : profileIds[0];
  if (!defaultProfile) {
    $("prompt").textContent = "In config.js fehlt ein gültiges Dungeon-Profil.";
    $("setup").disabled = true;
    return;
  }
  const base = location.protocol === "file:" ? location.pathname : location.pathname.match(/^\/modules\/\d+/)?.[0] ?? "/";
  const saveKey = `into-the-dungeon@1:${base}`;
  const renderer = new Renderer($("view"), $("map"));
  const settings = $("settings");
  if (/^\/modules\/\d+$/.test(base)) $("hub-link").hidden = false;
  const weaponButtons = new Map();
  const keypad = new Map([
    ["ArrowUp", "forward"], ["ArrowDown", "back"], ["ArrowLeft", "left"], ["ArrowRight", "right"],
    [" ", "attack"], ["e", "interact"], ["h", "heal"], ["m", "map"],
    ["1", "sword"], ["2", "axe"], ["3", "spear"],
  ]);
  const compass = ["N", "O", "S", "W"];
  const angleStep = Math.PI / 2;
  const motionDuration = 135;
  let state;
  let mapOpen = true;
  let lastFrame = 0;
  let attackAt = -Infinity;
  let hurtAt = -Infinity;
  let movement = null;
  let camera;

  const rules = () => profiles[state.profile];
  const floor = () => rules().floors[state.depth];
  const bossAlive = () => state.level.enemies.some(enemy => enemy.kind === "boss" && enemy.hp > 0);
  const enemyAt = (x, y) => state.level.enemies.find(enemy => enemy.hp > 0 && at(enemy, x, y));

  function randomSeed() {
    return Math.random().toString(36).slice(2, 10).padEnd(8, "0").toUpperCase();
  }

  function readSave() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey));
      if (!saved || !profileIds.includes(saved.profile) || saved.config !== JSON.stringify(profiles[saved.profile])) return null;
      if (!profiles[saved.profile].floors[saved.depth] || !saved.level?.grid || !saved.player || !Array.isArray(saved.log)
        || !["playing", "dead", "won"].includes(saved.status) || !Object.hasOwn(weapons, saved.player.weapon)
        || !Array.isArray(saved.player.owned) || !isFloor(saved.level, saved.player.x, saved.player.y)) return null;
      return saved;
    } catch {
      return null;
    }
  }

  function save() {
    try {
      localStorage.setItem(saveKey, JSON.stringify(state));
      $("save-status").textContent = "Spielstand lokal gespeichert";
    } catch {
      $("save-status").textContent = "Speichern im Browser nicht verfügbar";
    }
  }

  function log(message) {
    state.log.push(message);
    if (state.log.length > 4) state.log.shift();
  }

  function startFloor() {
    state.level = generate(floor(), state.seed, state.depth);
    Object.assign(state.player, state.level.start, { dir: 0 });
    snapCamera();
    log(state.depth === 0 ? "Dein Abstieg beginnt. Du hörst Holz knistern." : `Du betrittst ${floor().name}.`);
    const recovery = Math.min(rules().rest, rules().health - state.player.health);
    if (state.depth && recovery) {
      state.player.health += recovery;
      log(`Bei einer kurzen Rast erholst du dich um ${recovery} Lebenspunkte.`);
    }
    reveal();
  }

  function startGame(profile, seed) {
    state = {
      profile, seed, config: JSON.stringify(profiles[profile]), depth: 0, turns: 0, status: "playing", log: [],
      player: { health: profiles[profile].health, gold: 0, potions: profiles[profile].potions, weapon: "sword", owned: ["sword"] },
    };
    startFloor();
  }

  function snapCamera() {
    camera = { x: state.player.x + .5, y: state.player.y + .5, angle: state.player.dir * angleStep, bob: 0 };
    movement = null;
    attackAt = -Infinity;
    hurtAt = -Infinity;
  }

  function reveal() {
    const { level, player } = state;
    const [dx, dy] = directions[player.dir];
    for (let distance = 0; distance <= 5; distance++) {
      const x = player.x + dx * distance;
      const y = player.y + dy * distance;
      level.seen[key(x, y)] = true;
      if (!isFloor(level, x, y)) break;
      if (level.grid[y + dx]?.[x - dy] !== undefined) level.seen[key(x - dy, y + dx)] = true;
      if (level.grid[y - dx]?.[x + dy] !== undefined) level.seen[key(x + dy, y - dx)] = true;
    }
  }

  function damage(amount, message) {
    state.player.health = Math.max(0, state.player.health - amount);
    hurtAt = performance.now();
    log(message);
    if (state.player.health === 0) state.status = "dead";
  }

  function advanceTurn() {
    if (state.status !== "playing") return;
    state.turns++;
    const { level, player } = state;
    const nearby = distances(level, player.x, player.y, 5);
    for (const enemy of level.enemies) {
      if (enemy.hp <= 0) continue;
      const path = nearby.get(key(enemy.x, enemy.y));
      if (path === 1) {
        const { name, damage: attack } = bestiary[enemy.kind];
        damage(attack, `${name} trifft dich für ${attack} Schaden.`);
        if (state.status === "dead") break;
      } else if (path > 1 && state.turns % 2 === 0) {
        const step = directions.map(([dx, dy]) => [enemy.x + dx, enemy.y + dy])
          .find(([x, y]) => nearby.get(key(x, y)) === path - 1 && !enemyAt(x, y));
        if (step) [enemy.x, enemy.y] = step;
      }
    }
  }

  function turn(direction) {
    const player = state.player;
    player.dir = (player.dir + direction + 4) % 4;
    movement = { x: player.x + .5, y: player.y + .5, angle: camera.angle, dx: 0, dy: 0,
      da: Math.atan2(Math.sin(player.dir * angleStep - camera.angle), Math.cos(player.dir * angleStep - camera.angle)),
      start: performance.now() };
  }

  function move(direction) {
    const { player, level } = state;
    const [dx, dy] = directions[player.dir].map(component => component * direction);
    const x = player.x + dx, y = player.y + dy;
    if (!isFloor(level, x, y)) {
      log("Eine Mauer versperrt den Weg.");
      return;
    }
    const enemy = enemyAt(x, y);
    if (enemy) {
      log(`${bestiary[enemy.kind].name} blockiert den Weg.`);
      return;
    }
    movement = { x: player.x + .5, y: player.y + .5, angle: player.dir * angleStep, dx, dy, da: 0, start: performance.now() };
    Object.assign(player, { x, y });
    const trap = level.traps.find(candidate => candidate.active && at(candidate, x, y));
    if (trap) {
      trap.active = false;
      damage(trap.damage, `Eine Stachelfalle verursacht ${trap.damage} Schaden.`);
    }
    advanceTurn();
  }

  function targetWithin(range) {
    const { player, level } = state;
    const [dx, dy] = directions[player.dir];
    for (let step = 1; step <= range; step++) {
      const x = player.x + dx * step, y = player.y + dy * step;
      if (!isFloor(level, x, y)) break;
      const enemy = enemyAt(x, y);
      if (enemy) return enemy;
    }
    return null;
  }

  function attack() {
    const weapon = weapons[state.player.weapon];
    const enemy = targetWithin(weapon.range);
    attackAt = performance.now();
    if (enemy) {
      const { name, gold } = bestiary[enemy.kind];
      enemy.hp -= weapon.damage;
      if (enemy.hp <= 0) {
        state.player.gold += gold;
        log(`${name} besiegt. +${gold} Gold.`);
      } else {
        log(`${name}: ${enemy.hp} LP nach deinem Treffer.`);
      }
    } else log("Dein Angriff geht ins Leere.");
    for (let turnIndex = 0; turnIndex < weapon.turns; turnIndex++) advanceTurn();
  }

  function nearbyObject() {
    const { player, level } = state;
    const [dx, dy] = directions[player.dir];
    const frontX = player.x + dx, frontY = player.y + dy;
    const points = [[player.x, player.y]];
    if (!enemyAt(frontX, frontY)) points.push([frontX, frontY]);
    for (const [x, y] of points) {
      const chest = level.items.find(item => !item.open && at(item, x, y));
      if (chest) return { type: "chest", object: chest };
      const trap = level.traps.find(item => item.active && at(item, x, y));
      if (trap) return { type: "trap", object: trap };
      if (at(level.exit, x, y)) return { type: "exit" };
    }
    return null;
  }

  function interact() {
    const target = nearbyObject();
    if (target?.type === "chest") {
      const chest = target.object;
      chest.open = true;
      state.player.gold += chest.gold;
      if (chest.potion) state.player.potions++;
      const loot = [`${chest.gold} Gold`];
      if (chest.potion) loot.push("1 Heiltrank");
      if (chest.weapon && !state.player.owned.includes(chest.weapon)) {
        state.player.owned.push(chest.weapon);
        loot.push(weapons[chest.weapon].name);
      }
      log(`Truhe geöffnet: ${loot.join(", ")}.`);
      advanceTurn();
    } else if (target?.type === "trap") {
      target.object.active = false;
      log("Du entschärfst die Stachelfalle.");
      advanceTurn();
    } else if (target?.type === "exit") {
      if (bossAlive()) log("Der Aschenkönig versiegelt den Durchgang.");
      else if (state.depth + 1 === rules().floors.length) {
        state.status = "won";
        log("Du birgst die Krone von Aschengrund.");
      } else {
        state.depth++;
        startFloor();
      }
    } else log("Hier gibt es gerade nichts zu benutzen.");
  }

  function heal() {
    const player = state.player;
    if (!player.potions) {
      log("Du hast keine Heiltränke mehr.");
      return;
    }
    const amount = Math.min(rules().heal, rules().health - player.health);
    if (!amount) {
      log("Du hast volle Lebenspunkte.");
      return;
    }
    player.potions--;
    player.health += amount;
    log(`Der Heiltrank gibt dir ${amount} Lebenspunkte zurück.`);
    advanceTurn();
  }

  function command(action) {
    if (settings.open) return;
    if (action === "map") {
      mapOpen = !mapOpen;
      $("map-content").hidden = !mapOpen;
      $("map-toggle").setAttribute("aria-expanded", String(mapOpen));
      return;
    }
    if (state.status !== "playing") return;
    switch (action) {
      case "forward": move(1); break;
      case "back": move(-1); break;
      case "left": turn(-1); break;
      case "right": turn(1); break;
      case "attack": attack(); break;
      case "interact": interact(); break;
      case "heal": heal(); break;
      default:
        if (!state.player.owned.includes(action)) return;
        state.player.weapon = action;
    }
    reveal();
    update();
  }

  function update() {
    const { player, status, depth, seed } = state;
    $("region").textContent = floor().name;
    $("depth").textContent = `EBENE ${String(depth + 1).padStart(2, "0")} / ${String(rules().floors.length).padStart(2, "0")}`;
    $("health").textContent = `${player.health} / ${rules().health}`;
    $("health-bar").max = rules().health;
    $("health-bar").value = player.health;
    $("gold").textContent = player.gold;
    $("potions").textContent = player.potions;
    $("compass").textContent = compass[player.dir];
    $("view").setAttribute("aria-label", `Egoansicht: ${floor().name}. Blickrichtung ${["Norden", "Osten", "Süden", "Westen"][player.dir]}.`);
    $("objective").textContent = bossAlive() ? "Besiege den Aschenkönig." : depth + 1 === rules().floors.length ? "Birg die Krone am Durchgang." : "Finde den Abstieg zur nächsten Ebene.";
    $("seed-display").textContent = `${rules().name} · Seed ${seed}`;
    const journal = $("log");
    const entries = Array.from(journal.children, child => child.textContent);
    if (entries.length !== state.log.length || entries.some((entry, index) => entry !== state.log[index])) {
      journal.replaceChildren(...state.log.map(entry => {
        const li = document.createElement("li");
        li.textContent = entry;
        return li;
      }));
    }
    for (const [kind, { button, description }] of weaponButtons) {
      const owned = player.owned.includes(kind);
      button.disabled = !owned || status !== "playing";
      button.setAttribute("aria-pressed", String(player.weapon === kind));
      description.textContent = owned ? weapons[kind].detail : "Im Dungeon zu finden";
    }
    $("weapon-info").textContent = `${weapons[player.weapon].name} ausgerüstet`;
    const target = nearbyObject();
    const exitPrompt = depth + 1 === rules().floors.length ? "E · Krone bergen" : "E · Zur nächsten Ebene";
    const targetPrompt = { chest: "E · Truhe öffnen", trap: "E · Falle entschärfen", exit: bossAlive() ? "Durchgang versiegelt" : exitPrompt };
    const enemy = targetWithin(weapons[player.weapon].range);
    $("prompt").textContent = status !== "playing" ? "" : enemy
      ? `${bestiary[enemy.kind].name} · Leertaste: angreifen`
      : (targetPrompt[target?.type] ?? (state.turns === 0 ? "↑ · Vorwärts in den Dungeon" : ""));
    const showEnding = status !== "playing";
    const openingEnding = showEnding && $("ending").hidden;
    $("ending").hidden = !showEnding;
    $("ending-title").textContent = status === "won" ? "Die Krone gehört dir" : "Dein Abstieg endet hier";
    $("ending-text").textContent = status === "won"
      ? `Aschengrund ist bezwungen. Du hast ${player.gold} Gold geborgen.`
      : `Du bist auf Ebene ${depth + 1} gefallen und hast ${player.gold} Gold gefunden.`;
    if (openingEnding) $("restart").focus({ preventScroll: true });
    renderer.drawMap(state);
    save();
  }

  function animate(now) {
    requestAnimationFrame(animate);
    if (settings.open || state.status !== "playing") return;
    const swinging = Math.max(0, 1 - (now - attackAt) / 260);
    const hurt = Math.max(0, 1 - (now - hurtAt) / 270);
    if (now - lastFrame < (movement || swinging || hurt ? 30 : 83)) return;
    lastFrame = now;
    if (movement) {
      const time = Math.max(0, Math.min(1, (now - movement.start) / motionDuration));
      const progress = time * time * (3 - 2 * time);
      camera.x = movement.x + movement.dx * progress;
      camera.y = movement.y + movement.dy * progress;
      camera.angle = movement.angle + movement.da * progress;
      camera.bob = (Math.abs(movement.dx) + Math.abs(movement.dy)) * Math.sin(progress * Math.PI) * 4;
      if (time === 1) movement = null;
    }
    renderer.draw(state, camera, now, { swing: Math.sin(swinging * Math.PI), hurt });
  }

  for (const [index, [kind, weapon]] of Object.entries(weapons).entries()) {
    const button = document.createElement("button");
    button.className = "weapon";
    button.type = "button";
    button.dataset.action = kind;
    button.title = `${weapon.name} ausrüsten (${index + 1})`;
    const icon = iconArt[kind];
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    const name = document.createElement("b");
    name.textContent = weapon.name;
    const description = document.createElement("small");
    const shortcut = document.createElement("kbd");
    shortcut.textContent = index + 1;
    label.append(name, description);
    button.append(icon, label, shortcut);
    $("weapons").append(button);
    weaponButtons.set(kind, { button, description });
  }
  for (const [id, profile] of Object.entries(profiles)) $("profile").add(new Option(profile.name, id));
  const describeProfile = () => { $("profile-description").textContent = profiles[$("profile").value].description; };
  $("profile").addEventListener("change", describeProfile);
  function openSettings() {
    $("profile").value = state.profile;
    $("seed").value = "";
    $("replace-warning").hidden = state.status !== "playing";
    describeProfile();
    settings.showModal();
  }
  $("setup").addEventListener("click", openSettings);
  $("restart").addEventListener("click", openSettings);
  $("close-setup").addEventListener("click", () => settings.close());
  $("view").addEventListener("click", () => $("view").focus({ preventScroll: true }));
  $("map-toggle").addEventListener("click", () => command("map"));
  $("new-game").addEventListener("submit", event => {
    event.preventDefault();
    startGame($("profile").value, $("seed").value.trim() || randomSeed());
    settings.close();
    update();
    $("view").focus({ preventScroll: true });
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button || button.disabled) return;
    command(button.dataset.action);
    if (event.detail > 0 && state.status === "playing") $("view").focus({ preventScroll: true });
  });
  document.addEventListener("keydown", event => {
    if (settings.open || event.altKey || event.ctrlKey || event.metaKey) return;
    const action = keypad.get(event.key.toLowerCase()) ?? keypad.get(event.key);
    if (!action || (action === "attack" && event.target.closest("button, a"))) return;
    event.preventDefault();
    if (event.repeat && !["forward", "back", "left", "right"].includes(action)) return;
    if (event.repeat && movement && performance.now() - movement.start < motionDuration) return;
    command(action);
  });

  state = readSave();
  if (state) snapCamera();
  else startGame(defaultProfile, randomSeed());
  update();
  renderer.draw(state, camera, performance.now(), { swing: 0, hurt: 0 });
  requestAnimationFrame(animate);
})();
