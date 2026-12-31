(() => {
  "use strict";
  const { weapons, relics, bestiary, generate, isFloor } = window.Dungeon;
  const roles = {
    wanderer: { name: "Wanderer", perk: "Ein zusätzlicher Heiltrank zu Beginn." },
    guard: { name: "Schildwache", perk: "6 zusätzliche Lebenspunkte." },
    hunter: { name: "Jäger", perk: "1 zusätzlicher Schaden mit jeder Waffe." },
    scout: { name: "Späher", perk: "Halber Fallenschaden und doppelte Erfahrung beim Entschärfen." },
  };
  const maxXP = 900;
  const rank = xp => Math.min(10, Math.floor((1 + Math.sqrt(1 + .4 * xp)) / 2));
  function stats(hero) {
    const level = rank(hero.xp);
    return {
      level,
      next: level * (level + 1) * 10,
      previous: level * (level - 1) * 10,
      health: (level - 1) * 3 + (hero.role === "guard" ? 6 : 0),
      damage: Math.floor((level - 1) / 2) + (hero.role === "hunter" ? 1 : 0),
    };
  }
  const newHero = (name, role) => ({ name, role, xp: 0, owned: ["sword", ...relics] });
  const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
  const validName = name => typeof name === "string" && name.trim() && name.length <= 32 && !/[\x00-\x1f]/.test(name);
  function check(condition) {
    if (!condition) throw new Error("Ungültige oder inkompatible Datei.");
  }
  function character(hero) {
    check(validName(hero?.name) && typeof hero.role === "string" && Object.hasOwn(roles, hero.role)
      && integer(hero.xp, 0, maxXP) && Array.isArray(hero.owned) && hero.owned.includes("sword")
      && hero.owned.every(id => typeof id === "string" && Object.hasOwn(weapons, id))
      && hero.owned.length === new Set(hero.owned).size);
    return { name: hero.name.trim(), role: hero.role, xp: hero.xp, build: Chronicle.build(hero.build), owned: [...new Set([...hero.owned, ...relics])] };
  }
  function validateRun(data, profiles, legacy = false) {
    check(typeof data?.profile === "string" && Object.hasOwn(profiles, data.profile));
    const profile = profiles[data.profile];
    // Only migrate the exact former Nachtlande profile. Keep the saved floor plan.
    if(data.profile==="nachtlande"&&profile.floors[8]?.architecture==="feast"&&data.config!==JSON.stringify(profile)){
      const floors=profile.floors.slice();
      floors[8]={...floors[8],name:"Flut der Namenlosen",architecture:"flood"};
      if(data.config===JSON.stringify({...profile,floors}))data.config=JSON.stringify(profile);
    }
    const { level, player, seed, depth, turns, status, log } = data;
    check(data.config === JSON.stringify(profile) && integer(depth, 0, data.meta?.mode==="endless" ? Number.MAX_SAFE_INTEGER : profile.floors.length - 1)
      && typeof seed === "string" && seed.length <= 64 && integer(turns, 0, Number.MAX_SAFE_INTEGER)
      && ["playing", "dead", "won"].includes(status) && Array.isArray(log) && log.length <= 4
      && log.every(entry => typeof entry === "string" && entry.length <= 1024));
    if (legacy && player && player.xp === undefined) {
      Object.assign(player, { name: "Runa", role: "wanderer", xp: 0 });
    }
    const hero = character(player);
    if (data.meta) {
      check(integer(player.dir,0,3) && hero.owned.includes(player.weapon) && integer(player.health,0,profile.health+stats(hero).health)
        && (player.health===0)===(status==="dead") && (legacy || data.meta.mode!=="iron"));
      return Chronicle.restore(data,hero,profile);
    }
    const original = generate(profile.floors[depth], seed, depth, level.layout ?? 1);
    const validTile = tile => Number.isInteger(tile?.x) && Number.isInteger(tile.y) && isFloor(original, tile.x, tile.y);
    check(validTile(player) && integer(player.dir, 0, 3) && hero.owned.includes(player.weapon)
      && integer(player.gold, 0, 10000000) && integer(player.potions, 0, 10000)
      && integer(player.health, 0, profile.health + stats(hero).health) && (player.health === 0) === (status === "dead"));
    // Rebuild immutable scenery from the seed. Only accept the mutable state of each generated object.
    for (const [collection, flag] of [["items", "open"], ["traps", "active"]]) {
      check(Array.isArray(level[collection]) && original[collection].length === level[collection].length);
      original[collection].forEach((item, index) => {
        const saved = level[collection][index];
        check(saved?.x === item.x && saved.y === item.y && typeof saved[flag] === "boolean");
        item[flag] = saved[flag];
      });
    }
    check(Array.isArray(level.enemies) && original.enemies.length === level.enemies.length);
    original.enemies.forEach((enemy, index) => {
      const saved = level.enemies[index];
      check(validTile(saved) && saved.kind === enemy.kind && integer(saved.hp, -32, bestiary[enemy.kind].hp));
      Object.assign(enemy, { x: saved.x, y: saved.y, hp: saved.hp });
      if (saved.frozen !== undefined) {
        check(integer(saved.frozen, 1, 3));
        enemy.frozen = saved.frozen;
      }
    });
    check(level.seen && typeof level.seen === "object" && !Array.isArray(level.seen));
    for (const id of Object.keys(level.seen)) {
      check(/^\d{1,2},\d{1,2}$/.test(id));
      const [x, y] = id.split(",").map(Number);
      check(original.grid[y]?.[x] !== undefined);
      original.seen[id] = true;
    }
    const bombs = player.bombs === undefined ? 3 : player.bombs;
    check(integer(bombs, 0, 10000));
    const hearts = player.hearts === undefined ? 1 : player.hearts;
    check(integer(hearts, 0, 10000));
    const restored = { ...hero, bombs, hearts, x: player.x, y: player.y, dir: player.dir, health: player.health,
      gold: player.gold, potions: player.potions, weapon: player.weapon };
    if (player.guard !== undefined) {
      const guard = player.guard;
      check(validTile(guard) && typeof guard.kind === "string" && !Chronicle.boss(guard.kind)
        && Object.hasOwn(bestiary, guard.kind) && integer(guard.hp, 1, bestiary[guard.kind].hp)
        && !original.enemies.some(e => e.hp > 0 && e.x === guard.x && e.y === guard.y));
      const { x, y, kind, hp } = guard;
      restored.guard = { x, y, kind, hp };
    }
    if (original.theme === "ink" || player.light !== undefined) {
      check(integer(player.light, 0, 30) && integer(player.fuel, 0, 10000));
      Object.assign(restored, { light: player.light, fuel: player.fuel });
    }
    if (original.theme === "gallows" || player.doom !== undefined) {
      check(integer(player.doom, 0, 7) && integer(player.omens, 0, 10000));
      Object.assign(restored, { doom: player.doom, omens: player.omens });
    }
    const meta=Chronicle.newMeta("normal",false,seed);
    Chronicle.decorate({meta,seed,depth,player:restored},original,true);
    return { profile: data.profile, config: data.config, seed, depth, turns, status, log, level: original, player: restored,meta };
  }

  function archive({ key, profiles, current, resume, setup, update }) {
    const $ = id => document.getElementById(id);
    const dialog = $("archive");
    let mode;
    const message = text => { $("feedback").textContent = text; };
    const storageKey = kind => key + ":" + kind;
    function list(kind) {
      const records = JSON.parse(localStorage.getItem(storageKey(kind)) ?? "[]");
      check(Array.isArray(records));
      return records;
    }
    function options() {
      try { return list("hero").map(record => character(record.data)); }
      catch { return []; }
    }
    function parse(record) {
      check(record?.format === "into-the-dungeon/1" && record.kind === mode && validName(record.name));
      const data = mode === "hero" ? character(record.data) : validateRun(record.data, profiles);
      return { format: record.format, kind: mode, name: record.name.trim(), data };
    }
    function snapshot() {
      check(current().meta.mode!=="iron");
      const name = $("record-name").value.trim();
      const data = mode === "hero" ? { ...character(current().player), name } : current();
      return parse({ format: "into-the-dungeon/1", kind: mode, name, data });
    }
    function protect(action) {
      return async () => {
        try { await action(); }
        catch (error) {
          message(error instanceof DOMException ? "Browser-Speicher nicht verfügbar oder voll." : "Datei oder Eintrag passt nicht zu diesem Bereich oder zur Dungeon-Konfiguration.");
        }
      };
    }
    function write(records) {
      localStorage.setItem(storageKey(mode), JSON.stringify(records));
      renderList();
    }
    function insert(record) {
      write([record, ...list(mode)]);
    }
    function action(label, callback) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiet small";
      button.textContent = label;
      button.addEventListener("click", protect(callback));
      return button;
    }
    function renderList() {
      const container = $("records");
      container.replaceChildren();
      const records = list(mode);
      for (const [index, record] of records.entries()) {
        const row = document.createElement("div");
        row.className = "record";
        const text = document.createElement("span");
        const title = document.createElement("strong");
        title.textContent = record.name;
        const detail = document.createElement("small");
        try {
          const hero = character(mode === "hero" ? record.data : record.data.player);
          const info = mode === "hero" ? roles[hero.role].name : hero.name + " · " + profiles[record.data.profile].name + " · " + Chronicle.modes[record.data.meta?.mode??"normal"][0] + " · E" + (record.data.depth + 1) + " · Zug " + record.data.turns;
          detail.textContent = info + " · Stufe " + rank(hero.xp);
        } catch { detail.textContent = "Inkompatibler Eintrag"; }
        text.append(title, detail);
        row.append(text, action(mode === "hero" ? "Auswählen" : "Laden", () => {
          const { data } = parse(record);
          dialog.close();
          if (mode === "hero") setup(data);
          else resume(data);
        }), action("Export", () => download(parse(record))), action("Löschen", () => {
          if (!confirm("„" + record.name + "“ löschen?")) return;
          const latest = list(mode);
          check(JSON.stringify(latest[index]) === JSON.stringify(record));
          latest.splice(index, 1);
          write(latest);
          message("Eintrag gelöscht.");
        }));
        container.append(row);
      }
    }
    function open(kind) {
      mode = kind;
      const isHero = kind === "hero";
      const { player, depth, turns } = current();
      const bonus = stats(player);
      $("archive-title").textContent = isHero ? "Charakterbogen" : "Spielstände";
      $("archive-info").textContent = isHero
        ? roles[player.role].name + " · Stufe " + bonus.level + " · " + player.xp + " EP · +" + bonus.health + " LP · +" + bonus.damage + " Schaden. " + roles[player.role].perk + " Für neue Expeditionen behältst du Erfahrung und Waffen."
        : "Speichere die gesamte Expedition mit Karte und Inventar. Laden ersetzt den automatischen Spielstand.";
      $("record-label").textContent = isHero ? "Charaktername" : "Name des Spielstands";
      $("record-name").value = isHero ? player.name : (player.name.slice(0, 15) + " · E" + (depth + 1) + " · Zug " + turns).slice(0, 32);
      $("store").textContent = isHero ? "Charakter speichern" : "Spiel speichern";
      const iron=current().meta.mode==="iron";
      $("store").disabled=$("download").disabled=iron;
      if(iron)$("archive-info").textContent="Permadeath · Nur die laufende Expedition wird automatisch gespeichert.";
      $("create").hidden = !isHero;
      message("");
      dialog.showModal();
      protect(renderList)();
    }
    $("record").addEventListener("submit", event => {
      event.preventDefault();
      protect(() => {
        const record = snapshot();
        insert(record);
        if (mode === "hero") {
          current().player.name = record.name;
          update();
        }
        message("„" + record.name + "“ gespeichert.");
      })();
    });
    function download(record) {
      const link = document.createElement("a");
      link.download = mode + "-" + record.name.replace(/[^\p{L}\p{N}_-]/gu, "_") + ".json";
      link.href = URL.createObjectURL(new Blob([JSON.stringify(record)], { type: "application/json" }));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
    $("download").addEventListener("click", protect(() => {
      if ($("record").reportValidity()) download(snapshot());
    }));
    $("upload").addEventListener("click", () => $("file").click());
    $("file").addEventListener("change", protect(async () => {
      const file = $("file").files[0];
      $("file").value = "";
      if (!file) return;
      check(file.size <= 1024 * 1024);
      const kind = mode;
      const content = await file.text();
      if (mode !== kind || !dialog.open) return;
      const record = parse(JSON.parse(content));
      insert(record);
      message("„" + record.name + "“ importiert. Wähle den Eintrag unten aus.");
    }));
    $("create").addEventListener("click", () => { dialog.close(); setup(null); });
    $("close-archive").addEventListener("click", () => dialog.close());
    $("characters").addEventListener("click", () => open("hero"));
    $("sheet").addEventListener("click", () => open("hero"));
    $("saves").addEventListener("click", () => open("run"));
    return options;
  }
  window.Characters = { newHero, roles, stats, maxXP, validateRun, archive };
})();
