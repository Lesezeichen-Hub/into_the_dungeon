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
  const { guards, capacity, guardMax, values, boss, modes } = Chronicle;
  const renderer = new Renderer($("view"), $("map"));
  const collection=window.createCollectionView(saveKey+":collection",()=>state,sound,update,g=>adventure.companion(g));
  renderer.onSpot=collection.discover;
  $("bomb-icon").getContext("2d").drawImage(window.DungeonRenderer.bombIcon, 0, 0);
  $("heart-icon").getContext("2d").drawImage(window.DungeonRenderer.heartIcon, 0, 0);
  const settings = $("settings");
  if (/^\/modules\/\d+$/.test(base)) $("hub-link").hidden = false;
  const weaponButtons = new Map();
  const {bossWeapons}=Dungeon;
  let bossPage=false,rackOwner;
  function showRack(bosses){
    bossPage=bosses;
    const count=bossWeapons.filter(id=>state.player.owned.includes(id)).length;
    $("gear-title").textContent=bosses?"Bosswaffen":"Waffen";
    $("rack-label").textContent=bosses?"Arsenal":"Bosse "+count+"/"+bossWeapons.length;
    $("weapon-page").title=bosses?"Zum Arsenal wechseln (W)":"Bosswaffen anzeigen (W)";
    for(const [kind,{button}] of weaponButtons)button.hidden=Boolean(weapons[kind].boss)!==bosses;
  }
  $("weapon-page").onclick=()=>{
    showRack(!bossPage);
    $("view").focus({preventScroll:true});
  };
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
  const flightMs = 320;
  const explosionMs = 680;
  let guardEffect = null;
  let stairTime = -Infinity;
  let entrance=null;
  const skip=$("skip-entrance");

  function finishEntrance(){
    if(!entrance)return;
    entrance.stopSound?.();
    entrance=null;
    skip.hidden=true;
    skip.parentElement.classList.remove("entering");
    lastFrame=-Infinity;
  }
  skip.onclick=()=>{
    finishEntrance();
    $("view").focus({preventScroll:true});
  };
  // Menu buttons can leave the scene. Gameplay buttons must never spend a turn.
  document.addEventListener("click",event=>{
    if(!entrance||event.target.closest("#skip-entrance,.sound-controls"))return;
    if(event.target.closest("button[data-action]")){
      event.preventDefault();
      event.stopPropagation();
    }else if(event.target.closest("button"))finishEntrance();
  },true);
  document.addEventListener("visibilitychange",()=>{
    if(entrance)entrance.last=null;
  });

  const rules = () => profiles[state.profile];
  const floor = () => Chronicle.floorFor(rules(),state);
  const finalFloor = () => !state.meta.secret && (state.meta.mode==="editor" ||
    (state.meta.mode!=="endless" && state.depth+1===rules().floors.length));
  const maxHealth = () => rules().health + stats(state.player).health;
  const paused = () => Boolean(document.querySelector("dialog[open]"));
  const adventure=Expedition.create({current:()=>state,log,sound,damage,strike,healLimit:maxHealth,
    advanceTurn,startFloor,snapCamera,door:Impacts.queue,onLoot:collection.loot,show:tab=>book.open(tab)});
  const book=Codex.create({current:()=>state,adventure,update,log,sound,saveKey,advanceTurn,enemyName:enemy=>enemyName(enemy)});
  const depths=Depths.create({current:()=>state,adventure,damage,log,sound,collection});
  const worlds = {
    gallows: { relic: "Siegel", intro: "Messingstaub fällt wie Schnee. Noch schweigt die Glocke." },
    ink: { relic: "Grubenlicht", intro: "Etwas atmet im Schacht. Deine Fackel brennt für 30 Züge." },
  };
  const world = () => state.profile==="wurzeldom"&&!state.meta.secret
    ? { relic:"Herzsamen",intro:"Sporen schweben zwischen den Pfeilern. Hoch über dir knarrt das Wurzelwerk." }
    : worlds[floor().theme] ?? { relic: "Krone", intro: "Dein Abstieg beginnt. Du hörst Holz knistern." };
  const enemyName = enemy => Depths.label(enemy)+(enemy.gilded?"Gold · ":"")+(enemy.hunter?"Eisenjäger":enemy.march?"Beichtvater der Prozession":DungeonCollection.name(state,enemy));
  const lootName = () => ({ gallows: "Opferaltar", ink: "Knochenhort" })[floor().theme] ?? "Truhe";
  const bossAlive = () => state.level.enemies.some(enemy => boss(enemy.kind) && enemy.hp > 0);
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
    const m=state.meta;
    const seed=state.seed+(m.seal?"-seal"+m.seal:"")+(m.secret?"-under":"");
    state.level = m.mode==="editor"&&!m.secret ? Chronicle.custom(m.map,floor().theme)
      : Chronicle.decorate(state,generate(floor(), seed, state.depth));
    delete m.law;
    m.lure=null;
    Object.assign(state.player, state.level.start, { dir: 0 });
    for(const g of guards(state))Object.assign(g,state.level.start);
    if(m.mode==="arena")adventure.wave();
    Phenomena.prepare(state);
    Milestones.markGold(state);
    Depths.prepare(state);
    snapCamera();
    if (floor().theme === "ink") {
      state.player.light = 30;
      state.player.fuel = 1;
    }
    if (floor().theme === "gallows") {
      state.player.doom ??= 0;
      state.player.omens ??= 2;
    }
    log(state.depth === 0&&!m.secret ? world().intro : `Neue Ebene · ${floor().name}`);
    const recovery = Math.min(rules().rest, maxHealth() - state.player.health);
    if (state.depth && recovery) {
      state.player.health += recovery;
      log(`Bei einer kurzen Rast erholst du dich um ${recovery} Lebenspunkte.`);
    }
    if(state.level.phenomenon)log(Phenomena.all[state.level.phenomenon.kind].join(" · "));
    reveal();
  }

  function startGame(profile, seed, hero = newHero("Runa", "wanderer"),mode="normal",clock=false,map=null,depth=0) {
    hero.build=Chronicle.build(hero.build);
    state = {
      profile, seed, config: JSON.stringify(profiles[profile]), depth, turns: 0, status: "playing", log: [],
      meta:Chronicle.newMeta(mode,clock,seed,map?.tiles??null),
      player: { ...hero, bombs: 3, hearts: 1, owned: [...hero.owned], health: profiles[profile].health + stats(hero).health, gold: 0,
        potions: profiles[profile].potions + Number(hero.role === "wanderer"), weapon: "sword" },
    };
    if(map)state.meta.mapStyle=map.style;
    if(mode==="divine"){
      state.meta.carried=hero.owned.filter(id=>id==="axe"||id==="spear");
      Object.assign(state.player,{owned:Object.keys(weapons),gold:999,bombs:99,potions:99,hearts:99});
    }
    startFloor();
  }

  function gainXP(amount) {
    if(state.status==="dead")return;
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
    finishEntrance();
    stairTime=-Infinity;
    Visions.clear();
    Impacts.clear();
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
    const sight = floor().theme === "ink" && !player.light ? 1 : level.phenomenon?.kind==="night"?2:5;
    for (let distance = 0; distance <= sight; distance++) {
      const x = player.x + dx * distance;
      const y = player.y + dy * distance;
      level.seen[key(x, y)] = true;
      if (!isFloor(level, x, y)||adventure.blocked(x,y)) break;
      if (level.grid[y + dx]?.[x - dy] !== undefined) level.seen[key(x - dy, y + dx)] = true;
      if (level.grid[y - dx]?.[x + dy] !== undefined) level.seen[key(x + dy, y - dx)] = true;
    }
  }

  function damage(amount, message) {
    if (state.status!=="playing"||adventure.divine()) return;
    state.player.health = Math.max(0, state.player.health - amount);
    hurtAt = performance.now();
    sound.play("hurt");
    log(message);
    if (state.player.health === 0) {
      state.status = "dead";
      collection.archive.death(message);
      sound.play("defeat");
      book.bury();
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
    adventure.tick();
    if(state.status==="playing")depths.tick();
    if(state.status!=="playing")return;
    const nearby = distances(level, player.x, player.y, 5);
    const arriving=BossEntrance.find(state,adventure.blocked);
    const lure=state.meta.lure;
    const trail=lure&&distances(level,lure.x,lure.y,10);
    for(const g of guards(state))window.Combat.guardTurn(state, nearby, (enemy, amount, move) => {
      if(move==="roar"){
        sound.play("evolve");
        Visions.effect(g,"attack");
        log(`Dein Elite-Schlachtruf trifft ${enemyName(enemy)} für ${amount} Schaden.`);
        strike(enemy,amount);
        return;
      }
      amount+=(g.mutation==="fang"?3:0)+(adventure.skill(5)?3:0);
      if(g.kind==="rat"||g.kind==="swarm")amount+=2;
      if(g.kind==="skeleton"||g.kind==="faceless")enemy.frozen=1;
      if(g.mutation==="leech")g.hp=Math.min(guardMax(g),g.hp+2);
      if(g.kind==="thief")player.gold++;
      if(g.pet==="head"){enemy.burning=2;sound.play("pet-head");}
      if(g.pet==="chest"){player.gold++;sound.play("pet-chest");}
      Visions.effect(enemy,"blood");
      guardEffect = { start: performance.now(), target: { x: enemy.x, y: enemy.y } };
      sound.play("bite");
      log(`Dein Wachhund beißt zu. ${amount} Schaden.`);
      strike(enemy, amount);
    },g);
    const rivalAction=Combat.skirmishes(state);
    const toxic=level.enemies.filter(e=>e.hp>0&&(e.affix==="rot"||e.strain==="pest"))
      .map(e=>({e,x:e.x,y:e.y}));
    for (const enemy of [...level.enemies]) {
      if(state.status!=="playing")break;
      if (enemy.hp <= 0 || enemy===arriving) continue;
      if (enemy.frozen) {
        if (--enemy.frozen === 0) delete enemy.frozen;
        continue;
      }
      if(depths.shift(enemy,nearby,state.turns%2===0)||adventure.special(enemy,nearby))continue;
      const id=key(enemy.x,enemy.y);
      const paths=trail?.has(id)&&nearby.get(id)!==1?trail:nearby;
      const path = paths.get(id);
      const shade = level.theme === "ink" && enemy.kind === "slime";
      const penitent = level.theme === "gallows" && enemy.kind === "skeleton";
      const guard = guards(state).find(g=>Math.abs(g.x-enemy.x)+Math.abs(g.y-enemy.y)===1);
      const intercepted = Boolean(guard);
      if (intercepted || nearby.get(id)===1) {
        const curse = level.theme === "gallows" ? Math.ceil(player.doom / 3) : 0;
        const power=bestiary[enemy.kind].damage+curse+Number(level.theme==="ink"&&!player.light)
          +(enemy.growth||0)+(state.meta.mode==="endless"?Math.floor(state.depth/2):0);
        const attack=Math.max(1,power-(guard?Number(guard.kind==="sentinel")*2:values(state).armor));
        Visions.effect(enemy,"attack",Math.max(performance.now(),attackEffect?.hitTime??0));
        sound.direction(player,enemy);
        if (penitent && player.doom > 0) {
          enemy.hp = Math.max(enemy.hp,Math.min(bestiary.skeleton.hp+(state.meta.mode==="endless"?state.depth*2:0), enemy.hp + 1));
          log("Der Glockenbüßer regeneriert im Fluch 1 LP.");
        }
        if (intercepted) {
          guard.hp -= attack;
          if (guard.hp <= 0) {
            adventure.dismiss(guard);
            sound.play("wither");
            log(`${enemyName(enemy)} vernichtet deinen Wachhund.`);
          } else {
            log(`Dein Wachhund fängt den Treffer ab. −${attack} LP.`);
          }
          continue;
        }
        if(adventure.divine())continue;
        if(adventure.rand(100)<(values(state).dex-1)*4){log("Ausgewichen!");continue;}
        adventure.onHit(enemy);
        damage(attack, `${enemyName(enemy)} trifft dich für ${attack} Schaden.`);
        if (state.status === "dead") break;
        continue;
      }
      if(Phenomena.move(state,enemy,adventure.blocked))continue;
      const canMove=shade ? !player.light || state.turns % 4 === 0 : state.turns % 2 === 0;
      const rival=rivalAction(enemy,canMove&&!trail?.has(id));
      if(rival?.target){
        const target=rival.target;
        const amount=adventure.clash(enemy,target);
        const start=Math.max(performance.now(),attackEffect?.hitTime??0);
        const hit=Impacts.clash(state,enemy,target,amount,start);
        sound.clash(player,target,(hit-performance.now())/1000);
        const result=target.hp<=0?"tötet":"trifft";
        log(`${enemyName(enemy)} ${result} ${enemyName(target)} · −${amount} LP.`);
      }else if(rival?.step){
        Object.assign(enemy,rival.step);
      }else if (path > 1 && canMove) {
        const step = directions.map(([dx, dy]) => [enemy.x + dx, enemy.y + dy])
          .find(([x, y]) => paths.get(key(x, y)) === path - 1 && !enemyAt(x, y)
            && !adventure.blocked(x,y) && !at(player,x,y) && !guards(state).some(g=>at(g,x,y)));
        if (step) [enemy.x, enemy.y] = step;
      }
    }
    for(const pos of toxic)if(!at(pos.e,pos.x,pos.y))depths.trail(pos.e,pos);
    adventure.finishTurn();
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
    if(adventure.blocked(x,y))return log("Eine Tür blockiert den Weg. Mit E öffnen oder sprengen.");
    if (!isFloor(level, x, y)) {
      log(level.upper||Dungeon.gap(level,x,y)?"Hier endet der Steg.":"Eine Mauer versperrt den Weg.");
      return;
    }
    const enemy = enemyAt(x, y);
    if (enemy) {
      log(`${enemyName(enemy)} blockiert den Weg.`);
      return;
    }
    movement = { x: player.x + .5, y: player.y + .5, angle: player.dir * angleStep, dx, dy, da: 0, start: performance.now() };
    for(const g of guards(state))if(at(g,x,y))Object.assign(g,{x:player.x,y:player.y});
    Object.assign(player, { x, y });
    level.noiseUntil=state.turns+1;
    sound.step(state,floor());
    const trap = level.traps.find(candidate => candidate.active && at(candidate, x, y));
    if (trap) {
      trap.active = false;
      sound.play("trap");
      const loss = Math.max(0,(player.role === "scout" ? Math.ceil(trap.damage / 2) : trap.damage)-(adventure.skill(2)?2:0));
      damage(loss, `Eine Stachelfalle verursacht ${loss} Schaden.`);
    }
    advanceTurn();
  }

  function strike(enemy, amount, weapon="impact", time, critical=false) {
    if(enemy.hp<=0)return;
    // Turn-end damage can be lethal while the triggering swing is still winding up.
    time??=Math.max(performance.now(),attackEffect?.hitTime??0);
    const gold = bestiary[enemy.kind].gold*(enemy.gilded?3:1);
    const name = enemyName(enemy);
    if(enemy.strain==="crystal"&&!enemy.broken&&weapon!=="hand"){
      enemy.broken=true;amount=Math.max(1,amount-6);sound.play("strain-crystal");
    }
    enemy.hp -= amount;
    if(enemy.hp<=0&&enemy.affix==="undying"&&!enemy.revived){
      enemy.hp=Math.ceil((bestiary[enemy.kind].hp+(state.meta.mode==="endless"?state.depth*2:0))/2);
      enemy.revived=true;
      log("Das zweite Herz schlägt!");sound.play("mut-undying");
    }
    if(enemy.iced){
      Visions.effect(enemy,"thaw",time);
      delete enemy.iced;
    }
    const execution=boss(enemy.kind)&&enemy.hp<=0;
    Impacts.strike(enemy,amount,weapon,time,critical,collection.seal);
    if(execution||critical)sound.play(execution?"execution":"critical",Math.max(0,(time-performance.now())/1000));
    if(weapon!=="bomb"||boss(enemy.kind))Impacts.hit(state,enemy,weapon,time,critical);
    if (enemy.hp <= 0) {
      const prize=DungeonCollection.rewards[enemy.kind];
      const fresh=prize&&!state.player.owned.includes(prize);
      collection.slay(state,enemy);
      depths.fallen(enemy);
      state.player.gold += gold;
      const part=Forge.collect(state,enemy);
      log(`${name} besiegt. +${gold} Gold · ${part}`);
      gainXP(boss(enemy.kind) ? 30 : gold + 3);
      adventure.death(enemy);
      if(fresh)log("Bosswaffe freigeschaltet · "+weapons[prize].name+" [W]");
    } else {
      log(`${name} hat noch ${enemy.hp} LP.`);
    }
  }

  function power(kind){
    return stats(state.player).damage+values(state).str-1+(state.meta.blessed?2:0)+
      (weapons[kind].range===1?(adventure.skill(0)?2:0):(adventure.skill(3)?3:0));
  }
  function attack() {
    const w=state.player.weapon;
    state.level.noiseUntil=state.turns+2;
    const front=Expedition.front(state.player);
    const obstacle=adventure.blocked(front.x,front.y);
    if(obstacle){
      Impacts.queue(obstacle,"kick");
      obstacle.type="gate";sound.play("trap");log("Du trittst die Tür ein.");advanceTurn();return;
    }
    const start=performance.now();
    const impact=w==="hand"?.51:.42;
    const time=start+impact*weapons[w].duration;
    let slow=false;
    const result={hits:0,kills:0,moved:0,frozen:false};
    const effect = window.Combat.attack(state, power(w), (e,n)=>{
      result.hits++;
      const mobile=!e.frozen;
      const critical=w!=="hand"&&adventure.rand(100)<8+values(state).luck*2;
      const amount=n+(adventure.skill(1)&&e.hp<bestiary[e.kind].hp?3:0);
      if(critical){slow=true;log("Kritischer Treffer!");}
      strike(e,critical?Math.ceil(amount*1.5):amount,w,time,critical);
      if(e.hp<=0)result.kills++;
      else if(mobile&&w==="eye")result.frozen=true;
    }, log,
      ()=>state.meta.law==="Heilverbot"?state.player.health:maxHealth(),(e,from)=>{
        result.moved++;Impacts.launch(e,from,time);
      });
    result.heal=effect.heal??0;
    collection.action(state,effect,result);
    if(w==="organ")for(let i=0;i<4;i++)Impacts.wall(state.level,state.player,"hole",weapons[w].range);
    adventure.environment(w);
    if(w==="hand"&&effect.targets.length>=5)collection.award("hand");
    if(w==="hand"&&++state.meta.hands%5===0){
      adventure.spawn("god");log("Deine Gebete haben den Falschen Gott geweckt.");
    }
    attackEffect = { ...effect, start, slow, impact, hitTime:time };
    collection.archive.swing(w);
    sound.weapon(w, impact * weapons[w].duration / 1000, effect.targets.length > 0);
    const turns = weapons[effect.kind].turns ?? 1;
    for (let turnIndex = 0; turnIndex < turns; turnIndex++) advanceTurn();
  }

  function bindZombie() {
    const { player } = state;
    if (guards(state).length>=capacity(state)) return log("Dein Gefolge ist voll.");
    if (!player.hearts) return log("Suche ein Zombieherz in der Beute.");
    const target = window.Combat.zombieTarget(state);
    if (!target) return log(floor().theme === "ink" && !player.light
      ? "Ohne Licht bindest du nur Gegner direkt vor dir."
      : "Blicke auf einen Gegner in bis zu vier Feldern Entfernung.");
    const guard=Chronicle.boundGuard(state,target);
    if (!guard) return log("Bosse widerstehen dem Zombieherz.");
    if(target.stolen)adventure.give(target.stolen);
    player.gold+=target.stolenGold??0;
    // Keep the generated slot for save validation, without awarding a kill.
    target.hp = 0;
    delete target.frozen;
    delete target.iced;
    player.hearts--;
    collection.discover(state,target);
    collection.award("hound");
    adventure.companion(guard);
    guardEffect = { start: performance.now() };
    sound.play("bind");
    log(`${enemyName(target)} erhebt sich als dein Wachhund.`);
    advanceTurn();
  }

  function throwBomb() {
    const wall = Expedition.front(state.player, aim.range + 1);
    if (!aim.range && (state.level.upper||Dungeon.gap(state.level,wall.x,wall.y))) {
      log("Kein Boden für den Aufprall.");
      return;
    }
    if (!aim.range && !Chronicle.inside(state.level, wall.x, wall.y)) {
      log("Die Außenmauer hält stand.");
      return;
    }
    thrown = { ...aim, wall, start: performance.now(), impact: null, fragments: [] };
    aim = null;
    sound.play("throw");
  }

  function detonate(now) {
    const { player, level } = state;
    const { area, range, wall } = thrown;
    thrown.impact = now;
    sound.play("bomb");
    level.noiseUntil=state.turns+3;
    player.bombs--;
    if (!range) {
      adventure.drill(wall.x,wall.y);
      return;
    }
    const targets = Combat.blastTargets(level, area);
    Impacts.mark(level,thrown.x,thrown.y,"scorch");
    adventure.environment("bomb",area);
    adventure.drill(wall.x,wall.y);
    const knocked=[];
    let hits = 0;
    for (const enemy of [...level.enemies]) {
      const distance = area.get(key(enemy.x, enemy.y));
      if (enemy.hp <= 0 || distance === undefined) continue;
      strike(enemy, [18, 12, 6][distance],"bomb");
      if(enemy.hp>0)knocked.push(enemy);
      hits++;
    }
    let traps = 0;
    for (const trap of level.traps) {
      if (trap.active && area.has(key(trap.x, trap.y))) {
        trap.active = false;
        traps++;
      }
    }
    Combat.repel(level,player,knocked,thrown,(e,n)=>strike(e,n,"bomb"),guards(state),Impacts.launch);
    const debris=targets.destroyed();
    if(debris.filter(t=>t.debris==="enemy").length>=3)collection.award("bomb");
    thrown.fragments = debris.filter(e=>!boss(e.sprite));
    log(`Explosion · ${hits} Gegner getroffen, ${traps} Fallen zerstört.`);
    if (range <= 2) {
      const loss = range === 1 ? 12 : 6;
      damage(loss, `Die eigene Bombe kostet dich ${loss} LP.`);
    }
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
      if (!level.upper && at(level.exit, x, y)) return { type: "exit" };
    }
    return null;
  }

  function interact() {
    const special=adventure.nearby("wonder")??adventure.nearby("veil");
    if(special){depths.use(special);return;}
    if(onStairs()){
      if(!Chronicle.changeStorey(state))return log("Ein Gegner blockiert den Treppenabsatz.");
      snapCamera();
      stairTime=performance.now();
      sound.step(state,floor());
      log(state.level.upper?"Du steigst zur Galerie hinauf.":"Du kehrst ins Erdgeschoss zurück.");
      advanceTurn();
      return;
    }
    const target = nearbyObject();
    const m=state.meta;
    if(!target){
      for(const type of ["forge","trader","key","door","barricade","secret","rift","bones","corpse","altar","gate"]){
        if(!adventure.nearby(type))continue;
        if(type==="altar"||type==="gate")book.open("field");
        else adventure.useSite(type);
        return;
      }
    }
    if (target?.type === "chest") {
      const chest = target.object;
      chest.open = true;
      Phenomena.wake(state,log,sound);
      if(chest.mimic){
        adventure.spawn("mimic",chest);log("Die Truhe beißt!");sound.play("bite");advanceTurn();return;
      }
      sound.play("loot");
      collection.archive.find(state,"chest",key(chest.x,chest.y));
      if(state.meta.realm==="unborn"){depths.summon(chest,"faceless");sound.play("world-unborn");}
      state.player.gold += chest.gold;
      if (chest.potion) state.player.potions++;
      const loot = [`${chest.gold} Gold`];
      const finds=Object.keys(Chronicle.items).slice(0,16);
      loot.push(adventure.give(finds[adventure.rand(finds.length)]));
      if(adventure.rand(100)<values(state).luck*6)loot.push(adventure.give("leash"));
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
      if(chest.weapon)collection.loot(chest.weapon);
      if (chest.weapon && !weapons[chest.weapon].boss && !state.player.owned.includes(chest.weapon)) {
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
      if(m.mode==="arena")log("Überlebe alle sieben Wellen.");
      else if (bossAlive()) log("Ein Boss versiegelt den Durchgang.");
      else if (m.secret) adventure.portal();
      else if (finalFloor()) {
        state.status = "won";
        sound.play("victory");
        gainXP(30);
        log(`Geborgen · ${world().relic}`);
      } else {
        state.depth++;
        if(m.mode==="endless")m.descent=true;
        sound.play("descent");
        startFloor();
      }
    } else log("Hier gibt es gerade nichts zu benutzen.");
  }

  function heal() {
    const player = state.player;
    if(state.meta.law==="Heilverbot")return log("Heilung ist verboten.");
    if (!player.potions) {
      log("Du hast keine Heiltränke mehr.");
      return;
    }
    const bonus=values(state).will-1+(adventure.skill(4)?2:0);
    const amount = Math.min(rules().heal+bonus, maxHealth() - player.health);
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
    if (paused()||entrance) return;
    sound.start();
    if (action === "map") {
      mapOpen = !mapOpen;
      $("map-content").hidden = !mapOpen;
      $("map-toggle").setAttribute("aria-expanded", String(mapOpen));
      return;
    }
    if (state.status !== "playing" || thrown) return;
    attackEffect = null;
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
        if (state.player.weapon !== action) sound.play("equip", 0, {equip:action});
        state.player.weapon = action;
        if(Boolean(weapons[action].boss)!==bossPage)showRack(!bossPage);
    }
    reveal();
    update();
  }

  function damageText(kind, bonus) {
    const hits=kind==="wheel"?(Forge.active(state,kind)?"3 × ":"2 × "):"";
    const extra=["longbow","labrys","fang","gorgon","club"].includes(kind)?"+":"";
    return `${hits}${weapons[kind].damage + bonus}${extra} Schaden`;
  }

  function onStairs(){
    return state.level.stairs?.some(t=>at(t,state.player.x,state.player.y));
  }
  function update() {
    const { player, status, depth, seed } = state;
    collection.check(state);
    if(rackOwner!==player){
      rackOwner=player;
      bossPage=Boolean(weapons[player.weapon].boss);
    }
    showRack(bossPage);
    const m=state.meta;
    if(adventure.divine())Object.assign(player,{bombs:99,potions:99,hearts:99});
    const leader=state.level.enemies.find(e=>e.hp>0&&boss(e.kind));
    let activeFloor=floor();
    // Keep an older endless save's actual building when the tour gains new sites.
    if(m.mode==="endless"&&m.descent&&!m.secret&&depth&&state.level.architecture!==activeFloor.architecture){
      const site=Dungeon.sections.find(t=>t?.architecture&&t.architecture===state.level.architecture);
      activeFloor={...activeFloor,architecture:site?.architecture,name:site?.name??"Irrgarten der Verlorenen"};
    }
    const theme = activeFloor.theme;
    const events=[m.clock&&"Plagen "+m.curses.length+"/7",m.law,m.egg&&"Schlupf in "+m.egg].filter(Boolean);
    $("chronicle").hidden=!events.length;
    $("chronicle").textContent=events.join(" · ");
    $("pack").firstChild.textContent="Inventar"+(stats(player).level-1>player.build.skills.length&&player.build.skills.length<6?" ✦ ":" ");
    const bonus = stats(player);
    if (document.body.dataset.theme !== theme) {
      document.body.dataset.theme = theme;
      drawEmblem($("sigil"), theme);
    }
    if(!state.level.sections && m.mode!=="arena" && activeFloor.variety!==false) {
      const seed=m.mode==="editor"&&!m.secret ? JSON.stringify(m.map) : JSON.stringify([state.seed,depth]);
      window.Dungeon.divideLevel(state.level,activeFloor,seed);
    }
    const region=state.level.sections?.[player.y][player.x];
    const section=window.Dungeon.sections[region]??window.Dungeon.entrance(activeFloor);
    sound.scene(state,activeFloor,maxHealth());
    $("subtitle").textContent = rules().name+" · "+modes[m.mode][0]+(region!==undefined?" · "+section.name:"")+(state.level.upper?" · Galerie":"");
    $("hero-name").textContent = player.name+(collection.archive.title?" · "+collection.archive.title:"");
    $("hero-title").textContent = `${roles[player.role].name} · Stufe ${bonus.level}`;
    drawPortrait($("portrait"), player.role, theme,collection.mask);
    Visions.portrait($("portrait"),player.health/maxHealth());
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
    $("region").textContent = activeFloor.name;
    const phenomenon=Phenomena.all[state.level.phenomenon?.kind];
    $("phenomenon").hidden=!phenomenon;
    if(phenomenon){
      $("phenomenon").textContent="✦ "+phenomenon[0]+" · U";
      $("phenomenon").title=phenomenon[1];
      $("phenomenon").disabled=Boolean(thrown);
    }
    $("depth").textContent = m.mode==="arena"?"WELLE "+m.wave+"/7":m.secret?"GEHEIME EBENE":
      "EBENE "+(depth+1)+" / "+(m.mode==="endless"?"∞":m.mode==="editor"?1:rules().floors.length);
    $("health").textContent = `${player.health} / ${maxHealth()}`;
    $("health-bar").max = maxHealth();
    $("health-bar").value = player.health;
    $("gold").textContent = player.gold;
    $("bombs").textContent = player.bombs;
    for (const id of ["pack","crew","field","chronicle","smith","collection-open"]) $(id).disabled = Boolean(thrown);
    $("smith").classList.toggle("at-forge",Forge.available(state));
    $("bomb-action").textContent = thrown ? "Wurf …" : aim ? "Werfen" : "Bomben";
    $("bomb").setAttribute("aria-pressed", String(Boolean(aim)));
    $("bomb").disabled = status !== "playing" || !player.bombs || Boolean(thrown);
    $("bomb").title = aim ? "Bombe werfen (B oder Leertaste)" : "Bombe anvisieren (B)";
    $("aim-controls").hidden = !aim;
    $("attack-label").textContent = aim ? "Bombe werfen" : "Angreifen";
    document.querySelector(".touch-controls [data-action=attack]").textContent = aim ? "Werfen" : "Angriff";
    $("potions").textContent = player.potions;
    const guard = player.guard;
    const zombie = window.Combat.zombieTarget(state);
    const full=guards(state).length>=capacity(state);
    const canBind = !full && player.hearts && zombie && !boss(zombie.kind);
    $("hearts").textContent = player.hearts;
    $("zombie").disabled = status !== "playing" || !player.hearts || full;
    $("zombie").classList.toggle("ready", Boolean(canBind && !aim));
    $("zombie").title = full ? "Dein Gefolge ist voll."
      : "Z · Bis zu vier Felder. Elitegegner behalten ihren Rang. Bosse widerstehen der Bindung.";
    $("guard-status").hidden = !guard;
    $("guard-key").hidden = !guard;
    if (guard) $("guard-status").textContent = guards(state).map(g=>(g.name?Depths.label(g)+g.name:enemyName(g))+" · "+g.hp+"/"+guardMax(g)+" LP").join("  |  ");
    $("compass").textContent = compass[player.dir];
    $("view").setAttribute("aria-label", `Egoansicht: ${floor().name}. Blickrichtung ${["Norden", "Osten", "Süden", "Westen"][player.dir]}.`);
    $("objective").textContent = m.mode==="arena"?"Überlebe Welle "+m.wave+" von 7.":leader?"Besiege "+enemyName(leader)+".":
      m.secret?"Finde den Rückweg.":finalFloor()?world().relic+" am Durchgang bergen.":"Finde den Abstieg zur nächsten Ebene.";
    $("seed-display").textContent = `${rules().name} · Seed ${seed}`;
    const journal = $("log");
    const entries = Array.from(journal.children, child => child.textContent);
    if (entries.length !== state.log.length || entries.some((entry, index) => entry !== state.log[index])) {
      journal.replaceChildren(...state.log.map(entry => {
        const li = document.createElement("li");
        li.textContent = entry;
        return li;
      }));
      journal.scrollTop=journal.scrollHeight;
    }
    for (const [kind, { button, description }] of weaponButtons) {
      const owned = player.owned.includes(kind);
      const forged=Forge.active(state,kind);
      button.classList.toggle("forged",forged);
      const mod=Forge.recipes[kind];
      button.style.setProperty("--rune",mod.color);
      button.title=button.dataset.baseTitle+(forged?" · "+mod.name+" · "+mod.detail:"");
      button.disabled = !owned || status !== "playing";
      button.classList.toggle("boss-locked",!owned&&Boolean(weapons[kind].boss));
      button.setAttribute("aria-pressed", String(player.weapon === kind));
      if (!owned&&weapons[kind].boss){
        const name=bestiary[weapons[kind].boss].name;
        description.textContent="☠ "+name;
        button.title="Besiege "+name+" · "+button.dataset.baseTitle;
      }else if (!owned) description.textContent = "Noch verborgen";
      else if (kind === "hand") description.textContent = "Ganzer Raum";
      else description.textContent = damageText(kind, power(kind));
    }
    const weapon = weapons[player.weapon];
    const damageLabel = weapon.damage ? damageText(player.weapon, power(player.weapon)) : "Ganzer Raum";
    $("weapon-info").textContent = `${weapon.name} · ${damageLabel}`;
    const mod=Forge.active(state,player.weapon)&&Forge.recipes[player.weapon];
    $("weapon-effect").textContent = mod?mod.name+" · "+mod.detail:weapon.detail;
    const target = nearbyObject();
    const exitPrompt = m.mode==="arena"?"Arena · Kein Ausgang":m.secret?"E · Zurück":finalFloor() ? `E · ${world().relic} bergen` : "E · Zur nächsten Ebene";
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
    const site=Object.keys(Chronicle.features).find(type=>adventure.nearby(type)&&type!=="blood");
    const inSight=state.level.enemies.find(e=>e.hp>0&&Expedition.facing(state.level,player,e)
      && Math.hypot(player.x-e.x,player.y-e.y)<5&&(theme!=="ink"||player.light||Math.hypot(player.x-e.x,player.y-e.y)<1.7));
    if(inSight&&!enemy&&!target&&!aim)$("prompt").textContent=enemyName(inSight)+" · "+inSight.hp+" LP";
    if(inSight?.iced&&!aim&&!target&&player.weapon!=="hand")$("prompt").textContent=enemyName(inSight)+" · Erwacht in "+(inSight.iced===1?"1 Zug":inSight.iced+" Zügen");
    if(!target&&!enemy&&site&&!aim)$("prompt").textContent=Chronicle.features[site]+" · U Umgebung";
    if(!target&&site==="door"&&!aim)$("prompt").textContent="E · Aufschließen oder mit Angriff aufbrechen";
    if (canBind && !aim && status === "playing") {
      const prompt = $("prompt");
      const label = enemy === zombie && targets.length === 1 && player.weapon !== "hand"
        ? "Z · Binden" : `Z · ${enemyName(zombie)} binden`;
      prompt.textContent += (prompt.textContent ? " · " : "") + label;
    }
    const trial=Milestones.trial(state);
    if(trial)$("objective").textContent=trial.name+" · "+trial.goal;
    if(state.level.upper)$("objective").textContent="Galerie · Goldene Treppe betreten und E drücken.";
    const next=Expedition.front(player);
    if(Dungeon.blade(state.level,next.x,next.y)&&!aim&&!enemy&&!target)
      $("prompt").textContent=state.turns%2?"Pendelklinge · Nächster Zug gefährlich":"Pendelklinge · Nächster Zug frei";
    if(onStairs())$("prompt").textContent=state.level.upper?"E · Treppe hinunter":"E · Zur Galerie hinauf";
    if(!enemy&&!target&&!onStairs()&&Forge.nearby(state))$("prompt").textContent="E · Dämonische Schmiede";
    if (aim) {
      const risk = aim.range <= 2 ? ` · Gefahr −${aim.range === 1 ? 12 : 6} LP` : "";
      $("prompt").textContent = aim.range
        ? `Wurfweite ${aim.range} · Radius 2${risk} · B werfen`
        : state.level.upper||Dungeon.gap(state.level,next.x,next.y)?"Kein Boden · Wurfrichtung ändern":"Mauer im Weg · B sprengt Innenwände";
    }
    const special=adventure.nearby("wonder")??adventure.nearby("veil");
    if(!aim&&special)$("prompt").textContent="E · "+Depths.title(special);
    if (thrown) $("prompt").textContent = "";
    const threat=state.level.enemies.find(e=>e.hp>0&&e.aimAt&&at(e.aimAt,player.x,player.y));
    if(threat&&!thrown){
      const warning=threat.kind==="medusa"?(Expedition.facing(state.level,player,threat)?"Wegdrehen oder ausweichen!":"Blick abgewandt"):"Feld verlassen!";
      $("prompt").textContent=Myths.all[threat.kind].move+" · "+warning;
    }
    $("prompt").classList.toggle("threat",Boolean(threat&&!thrown));
    const showEnding = status !== "playing" && !thrown;
    const openingEnding = showEnding && $("ending").hidden;
    $("ending").hidden = !showEnding;
    $("ending-title").textContent = status === "won" ? `${world().relic} geborgen` : "Dein Abstieg endet hier";
    if(status==="won"&&m.mode==="arena")$("ending-title").textContent="Arena bezwungen";
    $("ending-text").textContent = status === "won"
      ? `${rules().name} ist bezwungen. Du hast ${player.gold} Gold geborgen.`
      : `Du bist auf Ebene ${depth + 1} gefallen und hast ${player.gold} Gold gefunden.`;
    const finale=Milestones.ending(state);
    if(finale){
      const [name,story]=Milestones.endings[finale];
      $("ending-title").textContent=name;
      $("ending-text").textContent=story+" · "+player.gold+" Gold"+
        (trial?(trial.test(state)?" · Wochenmedaille errungen":" · Wochenziel verfehlt"):"");
    }
    if (openingEnding) $("restart").focus({ preventScroll: true });
    renderer.floor = activeFloor;
    renderer.drawMap(state, aim, area);
    if(!entrance&&!thrown&&!aim&&status==="playing"){
      const enemy=BossEntrance.find(state,adventure.blocked);
      if(enemy){
        enemy.announced=true;
        const id=DungeonCollection.identify(state,enemy);
        entrance={enemy,t:0,last:null,name:DungeonCollection.name(state,enemy),
          label:Depths.label(enemy)+DungeonCollection.entries[id].name};
        skip.hidden=false;
        skip.parentElement.classList.add("entering");
      }
    }
    save();
  }

  function animate(now) {
    requestAnimationFrame(animate);
    if (paused() || (state.status !== "playing" && !thrown && !attackEffect)) return;
    if (attackEffect) {
      const progress=Math.max(0, now - attackEffect.start) / weapons[attackEffect.kind].duration;
      attackEffect.progress=attackEffect.slow&&progress>attackEffect.impact
        ? attackEffect.impact+(progress-attackEffect.impact)*.54 : progress;
      if (attackEffect.progress >= 1) attackEffect = null;
    }
    const hurt = Math.max(0, 1 - (now - hurtAt) / 270);
    if (guardEffect && now - guardEffect.start >= 540) guardEffect = null;
    if (now - lastFrame < (entrance || movement || attackEffect || guardEffect || hurt || thrown || Impacts.active() || now-stairTime<500 ? 16 : 83)) return;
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
    if (thrown && thrown.impact === null && now - thrown.start >= flightMs) {
      detonate(now);
      advanceTurn();
      reveal();
      update();
    }
    if (thrown && thrown.impact !== null && now - thrown.impact >= explosionMs) {
      thrown = null;
      update();
    }
    const throwing = thrown && {
      range: Math.max(1, thrown.range),
      flight: Math.max(0, (now - thrown.start) / flightMs),
      blast: thrown.impact === null ? null : (now - thrown.impact) / explosionMs,
      fragments: thrown.fragments,
    };
    const stair=Math.min(1,Math.max(0,(now-stairTime)/460));
    if(entrance&&!movement&&!attackEffect&&stair===1&&!document.hidden){
      if(!entrance.started){
        entrance.started=true;
        collection.discover(state,entrance.enemy);
        entrance.stopSound=sound.entrance(entrance.enemy);
      }
      entrance.t+=Math.max(0,now-(entrance.last??now))/BossEntrance.duration;
      entrance.last=now;
      if(entrance.t>=1)finishEntrance();
    }
    renderer.draw(state, camera, now, { attack: attackEffect, hurt, aim, throwing, guardEffect,stair,entrance });
  }

  for (const [index, [kind, weapon]] of Object.entries(weapons).entries()) {
    const button = document.createElement("button");
    button.className = "weapon";
    button.type = "button";
    button.dataset.action = kind;
    const hotkey = weapon.boss?String(bossWeapons.indexOf(kind)+1):"1234567890qr"[index];
    if(!weapon.boss)keypad.set(hotkey, kind);
    button.dataset.baseTitle = `${weapon.name} (${hotkey.toUpperCase()}) · ${weapon.detail}`;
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
    const domain=$("domain");
    const choose=$("mode").value==="divine"&&profile.floors.every(f=>f.sanctum);
    domain.labels[0].hidden=domain.hidden=domain.disabled=!choose;
    if(choose)domain.replaceChildren(...profile.floors.map((f,i)=>new Option(f.name,i)));
    $("profile-description").textContent = profile.description;
    const theme = profile.floors[0].theme;
    settings.dataset.theme = theme;
    drawEmblem($("preview"), theme);
  };
  $("profile").addEventListener("change", describeProfile);
  $("mode").addEventListener("change", describeProfile);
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
    $("mode").value="normal";$("clock").checked=false;
    book.modeChanged();
    if(state.meta.mode==="iron"&&selected===state.player)selected=null;
    let active = selected === state.player ? 0 : -1;
    if (selected && selected !== state.player) {
      active = candidates.findIndex((entry, index) => index > 0 && JSON.stringify(entry) === JSON.stringify(selected));
      if (active < 0) active = candidates.push(selected) - 1;
    }
    $("party").replaceChildren(new Option("Neuen Charakter erstellen", "new"));
    candidates.forEach((hero, index) => {
      if(state.meta.mode==="iron"&&index===0)return;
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
    renderer.draw(state, camera, performance.now(), { hurt: 0,entrance });
    if (state.status === "playing") $("view").focus({ preventScroll: true });
  }
  const savedHeroes = archive({ key: saveKey, profiles, current: () => state, resume, setup: openSettings, update });
  $("phenomenon").onclick=()=>{
    $("view").focus({preventScroll:true});
    book.open("field");
  };
  for (const [id, inspiration] of [["vesper","MÖRK BORG"], ["schacht","Shadowdark"], ["wurzeldom",null],["nachtlande",null],["tiefen",null],["sagen",null],["abgruende",null]]) {
    const profile = profiles[id];
    if (!profile) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.theme = profile.floors[0].theme;
    const icon = document.createElement("canvas");
    icon.width = icon.height = 48;
    icon.setAttribute("aria-hidden", "true");
    if(id==="abgruende")icon.getContext("2d").drawImage(Architecture.sprites.astrolabe,0,0,48,48);
    else if(id==="sagen")icon.getContext("2d").drawImage(DungeonRenderer.sprites.oracle,0,0,48,48);
    else drawEmblem(icon, button.dataset.theme);
    const label = document.createElement("span");
    label.textContent = profile.name;
    const caption = document.createElement("small");
    caption.textContent = inspiration ? "Inspiriert von " + inspiration : id==="sagen"?"Acht mythische Bosse":id==="tiefen"?"Sieben lebendige Gewölbe":id==="nachtlande"?"Zehn Bauwerke und Galerien":"Pilze, Wurzeln und hohe Hallen";
    if(id==="abgruende")caption.textContent="Zehn Orte, zehn Flüche";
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
    const hero = selected ? { name: selected.name, role: selected.role, xp: selected.xp, owned: selected.owned,build:selected.build }
      : newHero($("new-name").value.trim(), $("vocation").value);
    const mode=$("mode").value;
    if(selected===state.player&&state.meta.mode==="divine"&&state.meta.carried){
      // Only carry real finds when continuing with the active divine character.
      hero.owned=hero.owned.filter(id=>(id!=="axe"&&id!=="spear")||state.meta.carried.includes(id));
    }
    const map=mode==="editor"?book.map():null;
    if(mode==="editor"&&!map)return;
    const week=mode==="weekly"?Milestones.week():null;
    const seed=mode==="daily"?new Date().toISOString().slice(0,10):week?.seed??($("seed").value.trim()||randomSeed());
    startGame(week?.profile??$("profile").value,seed,hero,mode,$("clock").checked,map,
      $("domain").disabled?0:Number($("domain").value));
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
    if (event.target.matches(".mixer input") && event.key.startsWith("Arrow")) return;
    if(entrance){
      if(event.key==="Escape"&&!event.repeat)skip.click();
      if(event.key!=="Tab"&&event.key!=="Enter")event.preventDefault();
      return;
    }
    if(event.key.toLowerCase()==="w"){
      event.preventDefault();
      if(!event.repeat)$("weapon-page").click();
      return;
    }
    if(event.key.toLowerCase()==="k"){
      event.preventDefault();
      if(!event.repeat&&!thrown)collection.open();
      return;
    }
    const tab={i:"pack",g:"crew",u:"field",s:"forge"}[event.key.toLowerCase()];
    if(tab){event.preventDefault();if(!thrown)book.open(tab);return;}
    if(event.key.toLowerCase()==="l"&&state.status==="playing"&&!event.repeat&&!thrown){
      event.preventDefault();sound.start();adventure.noise();update();return;
    }
    const action = bossPage&&/^[1-8]$/.test(event.key)?bossWeapons[Number(event.key)-1]:
      keypad.get(event.key.toLowerCase()) ?? keypad.get(event.key);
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
  renderer.draw(state, camera, performance.now(), { hurt: 0,entrance });
  requestAnimationFrame(animate);
})();
