(() => {
  "use strict";
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const weapons = {
    sword: { name: "Schwert", damage: 6, range: 1, duration: 360, detail: "Schneller Hieb direkt vor dir." },
    axe: { name: "Streitaxt", damage: 11, range: 1, turns: 2, duration: 630, detail: "Rundhieb nach vorn, links und rechts. Kostet zwei Züge." },
    spear: { name: "Speer", damage: 7, range: 2, duration: 430, detail: "Durchbohrt beide Felder vor dir." },
    organ: { name: "Zahnorgel", damage: 13, range: 6, relic: true, duration: 640, detail: "Eine Salve aus Backenzähnen trifft das erste Ziel auf bis zu sechs Feldern." },
    hook: { name: "Galgenhaken", damage: 8, range: 5, relic: true, duration: 770, detail: "Zerrt ein Ziel aus bis zu fünf Feldern Entfernung vor deine Füße und betäubt es für diesen Zug." },
    maw: { name: "Höllenschlund", damage: 10, range: 3, relic: true, duration: 780, detail: "Spuckt einen drei Felder langen Feuerkegel. Ab dem zweiten Feld brennen die Seiten mit." },
    storm: { name: "Donnerwirbel", damage: 9, range: 4, relic: true, duration: 760, detail: "Blitz auf vier Felder. Springt bis zu dreimal über jeweils zwei begehbare Felder weiter." },
    chalice: { name: "Blutkelch", damage: 8, range: 3, relic: true, duration: 860, detail: "Entzieht dem ersten Ziel auf drei Feldern Leben. Heilt bis zu 6 LP." },
    bell: { name: "Totenglocke", damage: 6, range: 2, relic: true, duration: 830, detail: "Schallwelle in alle Richtungen. Stößt Feinde in zwei Feldern Umkreis zurück." },
    eye: { name: "Frostauge", damage: 5, range: 4, relic: true, duration: 770, detail: "Friert das erste Ziel in vier Feldern Reichweite für drei Gegnerzüge ein." },
    wheel: { name: "Ketzerrad", damage: 6, range: 5, relic: true, duration: 940, detail: "Sägekranz trifft auf Hin- und Rückweg alle Gegner in einer Linie von fünf Feldern." },
    hand: { name: "Hand Gottes", relic: true, duration: 1500, detail: "Tilgt alle Gegner im markierten Raum, auch Bosse. In schmalen Gängen wirkt sie bis zur nächsten Kreuzung." },
    club: { name:"Felskeule", boss:"troll", damage:12, range:1, duration:670, detail:"Schleudert das Ziel zwei Felder zurück. Aufprall an Stein oder Türen kostet 8 LP." },
    longbow: { name:"Sternenbogen", boss:"centaur", damage:7, range:8, duration:590, detail:"Schießt acht Felder weit. Jedes Feld nach dem ersten bringt +2 Schaden." },
    chain: { name:"Rutenkette", boss:"krampus", damage:7, range:3, duration:680, detail:"Fegt über drei Spuren vor dir. Jeder Todesstoß bringt 6 Gold extra." },
    gorgon: { name:"Gorgonenblick", boss:"medusa", damage:5, range:4, duration:760, detail:"Erstarrung für zwei Züge. Ein zweiter Blick zerschmettert die Starre für +12 Schaden." },
    labrys: { name:"Labrys", boss:"minotaur", damage:9, range:4, duration:640, detail:"Eine Schneide durch vier Felder. Jeder weitere Gegner in der Reihe nimmt 5 Schaden mehr." },
    fang: { name:"Fenrirs Fang", boss:"fenrir", damage:9, range:1, duration:420, detail:"Doppelter Schaden gegen verwundete Gegner. Ein Todesstoß heilt 4 LP." },
    tendrils: { name:"Sternenbrut", boss:"oracle", damage:7, range:4, duration:820, detail:"Drei Fangarme jagen um Ecken und unterbrechen angekündigte Bossangriffe." },
    sabbath: { name:"Sabbatfeuer", boss:"baphomet", damage:9, range:5, duration:880, detail:"Ein Feuerball trifft das Ziel und seine direkten Nachbarn. Sie brennen zwei Züge." },
  };
  const bossWeapons=Object.keys(weapons).filter(id=>weapons[id].boss);
  const relics = Object.keys(weapons).filter(id => weapons[id].relic);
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
          const enemies = Array.isArray(floor.enemies) ? floor.enemies.filter(kind => kind !== "boss" && Object.hasOwn(bestiary, kind)&&!window.Myths?.isMyth(kind)) : [];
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
            weapon: Object.hasOwn(weapons, floor.weapon)&&!weapons[floor.weapon].boss ? floor.weapon : null,
            boss: window.Myths?.isMyth(floor.boss)?floor.boss:floor.boss===true,
            ...(floor.sanctum===true && window.Myths?.isMyth(floor.boss) && floor.width>=15 && floor.height>=15
              ? {sanctum:floor.boss} : {}),
            ...(sections.some(s=>s?.architecture && s.architecture===floor.architecture)
              && floor.width>=15 && floor.height>=17 ? {architecture:floor.architecture} : {}),
            ...(floor.hall === true ? { hall:true } : {}),
            ...(floor.variety === false ? { variety:false } : {}),
            ...(Number.isFinite(floor.ceiling) ? { ceiling:clampInt(floor.ceiling, 1, 1, 5) } : {}),
            ...(["none","fungi","roots","wild"].includes(floor.growth) ? { growth:floor.growth } : {}),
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

  function distances(level, x, y, limit = Infinity, passable = isFloor) {
    const found = new Map([[key(x, y), 0]]);
    const queue = [[x, y]];
    for (let index = 0; index < queue.length; index++) {
      const [cx, cy] = queue[index];
      const distance = found.get(key(cx, cy));
      if (distance >= limit) continue;
      for (const [nx, ny] of neighbors(cx, cy)) {
        const id = key(nx, ny);
        if (found.has(id) || !passable(level, nx, ny)) continue;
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

  // IDs are part of saved levels. Zero also covers newly blasted passages.
  const sections = [
    { name:"Steingang", height:1, style:"none", color:"#554e43" },
    null, // The entrance keeps the profile's characteristic appearance.
    { name:"Sporengang", height:1, style:"fungi", color:"#355b60" },
    { name:"Rankengang", height:1, style:"roots", color:"#43583e" },
    { name:"Steinhalle", height:4, style:"none", color:"#7c6f5b" },
    { name:"Pilzgewölbe", height:2, style:"fungi", color:"#397d83" },
    { name:"Wurzelhalle", height:3, style:"roots", color:"#61784e" },
    { name:"Wildwuchsdom", height:5, style:"wild", color:"#665679" },
    ...[
      ["glass","Kathedrale",5,"#9385c8"],["forest","Pilzwald",3,"#2c9383"],
      ["lake","Unterirdischer See",3,"#236586"],["prison","Folterkammer",2,"#8d4844"],
      ["bones","Knochenkathedrale",4,"#a18c65"],["flesh","Lebendes Gewölbe",2,"#95294e"],
      ["library","Bibliothek der Verdammten",4,"#9f683d"],["abyss","Endloser Abgrund",4,"#493761"],
      ["feast","Verlassene Festhalle",3,"#a04a37"],["city","Verlassene Stadt",4,"#706480"],
      ["ice","Eishöhle",3,"#68c4ec"],["woods","Unterirdischer Wald",5,"#419e75"],
      ["tentacles","Saal der tausend Augen",4,"#37bcac"],
      ["ichor","Fleischkathedrale",5,"#af3351"],["stacks","Endlose Bibliothek",5,"#9f6b49"],
      ["web","Spinnenreich",3,"#9984b3"],["mine","Verlassene Mine",2,"#578aa5"],
      ["ossuary","Knochenpalast",4,"#d4b481"],["spores","Wald der Leuchtpilze",4,"#7dccac"],
      ["stars","Sternenobservatorium",2,"#5553b8"],["foundry","Höllenschmiede",3,"#e06227"],
      ["inverted","Umgekehrte Kathedrale",4,"#826790"],["gulletHall","Der Schlund",2,"#983a50"]
    ].map(([architecture,name,height,color])=>({architecture,name,height,color,style:architecture==="forest"?"fungi":"none"}))
  ];

  function entrance(floor) {
    if(floor.sanctum){
      const {height,color}=Sanctums.plans[floor.sanctum];
      return {height,color,style:"none",name:floor.name,architecture:floor.sanctum};
    }
    if(floor.architecture)return sections.find(s=>s?.architecture===floor.architecture);
    const height=floor.ceiling??(floor.hall||floor.theme==="iron"?3:floor.theme==="moss"?2:1);
    const style=floor.growth??(floor.theme==="moss"?"wild":"none");
    return {height,style,name:floor.hall?"Säulenschiff":"Vorhalle",color:"#5d5547"};
  }

  function divideLevel(level, floor, seed) {
    if(floor.variety===false)return;
    const {grid,start}=level;
    if(level.architecture){
      const id=sections.indexOf(entrance(floor));
      level.sections=grid.map((row,y)=>row.map((_,x)=>at(start,x,y)?1:y===1&&x!==start.x?0:id));
      return;
    }
    const plan=grid.map(row=>row.map(tile=>tile===0 ? -1 : 0));
    const free=(x,y)=>plan[y]?.[x]===-1;
    const random=randomFor("rooms:"+seed);
    const door=entrance(floor);
    function cycle(ids) {
      for(let i=ids.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [ids[i],ids[j]]=[ids[j],ids[i]];
      }
      return ids;
    }
    // Reserve the lake for full-sized causeways. Put a featured chamber on small maps too.
    const rooms=cycle(sections.flatMap((s,i)=>s?.architecture&&s.architecture!=="lake"?[i]:[]));
    const first=rooms.findIndex(i=>!["city","glass","prison","forest"].includes(sections[i].architecture));
    [rooms[0],rooms[first]]=[rooms[first],rooms[0]];
    cycle([4,5,6,7]).forEach((id,i)=>rooms.splice(2+i*3,0,id));
    const passages=cycle([0,2,3]);
    // Rotate styles and prefer a contrasting material at each shared edge.
    function assign(cells, choices) {
      const bordering=new Set();
      for(const [x,y] of cells)for(const [dx,dy] of directions) {
        const id=plan[y+dy][x+dx];
        if(id===1)bordering.add(door.style);
        else if(id>=0&&isFloor(level,x+dx,y+dy))bordering.add(sections[id].style);
      }
      const id=choices.find(id=>sections[id].architecture||!bordering.has(sections[id].style))??choices[0];
      choices.splice(choices.indexOf(id),1);
      choices.push(id);
      for(const [x,y] of cells)plan[y][x]=id;
    }

    // Reserve the entire nave, including the side aisles and overhead arches.
    const reach=distances(level,start.x,start.y);
    const cells=[...reach.keys()].map(id=>id.split(",").map(Number));
    for(const [x,y] of cells) {
      if(level.sanctum ? Sanctums.cell(level,x,y) : floor.hall ? Math.abs(x-start.x)<=4 && y<=start.y && start.y-y<=12
        : reach.get(key(x,y))<=2)plan[y][x]=1;
    }

    // Fit the largest unobstructed rectangles first. Narrow necks remain as
    // separate tunnels even when two large chambers share an open doorway.
    const boxes=[];
    for(const [x,y] of cells) {
      if(!free(x,y))continue;
      let width=9;
      for(let h=1;h<=9 && width>=3;h++) {
        let w=0;
        while(w<width&&free(x+w,y+h-1))w++;
        width=w;
        if(h>=3&&w>=3)boxes.push({x,y,w,h,area:w*h});
      }
    }
    for(const {x,y,w,h} of boxes.sort((a,b)=>b.area-a.area)) {
      if(!free(x,y))continue;
      const room=[];
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(free(i,j))room.push([i,j]);
      if(room.length===w*h)assign(room,rooms);
    }
    // Coherent stretches of corridor rather than new textures at every step.
    for(const [x,y] of cells) {
      if(!free(x,y))continue;
      const passage=[[x,y]];
      plan[y][x]=-2;
      const limit=6+Math.floor(random()*5);
      for(let i=0;i<passage.length&&passage.length<limit;i++) {
        const [cx,cy]=passage[i];
        for(const [dx,dy] of directions) {
          if(!free(cx+dx,cy+dy))continue;
          plan[cy+dy][cx+dx]=-2;
          passage.push([cx+dx,cy+dy]);
        }
      }
      assign(passage,passages);
    }
    level.sections=plan.map(row=>row.map(id=>Math.max(0,id)));
    // Low furniture has a visible ceiling and can be destroyed like other walls.
    if(level.sanctum)for(let y=1;y<grid.length-1;y++)for(let x=1;x<grid[y].length-1;x++){
      if(Sanctums.cell(level,x,y)==="=")level.sections[y][x]=1;
    }
  }

  // Large landmarks keep a central route and two side aisles. At the edges
  // the seeded maze still determines the shortcuts and dead ends.
  function landmark(l, kind) {
    const {grid,start:{x:c,y:end}}=l;
    l.architecture=kind;
    for(let y=2;y<=end;y++)for(let x=c-5;x<=c+5;x++){
      const d=Math.abs(x-c), band=(end-y)%5;
      let wall=false;
      if(kind==="city")wall=d>=2&&(band===1||band===4||band===2&&d===2||band===3&&d===5);
      if(kind==="library")wall=d===2&&band>0;
      if(kind==="glass"||kind==="bones"||kind==="prison")wall=d===2&&band===3;
      if(kind==="feast")wall=d===3&&band>0;
      if(kind==="forest"||kind==="flesh"||kind==="woods")wall=d>1&&d<5&&(x*7+y*13)%9<2;
      if(kind==="ice")wall=d>1&&d<5&&((x*5+y*7)%11<3||d===4&&band===2);
      if(kind==="tentacles")wall=d===2&&band===3||d===4&&band===1;
      const step=end-y;
      if(kind==="ichor")wall=d===2&&step%4===2||d===4&&step%4===0;
      if(kind==="stacks")wall=d===2&&step%6!==0||d===4&&step%6!==3;
      if(kind==="web")wall=d>=2&&d<=4&&(step+d)%6===4||d===1&&step%8===5;
      if(kind==="mine")wall=d===1&&step%6>=4||d===2&&step%6<3||d===4&&step%6===3;
      if(kind==="ossuary")wall=d%2===0&&d>0&&step%3===2;
      if(kind==="spores")wall=d>=2&&d<=4&&(x*7+y*5+x*y)%13<4;
      if(kind==="stars")wall=d>=2&&d<5&&Math.abs(step%8-4)+d===5&&step%4!==0;
      if(kind==="foundry")wall=d===2&&step%5<3||d===4&&step%5===4;
      if(kind==="inverted")wall=d===2&&step%6>=2&&step%6<=3||d===3&&step%6===5;
      if(kind==="gulletHall")wall=d>0&&d<5&&d>=2+Math.round(1.45*Math.sin(step*1.17))&&step%5!==4;
      if(kind==="abyss")wall=d>0&&d<5&&y>2&&y<end-1&&y!==end-6;
      grid[y][x]=Number(wall);
    }
    if(["glass","library","city","stacks","inverted"].includes(kind)){
      l.stairs=[{x:c-1,y:end-2},{x:c+1,y:3}];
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
    const start = { x: floor.architecture||floor.sanctum ? width>>1 : floor.hall ? Math.floor(width / 4) * 2 + 1 : 3, y: height - 2 };
    const level = { grid, start, exit: null, enemies: [], items: [], traps: [], torches: [], seen: {}, theme: floor.theme };
    // Two-tile carving must start on an odd column to preserve both outer walls.
    const stack = [[start.x | 1, start.y]];
    grid[start.y][start.x | 1] = 0;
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
    if (floor.hall) {
      // The nave is flanked by side aisles. Each pier sits inside a ring of open floor.
      const end = Math.min(12, start.y - 1);
      for (let d=0; d<=end; d++) {
        for (let x=Math.max(1,start.x-4); x<=Math.min(width-2,start.x+4); x++) {
          grid[start.y-d][x] = Number(Math.abs(x-start.x)===2 && d%4===3 && d<end);
        }
      }
    }
    if(floor.sanctum)Sanctums.carve(level,floor.sanctum);
    else if(floor.architecture)landmark(level,floor.architecture);
    const reachable = [...distances(level, start.x, start.y)].map(([id, distance]) => {
      const [x, y] = id.split(",").map(Number);
      return { x, y, distance };
    });
    reachable.sort((a, b) => b.distance - a.distance);
    if(level.stairs)for(const t of level.stairs)reachable.splice(reachable.findIndex(p=>at(t,p.x,p.y)),1);
    const [exit, ...remaining] = reachable;
    level.exit = { x: exit.x, y: exit.y };
    const chest = floor.sanctum ? {x:start.x-1,y:start.y} : { x: start.x, y: start.y - 3 };
    const free = shuffle(remaining.filter(tile => tile.distance > 0 && !at(chest, tile.x, tile.y)
      && (!floor.sanctum||!Sanctums.cell(level,tile.x,tile.y))));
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
      const myth=window.Myths?.isMyth(floor.boss);
      const dais=myth&&floor.architecture?distant.filter(t=>t.x===start.x&&t.y===start.y-6):[];
      const throne=floor.sanctum ? {x:start.x,y:start.y-Sanctums.plans[floor.sanctum].dais} : null;
      addEnemy(myth?floor.boss:"boss", throne ?? take(dais) ?? take(nearExit) ?? take(distant) ?? take());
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
    const fixed=floor.sanctum?0:Math.min(floor.torches,2);
    for (let count = 0; count < fixed; count++) {
      level.torches.push({ x: start.x + (count ? 1 : -1), y: start.y - (count ? 3 : 2), offset: count ? 0.18 : -0.18 });
    }
    const torchPaths = shuffle(free.filter(tile => tile.distance >= 4
      && !level.torches.some(torch => at(torch, tile.x, tile.y))
      && neighbors(tile.x, tile.y).some(([x, y]) => !isFloor(level, x, y))));
    for (const point of torchPaths.slice(0, floor.torches-fixed)) {
      level.torches.push({ x: point.x, y: point.y, offset: 0 });
    }
    divideLevel(level,floor,JSON.stringify([seed,depth]));
    return level;
  }

  function gap(l,x,y){
    return l.architecture==="abyss"&&Math.abs(x-l.start.x)<5&&y>2&&y<l.start.y-1&&l.grid[y][x]===1;
  }
  function blade(l,x,y){
    return isFloor(l,x,y)&&!l.upper&&(x*13+y*7)%9===1&&
      (sections[l.sections?.[y][x]]?.architecture??l.architecture)==="prison";
  }
  function web(l,x,y){
    return (x+2*y)%4===0&&isFloor(l,x,y)&&!l.upper&&
      (sections[l.sections?.[y][x]]?.architecture??l.architecture)==="web";
  }
  window.Dungeon = { directions, weapons, relics, bossWeapons, bestiary, normalizeProfiles, isFloor, distances, generate, bombTarget, at, key, randomFor, blade,
    sections, entrance, divideLevel, gap, web };
})();
