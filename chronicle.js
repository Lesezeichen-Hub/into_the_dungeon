(() => {
  "use strict";
  const { bestiary, distances, isFloor, key, at, randomFor } = Dungeon;
  const beasts = {
    confessor: ["Beichtvater", 14, 3, 10, "Stiehlt bei Treffern 5 EP."],
    cathedral: ["Fleischkathedrale", 36, 5, 42, "Der Boden im ganzen Raum pulsiert alle drei Züge."],
    faceless: ["Namenloser", 16, 5, 11, "Erstarrt unter deinem Blick."],
    eater: ["Kerzenfresser", 12, 3, 9, "Löscht Fackeln im Umkreis."],
    thief: ["Sammler", 11, 2, 14, "Stiehlt Ausrüstung oder Gold und flieht."],
    jaws: ["Tausendmaul", 20, 4, 17, "Frisst andere Monster und wächst."],
    digger: ["Totengräber", 17, 3, 16, "Weckt Leichen wieder auf."],
    god: ["Falscher Gott", 40, 6, 55, "Wechselt zwischen Bluttribut und Heilungsverbot."],
    mimic: ["Truhenmaul", 15, 4, 21, "Lauert in Schatztruhen."],
    twin: ["Spiegelbruder", 19, 5, 8, "Ein Abbild mit eigenem Willen."],
    swarm: ["Madenschwarm", 9, 4, 3, "Frisst sich durch Fleisch und Knochen."],
  };
  for (const [id, [name,hp,damage,gold,detail]] of Object.entries(beasts)) {
    bestiary[id] = { name, hp, damage, gold, detail };
  }
  const boss = kind => ["boss","cathedral","god"].includes(kind)||Myths.isMyth(kind);
  const variants={
    plague:{kind:"rat",name:"Pestratte",detail:"Gelbgrüne Beulen leuchten unter dem Fell."},
    thorn:{kind:"skeleton",name:"Dornengerippe",detail:"Ein Geweih aus Dornen durchbohrt die Schädeldecke."},
    frost:{kind:"slime",name:"Frostkriecher",detail:"Eiskristalle wachsen aus seinem Rücken."},
    cinder:{kind:"sentinel",name:"Glutwache",detail:"In ihrer Rüstung glimmt noch das Feuer der Schmiede."}
  };
  const strains=new Map(Object.entries(variants).map(([id,v])=>[v.kind,id]));
  const modes = {
    normal: ["Expedition", "Erkunde die Etagen und berge das Relikt."],
    endless: ["Endloser Abstieg", "Nach dem Eingang wechseln die Bauwerke. Die Gegner werden stärker und jede fünfte Ebene hat einen Boss. Deine tiefste Ebene bleibt in der Sammlung."],
    iron: ["Permadeath", "Frischer Held, ein Leben. Nur die automatische Fortsetzung ist möglich. Beim Tod bleibt ein Grab."],
    arena: ["Arena", "Überlebe sieben Wellen. Besiege in Welle 3, 5 und 7 einen Boss."],
    daily: ["Tagesdungeon", "Gleicher UTC-Tag, gleiches Profil, gleicher Seed für alle."],
    weekly: ["Wochenaufgabe", "Jeden Montag ein neues Ziel mit einem frischen Charakter."],
    divine: ["Gottmodus", "Unverwundbar. Alle Waffen, Vorräte, Trophäen, Kampfsiegel und Optiken. Die Sammlung im Gottmodus ist vom erspielten Fortschritt getrennt."],
    editor: ["Eigene Karte", "Spiele eine gespeicherte oder importierte Karte im Stil des Profils."],
  };
  const features = {
    wonder:"Seltsame Begegnung",veil:"Weltenportal",
    altar:"Opferaltar", trader:"Händler", bones:"Gebeine", corpse:"Leiche", blood:"Blutspur",
    key:"Eisenschlüssel", door:"Verschlossene Tür", gate:"Offene Tür", barricade:"Barrikade",
    oil:"Ölfass", gas:"Giftgas", water:"Wasser", rift:"Verborgene Treppe", secret:"Geheimwand",
    shift:"Wanderwand", rubble:"Brüchige Decke", fire:"Feuer",
    forge:"Dämonische Schmiede",
  };
  const items = {
    eye:["Auge des Gehängten","Zeigt Feinde durch Stein. Kostet alle 8 Züge 1 LP.",20,"charm"],
    dice:["Fleischwürfel","Würfelt alle vier Grundwerte neu.",14],
    crown:["Krone der Maden","Ruft einen hungrigen Schwarm als Begleiter.",28],
    womb:["Mutterleib des Bösen","Nach 4 Zügen schlüpft ein zufälliges Wesen.",10],
    mirror:["Spiegel des Verräters","Ruft ein kämpfendes Abbild. Es kann dich verraten.",25],
    finger:["Gottes letzter Finger","Öffnet die Wand vor dir.",16],
    tooth:["Schwarzer Zahn","Iss eine Leiche unter oder vor dir für 10 LP.",16,"charm"],
    seal:["Das achte Siegel","Erschafft diese Ebene neu. Alle Feinde kehren zurück.",32],
    mail:["Grabpanzer","Rüstung · −2 Schaden pro Treffer.",34,"armor"],
    helm:["Grabhelm","Helm · −1 Schaden pro Treffer.",20,"helm"],
    ring:["Grabring","Ring · +2 Stärke.",24,"ring"],
    medallion:["Grabamulett","Amulett · +2 Wille.",22,"charm"],
    skin:["Bluthaut","Rüstung · +2 Stärke.",22,"armor"],
    mask:["Seuchenschnabel","Helm · schützt vor Gift.",15,"helm"],
    luck:["Messingreif","Ring · +3 Glück.",18,"ring"],
    leash:["Doppelte Leine","Selten · erlaubt einen zweiten Untoten.",75,"charm"],
    bomb:["Bombe","Sprengt Wände und Feinde.",9],
    potion:["Heiltrank","Heilt Wunden.",8],
    heart:["Zombieherz","Bindet einen Feind.",15],
    key:["Eisenschlüssel","Öffnet eine Tür.",6],
    wood:["Bretter","Verrammeln eine offene Tür.",4],
  };
  const talents = [
    ["Kraft","Wucht","+2 Nahkampfschaden"],["Kraft","Henker","+3 gegen verwundete Gegner"],
    ["List","Federtritt","−2 Fallenschaden"],["List","Scharfschütze","+3 Fernkampfschaden"],
    ["Geist","Ruhe","Heiltränke geben 2 LP mehr"],["Geist","Rudelführer","+3 Schaden für alle Begleiter"],
  ];
  const orders = { follow:"Folgen", stay:"Bewachen", hunt:"Angreifen", scout:"Erkunden" };
  const plagues = ["Blutregen","Grabschrei","Finsternis","Hungersnot","Erdbeben","Die Jagd","Letztes Gericht"];
  const freshBuild = () => ({ attrs:[1,1,1,1], skills:[] });
  function newMeta(mode, clock, seed, map) {
    return { mode, clock, map, ...(mode==="endless"?{descent:true}:{}), curses:[], kills:0, hands:0, theft:0, wave:1, rolls:0,
      seal:0, egg:0, bag:mode === "divine" ? Object.keys(items) : ["dice","finger","wood"],
      gear:[], forge:Forge.fresh(), extra:[], lure:null, secret:false, id:Date.now().toString(36) + Math.random().toString(36).slice(2),
      fate:Math.floor(randomFor(seed)()*2147483647) };
  }
  function roll(m, n) {
    m.rolls++;
    m.fate = (Math.imul(1664525,m.fate)+1013904223) >>> 0;
    return Math.floor(m.fate / 4294967296 * n);
  }
  function values({meta:m,player:p}) {
    const [str,dex,will,luck] = p.build.attrs;
    const set = ["mail","helm","ring","medallion"].filter(id=>m.gear.includes(id)).length;
    const has = id => Number(m.gear.includes(id));
    return { str:str+2*(has("skin")+has("ring")), dex, will:will+2*has("medallion"), luck:luck+3*has("luck"),
      armor:2*has("mail")+has("helm")+Number(set>=2), set };
  }
  const guards = s => [s.player.guard,...s.meta.extra].filter(Boolean);
  // Victories set the initial training rank. Only later feedings add +4 LP.
  const guardMax = g => bestiary[g.kind].hp + (g.vitality??0) + 4*((g.rank??0)-(g.victories??0));
  function boundGuard(s,e){
    if(boss(e.kind)||e.hp<=0)return null;
    const g={kind:e.kind,x:e.x,y:e.y};
    if(e.victories||e.growth||e.fused){
      for(const field of ["victories","growth","fused","strain","variant","gilded","native","necro","hunter","march"]){
        if(e[field]!==undefined)g[field]=e[field];
      }
      g.rank=e.victories??0;
      if(s.meta.mode==="endless")g.boundDepth=s.depth;
      const bonus=(e.variant?2:0)+(e.hunter?14:0)+2*(g.boundDepth??0);
      g.vitality=Math.max(Depths.vitality(e)+bonus,e.hp-bestiary[e.kind].hp);
    }
    g.hp=guardMax(g);
    return g;
  }
  const capacity = s => 1 + Number(s.meta.gear.includes("leash") || s.meta.mode==="divine");
  const tiles = { "#":"Mauer", ".":"Boden", S:"Start", X:"Abstieg", C:"Truhe", T:"Falle", F:"Fackel",
    ...features, ...Object.fromEntries(Object.entries(bestiary).map(([id,b])=>[id,b.name])) };
  const inside = (l,x,y) => x>0 && y>0 && x<l.grid[0].length-1 && y<l.grid.length-1;
  // Maps through 2.2 could contain illusory doors on walkable tiles.
  function migrateMap(map) {
    if(Array.isArray(map))for(const row of map) {
      if(Array.isArray(row))row.forEach((id,x)=>{if(id==="phantom")row[x]=".";});
    }
    return map;
  }
  function custom(map, theme) {
    migrateMap(map);
    if (!Array.isArray(map) || map.length!==15) throw Error("Karte muss 15 × 15 Felder haben.");
    const l = { theme, items:[], traps:[], torches:[], enemies:[], props:[], seen:{}, grid:[] };
    for (const [y,row] of map.entries()) {
      if (!Array.isArray(row) || row.length!==15) throw Error("Ungültige Zeile.");
      l.grid.push(row.map((id,x)=>{
        if (typeof id!=="string" || !Object.hasOwn(tiles,id) || ((!x||!y||x===14||y===14)&&id!=="#")) throw Error("Ungültiges Feld oder offener Rand.");
        const t = {x,y};
        if (id==="S" || id==="X") {
          const field = id==="S" ? "start":"exit";
          if (l[field]) throw Error("Nur ein Start und ein Abstieg sind erlaubt.");
          l[field]=t;
        } else if (id==="C") l.items.push({...t,gold:14,potion:true,open:false,weapon:"axe"});
        else if (id==="T") l.traps.push({...t,active:true,damage:5});
        else if (id==="F") l.torches.push(t);
        else if (Object.hasOwn(bestiary,id)) l.enemies.push({...t,kind:id,hp:bestiary[id].hp});
        else if (Object.hasOwn(features,id)) l.props.push({...t,type:id});
        return Number(id==="#" || id==="secret");
      }));
    }
    if (!l.start || !l.exit) throw Error("Start und Abstieg fehlen oder sind unvollständig.");
    const reach=distances(l,l.start.x,l.start.y);
    if (![l.exit,...l.enemies.filter(e=>boss(e.kind))].every(t=>reach.has(key(t.x,t.y)))) throw Error("Abstieg und Bosse müssen über Boden erreichbar sein.");
    Forge.place(l);
    return l;
  }
  function free(l,p,minimum=1) {
    const used = new Set([p,l.exit,...(l.stairs??[]),...l.props,...l.enemies.filter(e=>e.hp>0),...l.items,...l.traps].map(t=>key(t.x,t.y)));
    return Array.from(distances(l,p.x,p.y),([id,d])=>{
      const [x,y]=id.split(",").map(Number);
      return {x,y,d};
    }).filter(t=>t.d>=minimum&&!used.has(key(t.x,t.y))&&
      (!l.sanctum||p!==l.start||!Sanctums.cell(l,t.x,t.y)));
  }
  const landmarks=Dungeon.sections.filter(t=>t?.architecture&&t.architecture!=="lake");
  function endlessFloor(floor,s,first){
    const depth=s.depth;
    if(!depth)return floor.boss?{...floor,boss:false}:floor;
    // Each seeded tour visits every landmark once, followed by a mixed maze.
    const slot=(depth-1)%(landmarks.length+1),tour=Math.floor((depth-1)/(landmarks.length+1));
    const random=randomFor("descent|"+s.seed+"|"+tour);
    const order=[...landmarks];
    for(let i=order.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    // Reserve one boss floor per tour for the oracle and its own hall.
    const shrine=order.findIndex(t=>t.architecture==="tentacles");
    const fight=order.findIndex((_,i)=>i>0&&(tour*(landmarks.length+1)+i+2)%5===0);
    [order[shrine],order[fight]]=[order[fight],order[shrine]];
    if(!tour&&order[0].architecture===first.architecture)[order[0],order[1]]=[order[1],order[0]];
    const site=order[slot];
    const ruler={tentacles:"oracle",bones:"troll",woods:"centaur",ice:"krampus",prison:"minotaur",
      glass:"medusa",abyss:"fenrir",flesh:"baphomet",mine:"troll",spores:"centaur",
      inverted:"baphomet",foundry:"minotaur",ossuary:"medusa"}[site?.architecture];
    const size=17+Math.min(12,2*Math.floor(depth/5));
    return {...floor,name:site?.name??"Irrgarten der Verlorenen",architecture:site?.architecture,
      hall:false,variety:true,width:Math.max(size,floor.width),height:Math.max(size,floor.height),
      monsters:Math.max(floor.monsters,7+Math.min(depth,25)),traps:Math.max(floor.traps,3+Math.min(12,Math.floor(depth/2))),
      boss:(depth+1)%5===0?(ruler??true):false};
  }
  function floorFor(profile,s) {
    const m=s.meta;
    let floor=profile.floors[s.depth%profile.floors.length];
    if(floor.sanctum&&(m?.secret||["editor","arena","endless"].includes(m?.mode))){
      floor={...floor};
      delete floor.sanctum;
    }
    if(m?.secret&&m.realm)return Depths.floor(floor,m.realm);
    if (m?.secret) return {...floor, architecture:undefined,name:"Die Kammer unter der Haut",theme:"iron",width:13,height:13,boss:false,monsters:3,treasures:5,hall:false,ceiling:2,growth:"none"};
    if(m?.mode==="endless"&&m.descent)return endlessFloor(floor,s,profile.floors[0]);
    if(m?.mode==="editor"){
      const style=m.mapStyle??{};
      return {...floor,architecture:undefined,hall:false,ceiling:style.ceiling??floor.ceiling,growth:style.growth??floor.growth,variety:style.variety===true};
    }
    const visitor=window.DUNGEON_CONFIG.encounters?.[s.profile]?.[s.depth+1];
    const site=!floor.boss&&m?.mode!=="arena"&&m?.mode!=="endless"&&Myths.isMyth(visitor)?{...floor,boss:visitor}:floor;
    return m?.mode==="weekly"?Milestones.trial(s)?.modify(site)??site:site;
  }
  function gallery(l,hpBonus) {
    const [south,north]=l.stairs;
    const c=south.x+1;
    const grid=l.grid.map((row,y)=>row.map((_,x)=>Number(
      y<north.y||y>south.y||Math.abs(x-c)>1||
      x===c&&![north.y,south.y,south.y-4].includes(y)
    )));
    return {grid,theme:l.theme,start:{...south},exit:{...north},seen:{},props:[],traps:[],
      enemies:[{x:c+1,y:south.y-5,kind:"sentinel",hp:bestiary.sentinel.hp+hpBonus}],
      items:[{x:c,y:south.y-4,gold:35,potion:true,open:false,weapon:null}],
      torches:[{x:c,y:north.y,offset:0}],marks:[]};
  }
  function changeStorey(s){
    const {level:l,player:p}=s;
    if(!l.other||!l.stairs.some(t=>at(t,p.x,p.y)))return false;
    if(l.other.enemies.some(e=>e.hp>0&&at(e,p.x,p.y)))return false;
    for(const field of ["grid","start","exit","seen","props","traps","enemies","items","torches","marks"]){
      [l[field],l.other[field]]=[l.other[field],l[field]];
    }
    [l.rain,l.other.rain]=[l.other.rain,l.rain];
    if(!l.rain)delete l.rain;
    if(!l.other.rain)delete l.other.rain;
    l.upper=!l.upper;
    s.meta.lure=null;
    for(const g of guards(s))Object.assign(g,{x:p.x,y:p.y});
    return true;
  }
  function decorate(s,l,legacy=false) {
    const m=s.meta;
    l.props=[];
    const rng=randomFor(s.seed+"|"+s.depth+"|"+m.seal+"|"+m.secret);
    const cells=free(l,l.start,2);
    const take=(i=Math.floor(rng()*cells.length))=>cells.splice(i,1)[0];
    const add=(type,t)=>{ if(t)l.props.push({x:t.x,y:t.y,type}); };
    if(m.mode==="arena"){
      delete l.sections;
      delete l.stairs;
      delete l.architecture;
      l.enemies=[];
      l.traps=[];
      for(let y=1;y<l.grid.length-1;y++) l.grid[y].fill(0,1,-1);
      add("trader",{x:l.start.x-1,y:l.start.y});
      Forge.place(l);
      return l;
    }
    const hpBonus=m.mode==="endless"?s.depth*2:0;
    if(l.stairs){
      l.marks=[];
      l.other=gallery(l,hpBonus);
      l.upper=false;
    }
    const shop=cells.findIndex(t=>t.x===l.start.x-(l.stairs?3:1)&&t.y===l.start.y-2);
    add("trader",take(Math.max(0,shop)));
    const keyIndex=cells.findIndex(t=>t.x!==l.start.x);
    add("key",take(Math.max(0,keyIndex)));
    add("altar",l.sanctum==="baphomet"?{x:l.start.x,y:l.start.y-9}:take());
    for (const type of ["bones","blood","oil","water","gas","door","rubble","shift","corpse","water","blood","gate"]) add(type,take());
    if(!m.secret) add("rift",take());
    const walls=[];
    for(let y=1;y<l.grid.length-1;y++) for(let x=1;x<l.grid[y].length-1;x++){
      if(l.sanctum&&Sanctums.cell(l,x,y))continue;
      if(!isFloor(l,x,y)&&!Dungeon.gap(l,x,y)&&((isFloor(l,x-1,y)&&isFloor(l,x+1,y))||(isFloor(l,x,y-1)&&isFloor(l,x,y+1)))) walls.push({x,y});
    }
    const shelves=walls.filter(t=>["library","stacks"].includes(Dungeon.sections[l.sections?.[t.y][t.x]]?.architecture));
    const hidden=shelves.length?shelves:walls;
    add("secret",hidden[Math.floor(rng()*hidden.length)]);
    if(legacy){
      l.props=l.props.filter(t=>!at(s.player,t.x,t.y)&&!guards(s).some(g=>at(g,t.x,t.y)));
      Forge.place(l);
      return l;
    }
    Forge.place(l);
    const species=["confessor","faceless","eater","thief","jaws","digger"];
    const strainRoll=randomFor("strains|"+s.seed+"|"+s.depth+"|"+m.seal+"|"+m.secret);
    let sleepers=0;
    for(let i=0;i<l.enemies.length;i++){
      const e=l.enemies[i];
      if(e.kind==="boss" && m.mode!=="normal") e.kind=rng()<.5?"god":"cathedral";
      else if(!boss(e.kind) && i%3===2 && !bestiary[e.kind].detail) e.kind=species[Math.floor(rng()*species.length)];
      const themed=l.theme==="gallows"&&e.kind==="skeleton"||l.theme==="ink"&&e.kind==="slime";
      if(!themed&&strains.has(e.kind)&&strainRoll()<.2)e.variant=strains.get(e.kind);
      e.hp=bestiary[e.kind].hp+(e.variant?2:0)+hpBonus;
      if(!boss(e.kind)&&(Dungeon.sections[l.sections?.[e.y][e.x]]?.architecture??l.architecture)==="ice"&&sleepers++%2===0){
        e.iced=2+(e.x+e.y)%3;
      }
    }
    // Keep an example in sight of the entrance without blocking the starting chest.
    const display=l.architecture==="ice"?l.enemies.find(e=>e.iced):
      l.architecture==="flesh"?l.props.find(t=>t.type==="door"):null;
    if(display){
      const spot=cells.find(t=>t.x===l.start.x&&t.y<=l.start.y-5&&t.y>=l.start.y-8);
      if(spot)Object.assign(display,{x:spot.x,y:spot.y});
    }
    if(l.items.length>2) l.items[2+Math.floor(rng()*(l.items.length-2))].mimic=true;
    return l;
  }
  function check(ok){if(!ok) throw Error("Ungültige Chronik.");}
  const int=(v,max=Number.MAX_SAFE_INTEGER,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  const known=(table,k)=>typeof k==="string"&&Object.hasOwn(table,k);
  const list=(a,n,test)=>Array.isArray(a)&&a.length<=n&&a.every(test);
  function build(raw) {
    if(raw===undefined)return freshBuild();
    check(list(raw.attrs,4,v=>int(v,6,1))&&raw.attrs.length===4&&list(raw.skills,6,v=>int(v,5))
      &&new Set(raw.skills).size===raw.skills.length&&raw.skills.every(i=>i%2===0||raw.skills.includes(i-1)));
    return {attrs:[...raw.attrs],skills:[...raw.skills]};
  }
  function validGuard(g,l,maxDepth){
    check(g&&known(bestiary,g.kind)&&!boss(g.kind)&&Depths.validEnemy(g)
      &&int(g.growth??0,100000)&&int(g.boundDepth??0,maxDepth)
      &&(g.vitality!==undefined)===Boolean(g.victories||g.growth||g.fused)
      &&int(g.rank??0,5,g.victories??0)&&Number.isSafeInteger(guardMax(g))
      &&(g.variant===undefined||known(variants,g.variant)&&variants[g.variant].kind===g.kind)
      &&(g.gilded===undefined||g.gilded===true&&Milestones.gilded.includes(g.kind))
      &&(g.hunter===undefined||g.hunter===true&&g.kind==="sentinel")
      &&(g.march===undefined||g.march===true&&g.kind==="confessor"));
    check(g.pet===undefined||g.pet==="head"&&g.kind==="confessor"||g.pet==="chest"&&g.kind==="mimic");
    check(int(g.hp,guardMax(g),1)
      &&int(g.x,50)&&int(g.y,50)&&isFloor(l,g.x,g.y)&&int(g.feeds??0,100000)
      &&(!g.order||known(orders,g.order))&&(!g.mutation||["fang","leech"].includes(g.mutation))
      &&(g.name===undefined||typeof g.name==="string"&&g.name.length<=24));
    return g;
  }
  function validLevel(l,nested=false,parentKind){
    check(l&&(l.realm===undefined||Depths.known(Depths.realms,l.realm))&&int(l.feeding??0,12)&&int(l.noiseUntil??0));
    check(l && ["ember","moss","iron","gallows","ink"].includes(l.theme)
      &&list(l.grid,51,row=>list(row,51,v=>int(v,1))&&row.length===l.grid[0].length)&&l.grid.length>=3&&l.grid[0].length>=3);
    l.grid.forEach((row,y)=>row.forEach((v,x)=>check(v||inside(l,x,y))));
    if(l.sections!==undefined){
      check(Array.isArray(l.sections)&&l.sections.length===l.grid.length&&l.sections.every(row=>
        list(row,51,id=>int(id,Dungeon.sections.length-1))&&row.length===l.grid[0].length));
    }
    if(Array.isArray(l.props))l.props=l.props.filter(t=>t?.type!=="phantom");
    if(Array.isArray(l.enemies))for(const e of l.enemies)if(e?.stolen==="salt")e.stolen="potion";
    const point=t=>t&&int(t.x,50)&&int(t.y,50)&&inside(l,t.x,t.y);
    const tile=t=>point(t)&&isFloor(l,t.x,t.y);
    if(l.architecture==="flood")l.architecture="feast";
    check(l.architecture===undefined||Dungeon.sections.some(t=>t?.architecture===l.architecture));
    check(l.sanctum===undefined||Myths.isMyth(l.sanctum)&&tile(l.start));
    if(l.other!==undefined){
      check(!nested&&typeof l.upper==="boolean"&&l.other.theme===l.theme);
      validLevel(l.other,true,l.phenomenon?.kind);
      check(l.other.grid.length===l.grid.length&&l.other.grid[0].length===l.grid[0].length
        &&list(l.stairs,2,t=>tile(t)&&isFloor(l.other,t.x,t.y))&&l.stairs.length===2);
    }else check(!l.stairs&&!l.upper);
    if(l.marks!==undefined)check(list(l.marks,256,t=>t&&int(t.x,l.grid[0].length-1)&&int(t.y,l.grid.length-1)&&int(t.u,63)&&int(t.v,63)
      &&["blood","hole","scorch"].includes(t.type)&&int(t.side,3,-1)));
    delete l.tide;
    if(l.rain!==undefined)check(int(l.rain.turns,3,1)&&list(l.rain.cells,2601,id=>{
      if(typeof id!=="string"||!/^\d{1,2},\d{1,2}$/.test(id))return false;
      return inside(l,...id.split(",").map(Number));
    }));
    if(l.phenomenon!==undefined){
      const f=l.phenomenon;
      check(f&&known(Phenomena.all,f.kind)&&int(f.turns)&&int(f.raised??0,6));
      if(f.buried!==undefined)check(f.kind==="grave"&&list(f.buried,301,e=>e&&known(bestiary,e.kind)&&!boss(e.kind)
        &&int(e.hp,Number.MAX_SAFE_INTEGER,1)&&(e.variant===undefined||known(variants,e.variant)&&variants[e.variant].kind===e.kind)));
    }
    check(tile(l.start)&&tile(l.exit)&&list(l.enemies,3000,e=>tile(e)&&known(bestiary,e.kind)&&int(e.hp,Number.MAX_SAFE_INTEGER,-100000)
      &&Depths.validEnemy(e)
      &&(e.hunter===undefined||e.hunter===true&&(parentKind??l.phenomenon?.kind)==="hunt")
      &&(e.march===undefined||e.march===true&&(parentKind??l.phenomenon?.kind)==="parade")
      &&(e.returning===undefined||typeof e.returning==="boolean")
      &&(e.variant===undefined||known(variants,e.variant)&&variants[e.variant].kind===e.kind)
      &&(e.gilded===undefined||e.gilded===true&&Milestones.gilded.includes(e.kind))
      &&(e.bossMark===undefined||boss(e.kind)&&int(e.bossMark,0xffffffff))
      &&(e.aimAt===undefined||Myths.isMyth(e.kind)&&point(e.aimAt))
      &&int(e.cooldown??0,2)&&(e.recover===undefined||typeof e.recover==="boolean")
      &&int(e.frozen??0,5)&&int(e.iced??0,4)&&int(e.growth??0,100000)&&int(e.stolenGold??0)&&(!e.stolen||known(items,e.stolen))
      &&Object.values(Forge.ailments).every(a=>int(e[a.status]??0,a.turns))
      &&(e.headless===undefined||typeof e.headless==="boolean"))
      &&list(l.items,300,c=>tile(c)&&int(c.gold)&&typeof c.open==="boolean"&&(!c.weapon||known(Dungeon.weapons,c.weapon)))
      &&list(l.traps,300,t=>tile(t)&&int(t.damage,999)&&typeof t.active==="boolean")
      &&list(l.torches,300,t=>point(t)&&Number.isFinite(t.offset??0)&&Math.abs(t.offset??0)<1)
      &&list(l.props,10000,t=>point(t)&&known(features,t.type)&&Depths.validSite(t)&&(t.kind===undefined||known(bestiary,t.kind))&&int(t.ttl??0,100))
      &&l.seen&&typeof l.seen==="object"&&!Array.isArray(l.seen)&&Object.keys(l.seen).every(k=>/^\d{1,2},\d{1,2}$/.test(k)));
    return l;
  }
  function restore(data,hero,profile){
    const {meta:m,player:p,level:l}=data;
    if(p.hearts===undefined)p.hearts=1;
    if(p.bombs===undefined)p.bombs=3;
    delete p.charges;
    // Convert obsolete supplies once, without changing progress or skill IDs.
    delete m.madness;
    if(Array.isArray(m.bag)&&m.bag.includes("salt")){
      check(int(p.potions)&&m.bag.length<=10000);
      const keep=m.bag.filter(id=>id!=="salt");
      p.potions+=m.bag.length-keep.length;
      m.bag=keep;
    }
    data.log=data.log.filter(line=>!line.startsWith("Wahn · ")&&!line.includes("Traumsalz")&&line!=="Die Tür war nie hier.");
    check(known(modes,m.mode)&&int(m.wave,7,1)&&typeof m.clock==="boolean"
      &&typeof m.id==="string"&&m.id.length<=80&&typeof m.secret==="boolean"
      &&list(m.curses,7,v=>int(v,6))&&list(m.bag,10000,id=>known(items,id))
      &&list(m.gear,4,id=>known(items,id)&&items[id][3]&&m.bag.includes(id))
      &&new Set(m.gear.map(id=>items[id][3])).size===m.gear.length);
    for(const k of ["kills","hands","theft","rolls","seal","egg","fate"])check(int(m[k]));
    if(m.mode==="editor"){
      custom(m.map,l.theme);
      if(m.mapStyle!==undefined){
        const {ceiling,growth,variety}=m.mapStyle;
        check(variety===undefined||typeof variety==="boolean");
        check((ceiling===undefined||int(ceiling,5,1))&&
          (growth===undefined||["none","roots","fungi","wild"].includes(growth)));
      }
    }
    check(m.descent===undefined||m.mode==="endless"&&m.descent===true);
    if(m.mode==="weekly")check(Milestones.trial(data));
    if(m.carried!==undefined)check(m.mode==="divine"&&list(m.carried,2,id=>id==="axe"||id==="spear"));
    check(m.law===undefined||["Bluttribut","Heilverbot"].includes(m.law));
    check((m.realm===undefined||m.secret&&Depths.known(Depths.realms,m.realm))&&m.realm===l.realm);
    check((m.blessed===undefined||m.blessed===true)&&(m.petCalled===undefined||m.petCalled===true));
    if(m.secret) {
      const ret=validLevel(m.returnLevel);
      check(int(m.home?.x,50)&&int(m.home.y,50)&&int(m.home.dir,3)&&isFloor(ret,m.home.x,m.home.y));
      check(ret.theme===profile.floors[data.depth%profile.floors.length].theme);
      m.home={x:m.home.x,y:m.home.y,dir:m.home.dir};
    }
    validLevel(l);
    if(m.forge===undefined){
      m.forge=Forge.fresh();
      Forge.place(l);
      if(m.secret)Forge.place(m.returnLevel);
    }
    check(Forge.valid(m.forge,hero.owned));
    const active=floorFor(profile,data);
    check(l.theme===active.theme&&l.sanctum===active.sanctum&&int(p.x,50)&&int(p.y,50)&&isFloor(l,p.x,p.y));
    for(const k of ["bombs","hearts","potions","gold"])check(int(p[k]));
    const homeTheme=m.secret?m.returnLevel.theme:l.theme;
    if(homeTheme==="ink"||p.light!==undefined)check(int(p.light,30)&&int(p.fuel));
    if(homeTheme==="gallows"||p.doom!==undefined)check(int(p.doom,7)&&int(p.omens));
    if(m.lure)check(int(m.lure.x,50)&&int(m.lure.y,50)&&int(m.lure.ttl,10));
    const maxDepth=m.mode==="endless"?data.depth:0;
    if(p.guard!==undefined)validGuard(p.guard,l,maxDepth);
    check(list(m.extra,1,g=>validGuard(g,l,maxDepth))&&(!m.extra.length||p.guard));
    return {...data,player:{...p,...hero}};
  }
  window.Chronicle={modes,boss,features,items,talents,orders,plagues,newMeta,roll,values,guards,capacity,guardMax,
    variants,tiles,inside,custom,migrateMap,free,floorFor,decorate,build,restore,changeStorey,boundGuard};
})();
