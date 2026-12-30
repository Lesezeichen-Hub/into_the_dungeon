(() => {
  "use strict";
  const { directions, weapons, bestiary, normalizeProfiles, isFloor, distances, generate, bombTarget, at, key } = window.Dungeon;
  const { Renderer, iconArt, drawPortrait, drawEmblem } = window.DungeonRenderer;
  const { roles, newHero, stats, maxXP, validateRun, archive } = window.Characters;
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
  const sound = window.createGameAudio(saveKey + ":audio");
  const renderer = new Renderer($("view"), $("map"));
  $("bomb-icon").getContext("2d").drawImage(window.DungeonRenderer.bombIcon, 0, 0);
  $("heart-icon").getContext("2d").drawImage(window.DungeonRenderer.heartIcon, 0, 0);
  const settings = $("settings");
  if (/^\/modules\/\d+$/.test(base)) $("hub-link").hidden = false;
  const weaponButtons = new Map();
  const keypad = new Map([
    ["b", "bomb"], ["Escape", "cancel"],
    ["ArrowUp", "forward"], ["ArrowDown", "back"], ["ArrowLeft", "left"], ["ArrowRight", "right"],
    [" ", "attack"], ["e", "interact"], ["h", "heal"], ["m", "map"],
    ["f", "resource"], ["z", "zombie"],
  ]);
  const compass = ["N", "O", "S", "W"];
  const angleStep = Math.PI / 2;
  const motionDuration = 135;
  let state;
  let mapOpen = true;
  let lastFrame = 0;
  let attackEffect = null;
  let hurtAt = -Infinity;
  let movement = null;
  let camera;
  let aim = null;
  let thrown = null;
  let guardEffect = null;

  const rules = () => profiles[state.profile];
  const floor = () => rules().floors[state.depth];
  const maxHealth = () => rules().health + stats(state.player).health;
  const paused = () => settings.open || $("archive").open;
  const worlds = {
    gallows: { boss: "Glockenwurm", relic: "Siegel", intro: "Messingstaub fällt wie Schnee. Noch schweigt die Glocke." },
    ink: { boss: "Tiefenmaul", relic: "Grubenlicht", intro: "Etwas atmet im Schacht. Deine Fackel brennt für 30 Züge." },
  };
  const world = () => worlds[floor().theme] ?? { boss: "Aschenkönig", relic: "Krone", intro: "Dein Abstieg beginnt. Du hörst Holz knistern." };
  const enemyName = enemy => {
    if (enemy.kind === "boss") return world().boss;
    if (floor().theme === "gallows" && enemy.kind === "skeleton") return "Glockenbüßer";
    if (floor().theme === "ink" && enemy.kind === "slime") return "Nachtzehrer";
    return bestiary[enemy.kind].name;
  };
  const lootName = () => ({ gallows: "Opferaltar", ink: "Knochenhort" })[floor().theme] ?? "Truhe";
  const bossAlive = () => state.level.enemies.some(enemy => enemy.kind === "boss" && enemy.hp > 0);
  const enemyAt = (x, y) => state.level.enemies.find(enemy => enemy.hp > 0 && at(enemy, x, y));

  function randomSeed() {
    return Math.random().toString(36).slice(2, 10).padEnd(8, "0").toUpperCase();
  }

  function readSave() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey));
      return saved && validateRun(saved, profiles, true);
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
    if (state.player.guard) Object.assign(state.player.guard, state.level.start);
    snapCamera();
    if (floor().theme === "ink") {
      state.player.light = 30;
      state.player.fuel = 1;
    }
    if (floor().theme === "gallows") {
      state.player.doom ??= 0;
      state.player.omens ??= 2;
    }
    log(state.depth === 0 ? world().intro : `Neue Ebene · ${floor().name}`);
    const recovery = Math.min(rules().rest, maxHealth() - state.player.health);
    if (state.depth && recovery) {
      state.player.health += recovery;
      log(`Bei einer kurzen Rast erholst du dich um ${recovery} Lebenspunkte.`);
    }
    reveal();
  }

  function startGame(profile, seed, hero = newHero("Runa", "wanderer")) {
    state = {
      profile, seed, config: JSON.stringify(profiles[profile]), depth: 0, turns: 0, status: "playing", log: [],
      player: { ...hero, bombs: 3, hearts: 1, owned: [...hero.owned], health: profiles[profile].health + stats(hero).health, gold: 0,
        potions: profiles[profile].potions + Number(hero.role === "wanderer"), weapon: "sword" },
    };
    startFloor();
  }

  function gainXP(amount) {
    const player = state.player;
    const before = stats(player);
    player.xp = Math.min(maxXP, player.xp + amount);
    const after = stats(player);
    if (after.level > before.level) {
      sound.play("level");
      player.health += after.health - before.health;
      log(`Stufe ${after.level} erreicht! +3 LP${after.damage > before.damage ? " und +1 Schaden" : ""}.`);
    }
  }

  function useResource() {
    const p = state.player;
    if (floor().theme === "gallows") {
      if (!p.omens || !p.doom) return log(p.omens ? "Die Glocke schweigt bereits." : "Suche weitere Omen in Truhen.");
      p.omens--;
      p.doom = Math.max(0, p.doom - 2);
      sound.play("omen");
      log("Das Omen löscht bis zu zwei Glockenschläge.");
    } else if (floor().theme === "ink") {
      if (!p.fuel || p.light === 30) return log(p.fuel ? "Die Fackel brennt noch voll." : "Suche eine Fackel in einer Truhe.");
      p.fuel--;
      p.light = 30;
      sound.play("torch");
      log("Eine frische Fackel erhellt den Schacht.");
    }
  }

  function snapCamera() {
    guardEffect = null;
    aim = null;
    thrown = null;
    camera = { x: state.player.x + .5, y: state.player.y + .5, angle: state.player.dir * angleStep, bob: 0 };
    movement = null;
    attackEffect = null;
    hurtAt = -Infinity;
  }

  function reveal() {
    const { level, player } = state;
    const [dx, dy] = directions[player.dir];
    const sight = floor().theme === "ink" && !player.light ? 1 : 5;
    for (let distance = 0; distance <= sight; distance++) {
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
    sound.play("hurt");
    log(message);
    if (state.player.health === 0) {
      state.status = "dead";
      sound.play("defeat");
    }
  }

  function advanceTurn() {
    if (state.status !== "playing") return;
    state.turns++;
    const { level, player } = state;
    if (level.theme === "ink" && player.light > 0) {
      player.light--;
      if (player.light === 5) log("Noch fünf Züge Licht. Mit F wechselst du die Fackel.");
      if (!player.light) log("Das Licht erlischt. Gegner treffen härter.");
    }
    if (level.theme === "gallows" && state.turns % 20 === 0) {
      player.doom = Math.min(7, player.doom + 1);
      sound.play("doom");
      log(`Glockenschlag ${player.doom}/7. Der Fluch verstärkt die Feinde.`);
      if (player.doom === 7) damage(5, "Die siebte Glocke fordert 5 LP.");
      if (state.status === "dead") return;
    }
    const nearby = distances(level, player.x, player.y, 5);
    window.Combat.guardTurn(state, nearby, (enemy, amount) => {
      guardEffect = { start: performance.now(), target: { x: enemy.x, y: enemy.y } };
      sound.play("bite");
      log(`Dein Wachhund beißt zu. ${amount} Schaden.`);
      strike(enemy, amount);
    });
    for (const enemy of level.enemies) {
      if (enemy.hp <= 0) continue;
      if (enemy.frozen) {
        if (--enemy.frozen === 0) delete enemy.frozen;
        continue;
      }
      const path = nearby.get(key(enemy.x, enemy.y));
      const shade = level.theme === "ink" && enemy.kind === "slime";
      const penitent = level.theme === "gallows" && enemy.kind === "skeleton";
      const guard = player.guard;
      const intercepted = guard && Math.abs(guard.x - enemy.x) + Math.abs(guard.y - enemy.y) === 1;
      if (intercepted || path === 1) {
        const curse = level.theme === "gallows" ? Math.ceil(player.doom / 3) : 0;
        const attack = bestiary[enemy.kind].damage + curse + Number(level.theme === "ink" && !player.light);
        if (penitent && player.doom > 0) {
          enemy.hp = Math.min(bestiary.skeleton.hp, enemy.hp + 1);
          log("Der Glockenbüßer regeneriert im Fluch 1 LP.");
        }
        if (intercepted) {
          guard.hp -= attack;
          if (guard.hp <= 0) {
            delete player.guard;
            sound.play("wither");
            log(`${enemyName(enemy)} vernichtet deinen Wachhund.`);
          } else {
            log(`Dein Wachhund fängt den Treffer ab. −${attack} LP.`);
          }
          continue;
        }
        damage(attack, `${enemyName(enemy)} trifft dich für ${attack} Schaden.`);
        if (state.status === "dead") break;
      } else if (path > 1 && (shade ? !player.light || state.turns % 4 === 0 : state.turns % 2 === 0)) {
        const step = directions.map(([dx, dy]) => [enemy.x + dx, enemy.y + dy])
          .find(([x, y]) => nearby.get(key(x, y)) === path - 1 && !enemyAt(x, y)
            && !(guard && at(guard, x, y)));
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
      log(`${enemyName(enemy)} blockiert den Weg.`);
      return;
    }
    movement = { x: player.x + .5, y: player.y + .5, angle: player.dir * angleStep, dx, dy, da: 0, start: performance.now() };
    if (player.guard && at(player.guard, x, y)) Object.assign(player.guard, { x: player.x, y: player.y });
    Object.assign(player, { x, y });
    sound.play("step");
    const trap = level.traps.find(candidate => candidate.active && at(candidate, x, y));
    if (trap) {
      trap.active = false;
      sound.play("trap");
      const loss = player.role === "scout" ? Math.ceil(trap.damage / 2) : trap.damage;
      damage(loss, `Eine Stachelfalle verursacht ${loss} Schaden.`);
    }
    advanceTurn();
  }

  function strike(enemy, amount) {
    const { gold } = bestiary[enemy.kind];
    const name = enemyName(enemy);
    enemy.hp -= amount;
    if (enemy.hp <= 0) {
      state.player.gold += gold;
      log(`${name} besiegt. +${gold} Gold.`);
      gainXP(enemy.kind === "boss" ? 30 : gold + 3);
    } else {
      log(`${name} hat noch ${enemy.hp} LP.`);
    }
  }

  function attack() {
    const effect = window.Combat.attack(state, stats(state.player).damage, strike, log, maxHealth);
    attackEffect = { ...effect, start: performance.now() };
    sound.play(effect.kind);
    if (effect.targets.length) {
      const impact = effect.kind === "hand" ? .51 : .42;
      sound.play("hit", impact * weapons[effect.kind].duration / 1000);
    }
    const turns = weapons[effect.kind].turns ?? 1;
    for (let turnIndex = 0; turnIndex < turns; turnIndex++) advanceTurn();
  }

  function bindZombie() {
    const { player } = state;
    if (player.guard) return log("Dein Wachhund ist noch an dich gebunden.");
    if (!player.hearts) return log("Suche ein Zombieherz in der Beute.");
    const target = window.Combat.zombieTarget(state);
    if (!target) return log(floor().theme === "ink" && !player.light
      ? "Ohne Licht bindest du nur Gegner direkt vor dir."
      : "Blicke auf einen Gegner in bis zu vier Feldern Entfernung.");
    if (target.kind === "boss") return log("Bosse widerstehen dem Zombieherz.");
    const { x, y, kind } = target;
    // Keep the generated slot for save validation, without awarding a kill.
    target.hp = 0;
    delete target.frozen;
    player.hearts--;
    player.guard = { x, y, kind, hp: bestiary[kind].hp };
    guardEffect = { start: performance.now() };
    sound.play("bind");
    log(`${enemyName(target)} erhebt sich als dein Wachhund.`);
    advanceTurn();
  }

  function throwBomb() {
    if (!aim.range) return;
    const { player, level } = state;
    const { area, range } = aim;
    aim = null;
    thrown = { range, start: performance.now() };
    sound.play("bomb");
    player.bombs--;
    let hits = 0;
    for (const enemy of level.enemies) {
      const distance = area.get(key(enemy.x, enemy.y));
      if (enemy.hp <= 0 || distance === undefined) continue;
      strike(enemy, [18, 12, 6][distance]);
      hits++;
    }
    let traps = 0;
    for (const trap of level.traps) {
      if (trap.active && area.has(key(trap.x, trap.y))) {
        trap.active = false;
        traps++;
      }
    }
    log(`Explosion · ${hits} Gegner getroffen, ${traps} Fallen zerstört.`);
    if (range <= 2) {
      const loss = range === 1 ? 12 : 6;
      damage(loss, `Die eigene Bombe kostet dich ${loss} LP.`);
    }
    advanceTurn();
  }

  function aimBomb(action) {
    if (!aim) {
      if (!state.player.bombs) {
        log("Deine Bomben sind verbraucht. Suche weitere Beute.");
        return;
      }
      aim = bombTarget(state.level, state.player, 3);
    } else if (action === "cancel") {
      aim = null;
    } else if (action === "bomb" || action === "attack") {
      throwBomb();
    } else if (action === "forward" || action === "back") {
      aim = bombTarget(state.level, state.player, aim.range + (action === "forward" ? 1 : -1));
    } else if (action === "left" || action === "right") {
      turn(action === "left" ? -1 : 1);
      aim = bombTarget(state.level, state.player, aim.range || 3);
    }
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
      sound.play("loot");
      state.player.gold += chest.gold;
      if (chest.potion) state.player.potions++;
      const loot = [`${chest.gold} Gold`];
      const index = state.level.items.indexOf(chest);
      if (index % 3 === 1) {
        state.player.hearts++;
        loot.push("1 Zombieherz");
      }
      if (index % 2 === 0) {
        state.player.bombs++;
        loot.push("1 Bombe");
      }
      if (floor().theme === "ink") {
        state.player.fuel++;
        loot.push("1 Fackel");
      } else if (floor().theme === "gallows") {
        state.player.omens++;
        loot.push("1 Omen");
      }
      if (chest.potion) loot.push("1 Heiltrank");
      if (chest.weapon && !state.player.owned.includes(chest.weapon)) {
        state.player.owned.push(chest.weapon);
        loot.push(weapons[chest.weapon].name);
      }
      log(`${lootName()} geplündert · ${loot.join(", ")}.`);
      gainXP(floor().theme === "ink" ? 20 : 10);
      advanceTurn();
    } else if (target?.type === "trap") {
      target.object.active = false;
      sound.play("disarm");
      log("Du entschärfst die Stachelfalle.");
      gainXP(state.player.role === "scout" ? 10 : 5);
      advanceTurn();
    } else if (target?.type === "exit") {
      if (bossAlive()) log(`${world().boss} versiegelt den Durchgang.`);
      else if (state.depth + 1 === rules().floors.length) {
        state.status = "won";
        sound.play("victory");
        gainXP(30);
        log(`Geborgen · ${world().relic}`);
      } else {
        state.depth++;
        sound.play("descent");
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
    const amount = Math.min(rules().heal, maxHealth() - player.health);
    if (!amount) {
      log("Du hast volle Lebenspunkte.");
      return;
    }
    player.potions--;
    sound.play("heal");
    player.health += amount;
    log(`Der Heiltrank gibt dir ${amount} Lebenspunkte zurück.`);
    advanceTurn();
  }

  function command(action) {
    if (paused()) return;
    sound.start();
    if (action === "map") {
      mapOpen = !mapOpen;
      $("map-content").hidden = !mapOpen;
      $("map-toggle").setAttribute("aria-expanded", String(mapOpen));
      return;
    }
    if (state.status !== "playing") return;
    attackEffect = null;
    thrown = null;
    if (aim && !["bomb", "attack", "forward", "back", "left", "right", "cancel"].includes(action)) aim = null;
    if (aim || action === "bomb") {
      aimBomb(action);
      reveal();
      update();
      return;
    }
    switch (action) {
      case "forward": move(1); break;
      case "back": move(-1); break;
      case "left": turn(-1); break;
      case "right": turn(1); break;
      case "attack": attack(); break;
      case "interact": interact(); break;
      case "heal": heal(); break;
      case "zombie": bindZombie(); break;
      case "resource": useResource(); break;
      default:
        if (!state.player.owned.includes(action)) return;
        if (state.player.weapon !== action) sound.play("equip");
        state.player.weapon = action;
    }
    reveal();
    update();
  }

  function damageText(kind, bonus) {
    return `${kind === "wheel" ? "2 × " : ""}${weapons[kind].damage + bonus} Schaden`;
  }

  function update() {
    const { player, status, depth, seed } = state;
    const theme = floor().theme;
    sound.scene(theme, status === "playing");
    const bonus = stats(player);
    if (document.body.dataset.theme !== theme) {
      document.body.dataset.theme = theme;
      drawEmblem($("sigil"), theme);
    }
    $("subtitle").textContent = rules().name;
    $("hero-name").textContent = player.name;
    $("hero-title").textContent = `${roles[player.role].name} · Stufe ${bonus.level}`;
    drawPortrait($("portrait"), player.role, theme);
    $("xp").max = bonus.next - bonus.previous;
    $("xp").value = player.xp === maxXP ? $("xp").max : player.xp - bonus.previous;
    $("growth").textContent = player.xp === maxXP ? "Höchststufe" : `Noch ${bonus.next - player.xp} EP bis Stufe ${bonus.level + 1}`;
    $("resource").hidden = !worlds[theme];
    $("resource").disabled = status !== "playing";
    if (theme === "ink") {
      $("resource").textContent = `Licht ${player.light}/30 · Fackeln ${player.fuel} [F]`;
      $("resource").title = "Fackel entzünden. Ohne Licht sinkt die Sicht und Treffer kosten 1 LP mehr.";
    } else if (theme === "gallows") {
      $("resource").textContent = `Fluch ${player.doom}/7 · Omen ${player.omens} [F]`;
      $("resource").title = `Glocke in ${20 - state.turns % 20} Zügen. Ein Omen senkt den Fluch um bis zu zwei Stufen.`;
    }
    $("region").textContent = floor().name;
    $("depth").textContent = `EBENE ${String(depth + 1).padStart(2, "0")} / ${String(rules().floors.length).padStart(2, "0")}`;
    $("health").textContent = `${player.health} / ${maxHealth()}`;
    $("health-bar").max = maxHealth();
    $("health-bar").value = player.health;
    $("gold").textContent = player.gold;
    $("bombs").textContent = player.bombs;
    $("bomb-action").textContent = aim ? "Werfen" : "Bomben";
    $("bomb").setAttribute("aria-pressed", String(Boolean(aim)));
    $("bomb").disabled = status !== "playing" || !player.bombs;
    $("bomb").title = aim ? "Bombe werfen (B oder Leertaste)" : "Bombe anvisieren (B)";
    $("aim-controls").hidden = !aim;
    $("attack-label").textContent = aim ? "Bombe werfen" : "Angreifen";
    document.querySelector(".touch-controls [data-action=attack]").textContent = aim ? "Werfen" : "Angriff";
    $("potions").textContent = player.potions;
    const guard = player.guard;
    const zombie = window.Combat.zombieTarget(state);
    const canBind = !guard && player.hearts && zombie && zombie.kind !== "boss";
    $("hearts").textContent = player.hearts;
    $("zombie").disabled = status !== "playing" || !player.hearts || Boolean(guard);
    $("zombie").classList.toggle("ready", Boolean(canBind && !aim));
    $("zombie").title = guard ? "Ein Wachhund ist bereits an dich gebunden."
      : "Z · Ersten Gegner vor dir als Wachhund binden. Bis zu vier Felder, keine Bosse.";
    $("guard-status").hidden = !guard;
    $("guard-key").hidden = !guard;
    if (guard) $("guard-status").textContent = `Wachhund · ${enemyName(guard)} · ${guard.hp}/${bestiary[guard.kind].hp} LP`;
    $("compass").textContent = compass[player.dir];
    $("view").setAttribute("aria-label", `Egoansicht: ${floor().name}. Blickrichtung ${["Norden", "Osten", "Süden", "Westen"][player.dir]}.`);
    $("objective").textContent = bossAlive() ? `Besiege den Boss ${world().boss}.` : depth + 1 === rules().floors.length ? `${world().relic} am Durchgang bergen.` : "Finde den Abstieg zur nächsten Ebene.";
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
      if (!owned) description.textContent = "Noch verborgen";
      else if (kind === "hand") description.textContent = "Ganzer Raum";
      else description.textContent = damageText(kind, bonus.damage);
    }
    const weapon = weapons[player.weapon];
    const damageLabel = weapon.damage ? damageText(player.weapon, bonus.damage) : "Ganzer Raum";
    $("weapon-info").textContent = `${weapon.name} · ${damageLabel}`;
    $("weapon-detail").textContent = weapon.detail;
    const target = nearbyObject();
    const exitPrompt = depth + 1 === rules().floors.length ? `E · ${world().relic} bergen` : "E · Zur nächsten Ebene";
    const targetPrompt = { chest: `E · ${lootName()} plündern`, trap: "E · Falle entschärfen", exit: bossAlive() ? "Durchgang versiegelt" : exitPrompt };
    const { targets, area } = window.Combat.targeting(state);
    const enemy = targets[0];
    $("prompt").textContent = status !== "playing" ? "" : enemy
      ? `${enemyName(enemy)} · Leertaste zum Angriff`
      : (targetPrompt[target?.type] ?? (state.turns === 0 ? "↑ · Vorwärts in den Dungeon" : ""));
    if (status === "playing" && player.weapon === "hand") {
      $("prompt").textContent = `Hand Gottes · ${targets.length} Gegner im Wirkungsbereich`;
    } else if (targets.length > 1) {
      $("prompt").textContent = `${weapon.name} · ${targets.length} Ziele · Leertaste`;
    }
    if (canBind && !aim && status === "playing") {
      const prompt = $("prompt");
      const label = enemy === zombie && targets.length === 1 && player.weapon !== "hand"
        ? "Z · Binden" : `Z · ${enemyName(zombie)} binden`;
      prompt.textContent += (prompt.textContent ? " · " : "") + label;
    }
    if (aim) {
      const risk = aim.range <= 2 ? ` · Gefahr −${aim.range === 1 ? 12 : 6} LP` : "";
      $("prompt").textContent = aim.range
        ? `Wurfweite ${aim.range} · Radius 2${risk} · B werfen`
        : "Mauer im Weg · Mit ← oder → drehen";
    }
    const showEnding = status !== "playing";
    const openingEnding = showEnding && $("ending").hidden;
    $("ending").hidden = !showEnding;
    $("ending-title").textContent = status === "won" ? `${world().relic} geborgen` : "Dein Abstieg endet hier";
    $("ending-text").textContent = status === "won"
      ? `${rules().name} ist bezwungen. Du hast ${player.gold} Gold geborgen.`
      : `Du bist auf Ebene ${depth + 1} gefallen und hast ${player.gold} Gold gefunden.`;
    if (openingEnding) $("restart").focus({ preventScroll: true });
    renderer.drawMap(state, aim, area);
    save();
  }

  function animate(now) {
    requestAnimationFrame(animate);
    if (paused() || (state.status !== "playing" && !thrown && !attackEffect)) return;
    if (attackEffect) {
      attackEffect.progress = Math.max(0, now - attackEffect.start) / weapons[attackEffect.kind].duration;
      if (attackEffect.progress >= 1) attackEffect = null;
    }
    const hurt = Math.max(0, 1 - (now - hurtAt) / 270);
    if (guardEffect && now - guardEffect.start >= 540) guardEffect = null;
    if (now - lastFrame < (movement || attackEffect || guardEffect || hurt || thrown ? 16 : 83)) return;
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
    if (thrown && now - thrown.start >= 650) thrown = null;
    const throwing = thrown && { range: thrown.range, progress: Math.max(0, now - thrown.start) / 650 };
    renderer.draw(state, camera, now, { attack: attackEffect, hurt, aim, throwing, guardEffect });
  }

  for (const [index, [kind, weapon]] of Object.entries(weapons).entries()) {
    const button = document.createElement("button");
    button.className = "weapon";
    button.type = "button";
    button.dataset.action = kind;
    const hotkey = "1234567890qr"[index];
    keypad.set(hotkey, kind);
    button.title = `${weapon.name} (${hotkey.toUpperCase()}) · ${weapon.detail}`;
    const icon = iconArt[kind];
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    const name = document.createElement("b");
    name.textContent = weapon.name;
    const description = document.createElement("small");
    const shortcut = document.createElement("kbd");
    shortcut.textContent = hotkey.toUpperCase();
    label.append(name, description);
    button.append(icon, label, shortcut);
    $("weapons").append(button);
    weaponButtons.set(kind, { button, description });
  }
  for (const [id, profile] of Object.entries(profiles)) $("profile").add(new Option(profile.name, id));
  const describeProfile = () => {
    const profile = profiles[$("profile").value];
    $("profile-description").textContent = profile.description;
    const theme = profile.floors[0].theme;
    settings.dataset.theme = theme;
    drawEmblem($("preview"), theme);
  };
  $("profile").addEventListener("change", describeProfile);
  for (const [role, info] of Object.entries(roles)) $("vocation").add(new Option(info.name, role));
  const describeRole = () => { $("perk").textContent = roles[$("vocation").value].perk; };
  $("vocation").addEventListener("change", describeRole);
  let candidates = [];
  function showCreation() {
    const create = $("party").value === "new";
    $("creation").hidden = !create;
    $("new-name").disabled = !create;
    $("vocation").disabled = !create;
    describeRole();
  }
  $("party").addEventListener("change", showCreation);
  function openSettings(selected = state.player) {
    candidates = [state.player, ...savedHeroes()];
    let active = selected === state.player ? 0 : -1;
    if (selected && selected !== state.player) {
      active = candidates.findIndex((entry, index) => index > 0 && JSON.stringify(entry) === JSON.stringify(selected));
      if (active < 0) active = candidates.push(selected) - 1;
    }
    $("party").replaceChildren(new Option("Neuen Charakter erstellen", "new"));
    candidates.forEach((hero, index) => {
      const source = hero === state.player ? "Aktiv" : "Gespeichert";
      $("party").add(new Option(`${hero.name} · ${roles[hero.role].name} · Stufe ${stats(hero).level} · ${source}`, index));
    });
    $("party").value = selected ? String(active) : "new";
    $("new-name").value = "";
    showCreation();
    $("profile").value = state.profile;
    $("seed").value = "";
    $("replace-warning").hidden = state.status !== "playing";
    describeProfile();
    settings.showModal();
  }
  function resume(saved) {
    state = saved;
    snapCamera();
    update();
    sound.start();
    renderer.draw(state, camera, performance.now(), { hurt: 0 });
    if (state.status === "playing") $("view").focus({ preventScroll: true });
  }
  const savedHeroes = archive({ key: saveKey, profiles, current: () => state, resume, setup: openSettings, update });
  for (const [id, inspiration] of [["vesper","MÖRK BORG"], ["schacht","Shadowdark"]]) {
    const profile = profiles[id];
    if (!profile) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.theme = profile.floors[0].theme;
    const icon = document.createElement("canvas");
    icon.width = icon.height = 48;
    icon.setAttribute("aria-hidden", "true");
    drawEmblem(icon, button.dataset.theme);
    const label = document.createElement("span");
    label.textContent = profile.name;
    const caption = document.createElement("small");
    caption.textContent = "Inspiriert von " + inspiration;
    label.append(caption);
    button.append(icon, label);
    button.addEventListener("click", () => {
      openSettings();
      $("profile").value = id;
      describeProfile();
    });
    $("world-links").append(button);
  }
  $("setup").addEventListener("click", () => openSettings());
  $("restart").addEventListener("click", () => openSettings());
  $("close-setup").addEventListener("click", () => settings.close());
  $("view").addEventListener("click", () => $("view").focus({ preventScroll: true }));
  $("map-toggle").addEventListener("click", () => command("map"));
  $("new-game").addEventListener("submit", event => {
    event.preventDefault();
    const selected = candidates[$("party").value];
    const hero = selected ? { name: selected.name, role: selected.role, xp: selected.xp, owned: selected.owned }
      : newHero($("new-name").value.trim(), $("vocation").value);
    startGame($("profile").value, $("seed").value.trim() || randomSeed(), hero);
    settings.close();
    update();
    sound.start();
    sound.play("descent");
    $("view").focus({ preventScroll: true });
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button || button.disabled) return;
    command(button.dataset.action);
    if (event.detail > 0 && state.status === "playing") $("view").focus({ preventScroll: true });
  });
  document.addEventListener("keydown", event => {
    if (paused() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target === $("volume") && event.key.startsWith("Arrow")) return;
    const action = keypad.get(event.key.toLowerCase()) ?? keypad.get(event.key);
    if (!action || (action === "attack" && event.target.closest("button, a"))) return;
    event.preventDefault();
    if (event.repeat && !["forward", "back", "left", "right"].includes(action)) return;
    if (event.repeat && aim && ["forward", "back"].includes(action)) return;
    if (event.repeat && movement && performance.now() - movement.start < motionDuration) return;
    command(action);
  });

  state = readSave();
  if (state) snapCamera();
  else startGame(defaultProfile, randomSeed());
  update();
  renderer.draw(state, camera, performance.now(), { hurt: 0 });
  requestAnimationFrame(animate);
})();
