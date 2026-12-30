const test = require("node:test");
const assert = require("node:assert/strict");
global.window = global;
for (const name of ["config", "dungeon", "chronicle", "combat", "characters", "expedition", "impacts"]) require("../" + name + ".js");
const profiles = Dungeon.normalizeProfiles(DUNGEON_CONFIG);
test("Wurzeldom has connected aisles and a clear central nave at all heights",()=>{
  const floors=profiles.wurzeldom.floors;
  assert.deepEqual(floors.map(f=>[f.ceiling,f.growth]),[[3,"fungi"],[4,"roots"],[5,"wild"]]);
  for(const [i,floor] of floors.entries())for(let n=0;n<20;n++){
    const level=Dungeon.generate(floor,String(n),i);
    const {x,y}=level.start;
    const reach=Dungeon.distances(level,x,y);
    for(let d=0;d<=12;d++)assert(Dungeon.isFloor(level,x,y-d));
    for(const dir of [-1,1])for(const d of [3,7,11]){
      assert(!Dungeon.isFloor(level,x+dir*2,y-d));
      assert(reach.has(Dungeon.key(x+dir*3,y-d)));
    }
    assert(reach.has(Dungeon.key(level.exit.x,level.exit.y)));
  }
});
global.Visions = { effect() {} };

function stateFor(profile="gruft", seed="Echo", mode="normal") {
  const profileData = profiles[profile];
  const state = {
    seed, profile, depth:0, turns:0, config:JSON.stringify(profileData), log:[], status:"playing",
    player:{ ...Characters.newHero("Asta","wanderer"), build:Chronicle.build(), health:25,
      dir:0, weapon:"sword", bombs:3, hearts:1, gold:0, potions:3, light:30, fuel:1, doom:0, omens:2 },
    meta:Chronicle.newMeta(mode,false,seed,null)
  };
  state.level=Chronicle.decorate(state,Dungeon.generate(profileData.floors[0],seed,0));
  Object.assign(state.player,state.level.start);
  return state;
}
function runtime(s){
  const noop=()=>{};
  const game=Expedition.create({current:()=>s,log:noop,sound:{play:noop},damage:n=>s.player.health-=n,
    healLimit:()=>30,advanceTurn:noop,strike:(e,n)=>e.hp-=n});
  return game;
}
test("All ten landmarks have reachable exits and both storeys survive a save round trip",()=>{
  const profile=profiles.nachtlande;
  assert.equal(new Set(profile.floors.map(f=>f.architecture)).size,10);
  for(const [depth,floor] of profile.floors.entries())for(let i=0;i<12;i++){
    const s=stateFor("nachtlande",String(i));
    s.depth=depth;
    const l=s.level=Chronicle.decorate(s,Dungeon.generate(floor,s.seed,depth));
    const reachable=Dungeon.distances(l,l.start.x,l.start.y);
    for(const t of [l.exit,...l.items,...l.enemies,...(l.stairs??[])])assert(reachable.has(Dungeon.key(t.x,t.y)));
    if(floor.architecture==="library")assert(l.props.some(t=>t.type==="secret"));
    if(floor.architecture==="abyss"){
      assert(!Dungeon.isFloor(l,l.start.x-1,l.start.y-4));
      assert(Dungeon.gap(l,l.start.x-1,l.start.y-4));
      assert(!runtime(s).drill(l.start.x-1,l.start.y-4));
      assert(Dungeon.isFloor(l,l.start.x,l.start.y-4));
    }
    if(!l.stairs)continue;
    assert(!Chronicle.changeStorey(s));
    const ground=structuredClone(l);
    Object.assign(s.player,l.stairs[0]);
    assert(Chronicle.changeStorey(s));
    assert(l.upper);
    assert(Dungeon.distances(l,l.start.x,l.start.y).has(Dungeon.key(l.exit.x,l.exit.y)));
    l.items[0].open=true;
    const saved=Characters.validateRun(JSON.parse(JSON.stringify(s)),profiles);
    assert.deepEqual(saved,s);
    Object.assign(saved.player,l.stairs[1]);
    assert(Chronicle.changeStorey(saved));
    assert.deepEqual(saved.level.enemies,ground.enemies);
    assert.deepEqual(saved.level.grid,ground.grid);
    assert(saved.level.other.items[0].open);
    const corrupt=structuredClone(saved);
    corrupt.level.other.grid[1].pop();
    assert.throws(()=>Characters.validateRun(corrupt,profiles));
  }
});
test("Impact effects wait for contact, keep skeletons fighting and save border marks",()=>{
  const s=stateFor();
  const l=s.level;
  Impacts.clear();
  Impacts.wall(l,{...l.start,dir:2},"hole",6);
  assert.equal(l.marks[0].y,l.grid.length-1);
  const e=l.enemies[0];
  e.kind="skeleton";e.hp=4;
  Impacts.hit(s,e,"sword",500,true);
  assert.equal(e.hp,4);
  assert(e.headless);
  assert.equal(Impacts.frame(499).visible.length,0);
  assert(Impacts.frame(520).visible.some(v=>v.mode==="head"&&!v.headless));
  assert(Impacts.frame(521).shake>0);
  for(let i=0;i<300;i++)Impacts.mark(l,e.x,e.y,"blood");
  assert.equal(l.marks.length,256);
  Impacts.wall(l,{...l.start,dir:2},"hole",6);
  assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
  l.marks[0].x=100;
  assert.throws(()=>Characters.validateRun(s,profiles));
  assert.equal(Impacts.frame(2000).visible.length,0);
});
test("Frozen, burnt, electrified and boss deaths have distinct finishes",()=>{
  const s=stateFor();
  for(const [kind,w,expected] of [["rat","eye","ice"],["rat","maw","ash"],["rat","storm","shock"],
    ["boss","axe","king"],["god","axe","halo"],["cathedral","axe","cathedral"]]){
    Impacts.clear();
    Impacts.hit(s,{...s.level.start,kind,hp:0},w,0);
    assert.equal(Impacts.frame(100).visible[0].mode,expected);
  }
});
test("Knockback stops at traps, walls, companions and doors",()=>{
  const s=stateFor("wurzeldom");
  const {level:l,player:p}=s;
  const e={x:p.x,y:p.y-1,hp:30,kind:"sentinel"};
  const landing={x:p.x,y:p.y-2};
  l.enemies=[e];l.props=[];l.traps=[{...landing,active:true,damage:5}];
  const push=(guards=[])=>Combat.repel(l,p,[e],p,(v,n)=>v.hp-=n,guards);
  push([landing]);assert.equal(e.y,p.y-1);
  push();assert.equal(e.y,landing.y);
  runtime(s).finishTurn();
  assert.equal(e.hp,21);assert(!l.traps[0].active);
  l.props=[{x:e.x,y:e.y-1,type:"door"}];
  push();assert.equal(e.hp,17);
  l.props=[];l.grid[e.y-1][e.x]=1;
  push();assert.equal(e.hp,13);
  l.grid[e.y-1][e.x]=0;
  push();assert.equal(e.y,p.y-4);
});
test("Bomb debris includes oil kills and shattered wood, but no survivors or old corpses",()=>{
  const s=stateFor("wurzeldom");
  const {level:l}=s;
  const {x,y}=l.start;
  l.props=[
    {x,y:y-2,type:"door"}, {x,y:y-3,type:"barricade"},
    {x,y:y-4,type:"oil"}, {x,y:y-5,type:"door"}
  ];
  l.enemies=[
    {x,y:y-5,kind:"slime",growth:2,hp:3},
    {x,y:y-6,kind:"slime",hp:42},
    {x,y:y-4,kind:"slime",hp:0}
  ];
  const area=new Set(l.props.slice(0,3).map(t=>Dungeon.key(t.x,t.y)));
  const targets=Combat.blastTargets(l,area);
  assert.deepEqual(targets.destroyed(),[]);
  runtime(s).environment("bomb",area);
  assert.equal(l.enemies[1].hp,24);
  assert.deepEqual(targets.destroyed(),[
    {x,y:y-5,sprite:"slime",growth:2,debris:"enemy"},
    {x,y:y-2,sprite:"door",debris:"wood"},
    {x,y:y-3,sprite:"barricade",debris:"wood"}
  ]);
});
test("Legacy hallucinations and supplies are retired once, including on the return floor",()=>{
  const s=stateFor();
  const old=stateFor("gruft","Echo","divine");
  assert(!("madness" in old.meta));
  assert(!old.meta.bag.includes("salt"));
  s.meta.madness=100;
  s.meta.bag.push("salt","salt");
  s.level.props.push({...s.level.start,type:"phantom",ttl:9});
  s.level.enemies[0].stolen="salt";
  s.log=["Beute gefunden.","Wahn · 100/100"];
  s.meta.secret=true;
  s.meta.home={...s.level.start,dir:0};
  s.meta.returnLevel=structuredClone(s.level);
  s.level.theme="iron";
  const restored=Characters.validateRun(s,profiles);
  assert(!("madness" in restored.meta));
  assert.equal(restored.player.potions,5);
  assert.deepEqual(restored.log,["Beute gefunden."]);
  for(const l of [restored.level,restored.meta.returnLevel]){
    assert(!l.props.some(t=>t.type==="phantom"));
    assert.equal(l.enemies[0].stolen,"potion");
  }
  assert.deepEqual(Characters.validateRun(structuredClone(restored),profiles),restored);
  const game=runtime(restored);
  for(let turn=1;turn<=160;turn++){restored.turns=turn;game.tick();}
  assert(!("madness" in restored.meta));
  assert(!restored.level.props.some(t=>t.type==="phantom"));
});
test("Seed, profile and mode reproduce the same level with props and creatures",()=>{
  for(const id of Object.keys(profiles))for(let i=0;i<20;i++){
    const s=stateFor(id,String(i));
    assert.deepEqual(s.level,stateFor(id,String(i)).level);
    const game=runtime(s);
    for(const n of [8,15,16,24,30,32]){s.turns=n;game.tick();}
    const {x,y}=s.level.exit;
    assert(Dungeon.distances(s.level,s.player.x,s.player.y).has(Dungeon.key(x,y)));
    assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
  }
});
test("Room and corridor changes are repeatable and independent of gameplay placement",()=>{
  for(const profile of Object.values(profiles)){
    const floor=profile.floors[0];
    for(let i=0;i<20;i++){
      const level=Dungeon.generate(floor,String(i),0);
      const ids=new Set(level.sections.flatMap((row,y)=>row.filter((_,x)=>!level.grid[y][x])));
      assert.equal(level.sections[level.start.y][level.start.x],1);
      assert([...ids].some(id=>id>=4),"high room missing");
      assert([...ids].some(id=>id===0||id===2||id===3),"passage missing");
      const {sections,...rest}=level;
      assert.deepEqual(rest,Dungeon.generate({...floor,variety:false},String(i),0));
      assert.deepEqual(sections,Dungeon.generate(floor,String(i),0).sections);
    }
  }
});
test("Save validation preserves section IDs after a wall changes and rejects unknown types",()=>{
  const s=stateFor();
  const plan=structuredClone(s.level.sections);
  const x=s.level.grid[2].indexOf(1,1);
  if(x<s.level.grid[2].length-1)s.level.grid[2][x]=0;
  assert.deepEqual(Characters.validateRun(structuredClone(s),profiles).level.sections,plan);
  s.level.sections[1][1]=99;
  assert.throws(()=>Characters.validateRun(s,profiles));
});
test("A 1.5 expedition keeps its map, monster health, guard and seed",()=>{
  const s=stateFor();
  delete s.meta;
  delete s.player.build;
  s.level=Dungeon.generate(profiles.gruft.floors[0],s.seed,0);
  delete s.level.sections;
  s.level.enemies[0].hp=1;
  s.player.guard={...s.level.start,kind:"rat",hp:4};
  const restored=Characters.validateRun(s,profiles);
  assert.deepEqual(restored.level.enemies,s.level.enemies);
  assert.deepEqual(restored.player.guard,s.player.guard);
  assert.equal(restored.meta.mode,"normal");
  assert(restored.level.props.some(t=>t.type==="trader"));
});
test("Reject invalid imports and keep iron runs out of the manual archive",()=>{
  for(const change of [
    s=>s.level.grid[0][1]=0, s=>s.level.enemies[0].kind="unknown", s=>s.meta.bag.push("unknown"),
    s=>s.player.build.skills=[1], s=>s.meta.gear=["mail","mail"], s=>s.meta.mode="iron",
    s=>s.meta.secret=true, s=>s.player.guard={kind:"god",x:3,y:3,hp:3}
  ]) {
    const s=stateFor();change(s);
    assert.throws(()=>Characters.validateRun(s,profiles));
  }
  assert.equal(Characters.validateRun(stateFor("gruft","test","iron"),profiles,true).meta.mode,"iron");
});
test("Custom maps need a sealed border, one entrance and a reachable exit",()=>{
  const rows=Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>x*y===0||x===14||y===14?"#":"."));
  rows[2][4]="S";rows[12][8]="X";rows[6][5]="cathedral";rows[3][2]="trader";
  assert.equal(Chronicle.custom(rows,"iron").enemies[0].kind,"cathedral");
  rows[9].fill("#");
  assert.throws(()=>Chronicle.custom(rows,"iron"));
  rows[9][7]=".";rows[0][1]=".";
  assert.throws(()=>Chronicle.custom(rows,"iron"));
});
test("Each plague strikes once. Camp resources and mutations survive serialization",()=>{
  const s=stateFor(), game=runtime(s);
  s.meta.clock=true;
  s.meta.bag.push("leash");game.use("leash");
  for(const kind of ["rat","slime"])assert(game.companion({...s.level.start,kind,hp:3}));
  assert(!game.companion({...s.level.start,kind:"rat",hp:3}));
  const g=s.player.guard;
  s.level.props.push({...s.level.start,type:"corpse"});
  game.feed(g);g.mutation="fang";g.order="stay";
  assert.equal(g.hp,Chronicle.guardMax(g));
  for(let turn=35;turn<=245;turn+=35){s.turns=turn;game.tick();}
  assert.equal(new Set(s.meta.curses).size,7);
  assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
});
test("Oil, water, traps, noise and the faceless enemy react to the player",()=>{
  const s=stateFor(), game=runtime(s), {level:l,player:p}=s;
  const t=Expedition.front(p,2);
  l.props=[{...t,type:"oil"}];
  const e={...t,kind:"faceless",hp:100};
  l.enemies=[e];
  assert(game.special(e,new Map()));
  p.dir=1;assert(!game.special(e,new Map()));p.dir=0;
  game.environment("maw");assert.equal(e.hp,82);
  l.props=[{...t,type:"water"}];game.environment("storm");assert.equal(e.hp,67);
  l.traps=[{...t,active:true,damage:5}];game.finishTurn();assert.equal(e.hp,58);
  game.noise();assert.equal(s.meta.lure.x,p.x);
  assert(!game.drill(0,p.y));
});
test("Thief flees, jaws grow and gravediggers raise fallen enemies",()=>{
  const s=stateFor(), game=runtime(s), l=s.level;
  const thief={kind:"thief",hp:11,...Expedition.front(s.player,2)};
  const jaws={kind:"jaws",hp:20,...Expedition.front(s.player,1)};
  l.enemies=[thief,jaws];
  game.onHit(thief);assert(thief.stolen);
  assert(game.special(jaws,new Map()));assert.equal(jaws.hp,31);
  assert.equal(thief.hp,0);
  l.props=[{...Expedition.front(s.player,3),type:"corpse",kind:"rat"}];
  assert(game.special({...jaws,kind:"digger"},new Map()));
  assert(l.enemies.some(e=>e.kind==="rat"&&e.hp>0));
});
