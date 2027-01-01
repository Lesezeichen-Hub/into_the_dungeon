(() => {
  "use strict";
  const { directions, weapons, bestiary, isFloor, distances, key, at } = window.Dungeon;
  const clear=(l,x,y)=>isFloor(l,x,y)&&!l.props?.some(t=>at(t,x,y)&&["door","barricade"].includes(t.type));
  const factions={
    "Wächter":["skeleton","sentinel","confessor","digger"],
    "Brut":["rat","slime","swarm","eater","mimic"],
    "Verstoßene":["faceless","thief","twin"]
  };
  const faction=new Map(Object.entries(factions).flatMap(([name,kinds])=>kinds.map(id=>[id,name])));

  // Only the active neighbourhood fights. Recheck occupancy after each actor moves.
  function skirmishes(state){
    const {level,player}=state;
    const local=distances(level,player.x,player.y,6,clear);
    const awake=e=>e.hp>0&&!e.frozen&&!e.iced&&faction.has(e.kind);
    return function rivalAction(enemy,canMove){
      const id=key(enemy.x,enemy.y);
      if(!awake(enemy)||!local.has(id)||local.get(id)<=1)return;
      const guards=Chronicle.guards(state);
      if(guards.some(g=>Math.abs(g.x-enemy.x)+Math.abs(g.y-enemy.y)===1))return;
      const occupied=new Map();
      for(const e of level.enemies)if(e.hp>0)occupied.set(key(e.x,e.y),e);
      for(const g of guards)occupied.set(key(g.x,g.y),g);
      occupied.set(key(player.x,player.y),player);
      // Take the shortest free route, but never divert a monster following a lure.
      const range=canMove?Math.min(3,local.get(id)-1):1;
      const queue=[{x:enemy.x,y:enemy.y,d:0}],seen=new Set([id]);
      for(let i=0;i<queue.length;i++){
        const {x,y,d,step}=queue[i];
        for(const [dx,dy] of directions){
          const a=x+dx,b=y+dy,k=key(a,b);
          if(seen.has(k)||!local.has(k))continue;
          seen.add(k);
          const target=occupied.get(k);
          if(target){
            if(target!==player&&!guards.includes(target)&&awake(target)&&faction.get(target.kind)!==faction.get(enemy.kind)){
              return step?{step}:{target};
            }
          }else if(d+1<range)queue.push({x:a,y:b,d:d+1,step:step??{x:a,y:b}});
        }
      }
    };
  }

  function zombieTarget({ level, player }) {
    const [dx, dy] = directions[player.dir];
    const range = level.theme === "ink" && !player.light ? 1 : 4;
    for (let step = 1; step <= range; step++) {
      const x = player.x + dx * step, y = player.y + dy * step;
      if (!clear(level, x, y)) break;
      const enemy = level.enemies.find(e => e.hp > 0 && at(e, x, y));
      if (enemy) return enemy;
    }
  }

  function guardTurn({ level, player, turns }, nearby, attack, guard=player.guard) {
    if (!guard) return;
    const enemies = level.enemies.filter(e => e.hp > 0);
    const fromGuard = distances(level, guard.x, guard.y, 9, clear);
    const range = e => fromGuard.get(key(e.x, e.y)) ?? Infinity;
    const target = enemies.filter(e => range(e) === 1 || Depths.canRoar(guard,turns,range(e)) || nearby.get(key(e.x, e.y)) <= (guard.order==="hunt"?6:3))
      .sort((a, b) => range(a) - range(b))[0];
    if(target&&Depths.canRoar(guard,turns,range(target))){
      attack(target,3,"roar");
      return;
    }
    if (target && (range(target) === 1 || (guard.kind==="slime" && range(target)===2))) {
      const trained=(guard.rank??0)-(guard.victories??0);
      const strength=(guard.growth??0)+Math.floor((guard.boundDepth??0)/2);
      attack(target, bestiary[guard.kind].damage + 2 + strength + trained,"bite");
      return;
    }
    if (guard.order==="stay") return;
    // Sharing the hero's tile lets the guard pass through single-file corridors.
    const steps = directions.map(([dx, dy]) => [guard.x + dx, guard.y + dy])
      .filter(([x, y]) => clear(level, x, y) && !enemies.some(e => at(e, x, y)));
    const closer = paths => steps.find(([x, y]) =>
      paths.get(key(x, y)) === paths.get(key(guard.x, guard.y)) - 1);
    const home = fromGuard.get(key(player.x, player.y));
    let step;
    if (guard.order==="scout" && home<=5) {
      const unseen=Array.from(fromGuard.keys()).find(id=>!level.seen[id] && nearby.has(id));
      if(unseen)step=closer(distances(level,...unseen.split(",").map(Number),9));
    }
    if (!step && target && home <= (guard.order==="hunt"?6:3) && range(target) <= 9) {
      step = closer(distances(level, target.x, target.y, 9));
    }
    if (!step && home !== 0 && home !== 1) {
      step = closer(home <= 5 ? nearby : distances(level, player.x, player.y));
    }
    if (step) [guard.x, guard.y] = step;
    if(guard.order==="scout")for(const id of distances(level,guard.x,guard.y,2).keys())level.seen[id]=true;
  }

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

  function targeting(state) {
    const { level, player }=state;
    const kind = player.weapon;
    const weapon = weapons[kind];
    const forged=Forge.active(state,kind);
    const living = level.enemies.filter(enemy => enemy.hp > 0);
    const [dx, dy] = directions[player.dir];
    const within = area => living.filter(enemy => area.has(key(enemy.x, enemy.y)));
    if (kind === "hand") {
      const area = roomArea(level, player);
      return { area, targets: within(area) };
    }
    if (kind === "bell") {
      const area = distances(level, player.x, player.y, forged?3:weapon.range);
      return { targets: within(area) };
    }
    const targets = [];
    if(kind==="tendrils"){
      const area=distances(level,player.x,player.y,forged?6:weapon.range,clear);
      const distance=e=>area.get(key(e.x,e.y));
      return {targets:within(area).sort((a,b)=>distance(a)-distance(b)).slice(0,forged?5:3)};
    }
    if(kind==="chain"){
      for(const side of [0,-1,1]){
        const x=player.x-dy*side,y=player.y+dx*side;
        if(side&&!clear(level,x,y))continue;
        for(let i=1;i<=(forged?4:weapon.range);i++){
          if(!clear(level,x+dx*i,y+dy*i))break;
          const hit=living.find(e=>at(e,x+dx*i,y+dy*i));
          if(hit)targets.push(hit);
        }
      }
      return {targets};
    }
    const throwing=forged&&kind==="axe";
    const range=throwing?4:forged&&kind==="labrys"?6:weapon.range;
    for (let step = 1; step <= range; step++) {
      const x = player.x + dx * step, y = player.y + dy * step;
      if (!clear(level, x, y)) break;
      const center = living.find(enemy => at(enemy, x, y));
      if (center) targets.push(center);
      if (kind === "maw" && step > 1) {
        for (const side of [-1, 1]) {
          const adjacent = living.find(enemy => at(enemy, x - side * dy, y + side * dx));
          if (adjacent) targets.push(adjacent);
        }
      }
      if(center&&forged&&(kind==="eye"||kind==="longbow")){
        if(targets.length===2)break;
      }else if (center && !throwing && !["spear", "wheel", "maw","labrys"].includes(kind)) break;
    }
    if(kind==="sabbath"&&targets.length){
      const [hit]=targets;
      const area=distances(level,hit.x,hit.y,forged?2:1,clear);
      targets.push(...within(area).filter(e=>e!==hit));
    }
    const line=throwing?[...targets]:[];
    if (kind === "axe") {
      for (const side of [-1, 1]) {
        const enemy = living.find(e => at(e, player.x - dy * side, player.y + dx * side));
        if (enemy) targets.push(enemy);
      }
    }
    if (kind === "storm"||kind==="eye"&&forged) {
      const limit=kind==="eye"?2:forged?6:4;
      while (targets.length && targets.length < limit) {
        const last = targets.at(-1);
        const area = distances(level, last.x, last.y, kind==="storm"&&forged?3:2);
        const next = within(area).filter(enemy => !targets.includes(enemy))
          .sort((a,b) => area.get(key(a.x,a.y)) - area.get(key(b.x,b.y)))[0];
        if (!next) break;
        targets.push(next);
      }
    }
    const splash=forged&&targets.length&&["hook","spear"].includes(kind)
      ? within(distances(level,targets[0].x,targets[0].y,1)) : [];
    return {targets,line,splash};
  }

  function repel(level, player, targets, origin, strike, guards, launch, collision=4) {
    const distance = enemy => Math.abs(enemy.x - origin.x) + Math.abs(enemy.y - origin.y);
    // Move the outer ring first so a nearer target can take its place.
    for (const enemy of [...targets].sort((a,b) => distance(b) - distance(a))) {
      if (enemy.hp <= 0) continue;
      if (!distance(enemy)) continue;
      const dx=enemy.x-origin.x,dy=enemy.y-origin.y;
      const horizontal=Math.abs(dx)>=Math.abs(dy);
      const vx=horizontal?Math.sign(dx):0,vy=horizontal?0:Math.sign(dy);
      const start={x:enemy.x,y:enemy.y};
      for(let step=0;step<2;step++){
        const x=enemy.x+vx,y=enemy.y+vy;
        if(!clear(level,x,y)){
          strike(enemy,collision);
          break;
        }
        if(at(player,x,y)||guards.some(g=>at(g,x,y))||level.enemies.some(e=>e.hp>0&&at(e,x,y)))break;
        Object.assign(enemy,{x,y});
        if(level.traps.some(t=>t.active&&at(t,x,y)))break;
      }
      if(enemy.hp>0&&!at(enemy,start.x,start.y))launch?.(enemy,start);
    }
  }

  function attack(state, bonus, strike, log, maxHealth, launch) {
    const { level, player } = state;
    const kind = player.weapon;
    const weapon = weapons[kind];
    const forged=Forge.active(state,kind);
    const {targets,area,line=[],splash=[]}=targeting(state);
    const effect = { kind, forged, direct:targets.length, enemies: level.enemies.filter(e => e.hp > 0).map(e => ({ ...e })),
      targets: [...new Set([...targets,...splash])].map(enemy => ({ ...enemy })) };
    if(forged&&kind==="hand")level.rain={cells:[...area],turns:3};
    if (!targets.length) {
      log(level.rain&&kind==="hand"?"Feuer regnet in den Raum.":"Dein Angriff geht ins Leere.");
      return effect;
    }
    const splashDamage=kind==="hook"?6:8;
    for(const enemy of splash)if(!targets.includes(enemy))strike(enemy,splashDamage);
    for (const [index,enemy] of targets.entries()) {
      if(enemy.hp<=0)continue;
      let amount = kind === "hand" ? enemy.hp : weapon.damage + bonus+(splash.includes(enemy)?splashDamage:0);
      if(kind==="longbow")amount+=2*(Math.abs(enemy.x-player.x)+Math.abs(enemy.y-player.y)-1);
      if(kind==="labrys")amount+=index*(forged?8:5);
      if(kind==="gorgon"&&enemy.frozen)amount+=forged?24:12;
      if(kind==="fang"){
        const full=bestiary[enemy.kind].hp+(enemy.variant?2:0)+(state.meta.mode==="endless"?state.depth*2:0);
        if(enemy.hp<full)amount*=2;
      }
      const drained = Math.min(amount, enemy.hp, forged?10:6);
      strike(enemy, amount);
      if(kind==="chain"&&enemy.hp<=0){
        const extra=forged?12:6;
        player.gold+=extra;
        log(`Die Kette kassiert. +${extra} Gold.`);
      }
      if(kind==="fang"&&enemy.hp<=0){
        const heal=Math.max(0,Math.min(forged?8:4,maxHealth()-player.health));
        effect.heal=heal;
        player.health+=heal;
        if(heal)log(`Fenrir stillt seinen Hunger. +${heal} LP.`);
      }
      if (kind === "chalice") {
        const recovery = Math.min(drained, maxHealth() - player.health);
        effect.heal=recovery;
        player.health += recovery;
        if (recovery) log(`Der Kelch füllt sich. +${recovery} LP.`);
        if(forged&&state.meta.law!=="Heilverbot")for(const g of Chronicle.guards(state)){
          g.hp=Math.min(Chronicle.guardMax(g),g.hp+Math.min(5,drained));
        }
      }
      if (enemy.hp <= 0) continue;
      if(kind==="club"&&forged)enemy.frozen=Math.max(enemy.frozen||0,1);
      if(kind==="gorgon"){
        if(enemy.frozen)delete enemy.frozen;
        else enemy.frozen=2;
      }
      if(kind==="fang"&&forged)enemy.bleeding=3;
      if(kind==="sabbath")enemy.burning=Math.max(enemy.burning||0,2);
      if(kind==="tendrils"&&enemy.aimAt){
        delete enemy.aimAt;
        enemy.cooldown=2;
        log("Die Fangarme unterbrechen den Bossangriff.");
      }
      const ailment=forged&&Forge.ailments[kind];
      if(ailment)enemy[ailment.status]=ailment.turns;
      if (kind === "wheel"){
        strike(enemy,amount);
        if(forged&&enemy.hp>0)strike(enemy,amount);
      }
      if (kind === "eye") enemy.frozen = 3;
      if (kind === "hook") {
        const [dx, dy] = directions[player.dir];
        Object.assign(enemy, { x: player.x + dx, y: player.y + dy, frozen: enemy.frozen || 1 });
        if (player.guard && at(player.guard, enemy.x, enemy.y)) {
          Object.assign(player.guard, { x: player.x, y: player.y });
        }
      }
    }
    for(const e of line.reverse())if(e.hp>0)strike(e,Math.ceil((weapon.damage+bonus)/2));
    if (kind === "bell") repel(level, player, targets, player, strike, Chronicle.guards(state),launch,forged?14:4);
    if (kind === "club") repel(level,player,targets,player,strike,Chronicle.guards(state),launch,forged?16:8);
    if (kind === "hand") log(`Das Urteil fällt. ${targets.length} Gegner ausgelöscht.`);
    return effect;
  }

  // Keep the original artwork and position even if a chain reaction changes
  // the object or removes it from the level. Only broken doors and kills burst.
  function blastTargets(level, area) {
    const enemies = level.enemies.filter(e => e.hp > 0);
    const doors = level.props.filter(t => (t.type === "door" || t.type === "barricade")
      && area.has(key(t.x,t.y))).map(t => ({ target:t, sprite:t.type }));
    return {
      destroyed() {
        return [
          ...enemies.filter(e => e.hp <= 0).map(e => ({
            x:e.x, y:e.y, sprite:e.kind, variant:e.variant, growth:e.growth, debris:"enemy"
          })),
          ...doors.filter(d => d.target.type === "gate").map(({target,sprite}) => ({
            x:target.x, y:target.y, sprite, debris:"wood"
          })),
        ];
      },
    };
  }

  window.Combat = { targeting, attack, zombieTarget, guardTurn, roomArea, blastTargets, repel, factions, skirmishes };
})();
