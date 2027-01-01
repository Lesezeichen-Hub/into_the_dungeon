const test = require("node:test");
const assert = require("node:assert/strict");
global.window = global;
require("../sanctums.js");
require("../boss-entrance.js");
for (const name of ["config", "dungeon", "myths", "forge", "chronicle", "depths", "phenomena", "milestones", "collection", "combat", "characters", "expedition", "impacts","cabinet"]) require("../" + name + ".js");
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
test("Monster sightings, boss heads and per-weapon rewards persist across runs",()=>{
  const storage=new Map(),messages=[];
  const load=()=>DungeonCollection.create("collection",m=>messages.push(m),{
    getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)
  });
  const c=load(),s=stateFor();
  assert.equal(Object.keys(DungeonCollection.entries).length,33);
  assert(!c.equip("axe","ghost"));
  c.discover(s,{kind:"rat"});
  c.discover(s,{kind:"rat",variant:"plague"});
  c.discover(s,{kind:"boss"});
  assert.equal(c.data.trophies.size,0);
  assert.deepEqual([...c.data.seen],["rat","plague","boss"]);
  const n=messages.length;
  c.discover(s,{kind:"rat"});
  assert.equal(messages.length,n);
  c.slay(s,{kind:"rat"});
  assert.equal(c.data.trophies.size,0);
  s.player.health=1;
  c.slay(s,{kind:"boss"});
  c.slay(s,{kind:"boss"});
  assert(c.data.earned.has("brink"));
  assert(!c.unlocked("crown"));
  for(const [profile,theme,kind] of [["vesper","gallows","skeleton"],["schacht","ink","slime"],["wurzeldom","moss","god"]]){
    s.profile=profile;s.level.theme=theme;
    c.discover(s,{kind});
    c.slay(s,{kind:"boss"});
  }
  c.slay(s,{kind:"god"});
  c.slay(s,{kind:"cathedral"});
  for(const kind of Object.keys(Myths.all))c.slay(s,{kind});
  assert(c.data.earned.has("myths"));
  assert.deepEqual(c.data.trophies,new Set(DungeonCollection.heads));
  assert(c.data.earned.has("crown")&&c.data.earned.has("witness"));
  assert(c.data.seen.has("lurker")&&c.data.seen.has("penitent"));
  assert(c.equip("axe","ghost")&&c.equip("sword","blood")&&c.equip("hand","crown"));
  const fresh=load();
  assert.deepEqual(fresh.data,c.data);
  const run=stateFor("gruft","A","endless");
  run.player.guard={kind:"swarm"};
  run.depth=8;fresh.check(run);
  assert(fresh.data.seen.has("swarm"));
  assert(!fresh.equip("organ","void"));
  run.depth++;fresh.check(run);
  fresh.check(stateFor());
  assert(fresh.equip("organ","void"));
  assert.equal(load().data.best,10);
  assert(load().data.earned.has("abyss"));
});
test("All eight saga floors place an accessible named boss, including the oracle's chamber",()=>{
  const found=new Set();
  for(const [depth,floor] of profiles.sagen.floors.entries()){
    for(let i=0;i<12;i++){
      const s=stateFor("sagen","Myth"+i,i%2?"normal":"divine");
      s.depth=depth;
      s.level=Chronicle.decorate(s,Dungeon.generate(Chronicle.floorFor(profiles.sagen,s),s.seed,depth));
      const l=s.level;
      Object.assign(s.player,l.start);
      const leaders=l.enemies.filter(e=>Chronicle.boss(e.kind));
      assert.equal(leaders.length,1);
      const [e]=leaders;
      assert.equal(e.kind,floor.boss);
      assert.equal(e.hp,Myths.all[e.kind].hp);
      found.add(e.kind);
      assert.equal(DungeonCollection.identify(s,e),e.kind);
      assert(DungeonCollection.name(s,e).length>4);
      if(e.kind==="oracle")assert.equal(l.architecture,"tentacles");
      const reach=Dungeon.distances(l,l.start.x,l.start.y);
      for(const t of [e,l.exit,...(l.stairs??[])])assert(reach.has(Dungeon.key(t.x,t.y)));
      const loaded=Characters.validateRun(JSON.parse(JSON.stringify(s)),profiles);
      assert.equal(loaded.level.enemies[0].bossMark,e.bossMark);
    }
  }
  assert.deepEqual(found,new Set(Object.keys(Myths.all)));
});
test("Myth domains keep the boss in sight, the side passages connected and their layout on reload",()=>{
  const profile=profiles.sanctums;
  assert.deepEqual(new Set(profile.floors.map(f=>f.sanctum)),new Set(Object.keys(Myths.all)));
  for(const [depth,f] of profile.floors.entries())for(let i=0;i<10;i++){
    const s=stateFor("sanctums","Domain"+i,i%2?"normal":"divine");
    s.depth=depth;
    const floor=Chronicle.floorFor(profile,s);
    const l=s.level=Chronicle.decorate(s,Dungeon.generate(floor,s.seed,depth));
    const {x,y}=l.start;
    Object.assign(s.player,l.start);
    Phenomena.prepare(s);
    Depths.prepare(s);
    const plan=Sanctums.plans[f.boss];
    assert.equal(Dungeon.entrance(floor).height,plan.height);
    assert.equal(l.sanctum,f.boss);
    assert(plan.rows.every(row=>row.length===11));
    const e=l.enemies.find(t=>t.kind===f.boss);
    assert.deepEqual([e.x,e.y],[x,y-plan.dais]);
    for(let j=y;j>e.y;j--){
      assert(Dungeon.isFloor(l,x,j));
      assert(![...l.props,...l.enemies,...l.items,...l.traps].some(t=>Dungeon.at(t,x,j)),f.name);
    }
    const reach=Dungeon.distances(l,x,y);
    assert.equal(reach.size,l.grid.flat().filter(n=>!n).length,f.name);
    for(const t of [e,l.exit,...l.items,...l.torches,...l.traps])assert(reach.has(Dungeon.key(t.x,t.y)));
    assert.deepEqual(Characters.validateRun(structuredClone(s),profiles).level,l);
  }
});
test("A cinematic starts only for an exposed living boss and is remembered across save/load",()=>{
  const s=stateFor("sanctums"),l=s.level,p=s.player,e=l.enemies[0];
  const blocked=(x,y)=>l.props.some(t=>t.type==="door"&&Dungeon.at(t,x,y));
  const find=()=>BossEntrance.find(s,blocked);
  assert(BossEntrance.duration>=3000&&BossEntrance.duration<=5000);
  assert.equal(find(),e);
  p.dir=1;
  assert.equal(find(),undefined);
  p.dir=0;
  l.props.push({x:p.x,y:p.y-2,type:"door"});
  assert.equal(find(),undefined);
  l.props.pop();
  l.grid[p.y-2][p.x]=1;
  assert.equal(find(),undefined);
  l.grid[p.y-2][p.x]=0;
  e.announced=true;
  const restored=Characters.validateRun(JSON.parse(JSON.stringify(s)),profiles);
  assert.equal(BossEntrance.find(restored,blocked),undefined);
  delete e.announced;
  e.hp=0;
  assert.equal(find(),undefined);
  e.hp=1;e.kind="rat";
  assert.equal(find(),undefined);
  e.kind="god";p.dir=2;
  e.y=p.y-1;
  assert.equal(find(),e);
});
test("Each domain opens with the correct cinematic, including at night",()=>{
  for(const [depth,f] of profiles.sanctums.floors.entries()){
    const s=stateFor("sanctums");
    s.depth=depth;
    s.level=Chronicle.decorate(s,Dungeon.generate(f,s.seed,depth));
    s.level.phenomenon={kind:"night",turns:0};
    assert.equal(BossEntrance.find(s,()=>false).kind,f.boss);
  }
});
test("Baphomet's pews leave side aisles and a usable altar. Special modes keep their own maps",()=>{
  const s=stateFor("sanctums"),l=s.level,{x,y}=l.start;
  for(const sign of [-1,1])for(const d of [2,4,6]){
    assert(!Dungeon.isFloor(l,x+sign,y-d));
    assert(!Dungeon.isFloor(l,x+2*sign,y-d));
    assert(Dungeon.isFloor(l,x+3*sign,y-d));
    assert(Dungeon.isFloor(l,x+sign,y-d+1));
  }
  const altar=l.props.find(t=>t.type==="altar");
  assert(Dungeon.at(altar,x,y-9));
  s.player.y=y-8;
  runtime(s).useSite("altar");
  assert(!l.props.includes(altar));
  assert.equal(s.player.health,20);
  assert.throws(()=>Characters.validateRun({...s,level:{...l,sanctum:"krampus"}},profiles));
  for(const mode of ["editor","arena","endless"]){
    s.meta=Chronicle.newMeta(mode,false,s.seed,null);
    assert.equal(Chronicle.floorFor(profiles.sanctums,s).sanctum,undefined);
  }
  s.meta.secret=true;
  assert.equal(Chronicle.floorFor(profiles.sanctums,s).sanctum,undefined);
});
test("Visitors appear in established profiles and every endless tour has a tentacle boss floor",()=>{
  for(const [id,floors] of Object.entries(DUNGEON_CONFIG.encounters)){
    const s=stateFor(id);
    for(const [number,kind] of Object.entries(floors)){
      s.depth=Number(number)-1;
      const f=Chronicle.floorFor(profiles[id],s);
      assert.equal(f.boss,kind);
      const l=Chronicle.decorate(s,Dungeon.generate(f,s.seed,s.depth));
      assert(l.enemies.some(e=>e.kind===kind));
      assert(!profiles[id].floors[s.depth].boss);
    }
  }
  const s=stateFor("sagen","Void","endless");
  let visits=0;
  const tour=Dungeon.sections.filter(t=>t?.architecture&&t.architecture!=="lake").length+1;
  for(s.depth=0;s.depth<=10*tour;s.depth++){
    const floor=Chronicle.floorFor(profiles.sagen,s);
    assert.equal(Boolean(floor.boss),(s.depth+1)%5===0);
    if(floor.architecture==="tentacles"){assert.equal(floor.boss,"oracle");visits++;}
  }
  assert.equal(visits,10);
});
test("Aimed moves give one turn to dodge, respect doors, and resume after loading",()=>{
  for(const kind of Object.keys(Myths.all)){
    const s=stateFor("sagen","Windup");
    const {x,y}=s.player;
    const e={kind,x,y:y-2,hp:Myths.all[kind].hp};
    s.level.enemies=[e];s.level.props=[{type:"door",x,y:y-1}];
    const game=runtime(s),paths=new Map();
    assert.equal(game.special(e,paths),false);
    s.level.props=[];
    assert(game.special(e,paths));
    assert.deepEqual(e.aimAt,{x,y});
    assert.equal(s.player.health,25);
    const restored=Characters.validateRun(JSON.parse(JSON.stringify(s)),profiles);
    const enemy=restored.level.enemies[0];
    restored.player.gold=7;
    assert(runtime(restored).special(enemy,paths));
    assert(restored.player.health<25);
    assert.equal(restored.player.gold,kind==="krampus"?2:7);
    assert.equal(enemy.aimAt,undefined);
    if(Myths.all[kind].charge){
      assert.equal(enemy.y,y-1);
      assert(enemy.recover);
    }
    if(kind==="medusa")s.player.dir=2;
    else s.player.x++;
    assert(game.special(e,paths));
    assert.equal(s.player.health,25);
    e.aimAt={x:999,y};
    assert.throws(()=>Characters.validateRun(s,profiles));
  }
});
test("Only a credited myth kill awards its weapon, including trophies earned before the update",()=>{
  const rows=new Map([["wall",JSON.stringify({trophies:["troll"]})]]);
  const storage={getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v)};
  const load=()=>DungeonCollection.create("wall",undefined,storage);
  const s=stateFor(),c=load();
  const ids=Dungeon.bossWeapons;
  assert.deepEqual(ids.map(id=>Dungeon.weapons[id].boss),Object.keys(Myths.all));
  assert(!ids.some(id=>s.player.owned.includes(id)));
  c.check(s);
  assert.deepEqual(s.player.owned.filter(id=>ids.includes(id)),["club"]);
  assert(!c.equip("longbow","base"));
  c.slay(s,{kind:"boss"});
  for(const [index,id] of ids.entries()){
    const enemy={kind:Dungeon.weapons[id].boss};
    c.discover(s,enemy);
    if(index)assert(!s.player.owned.includes(id));
    c.slay(s,enemy);
    c.slay(s,enemy);
    assert(c.equip(id,"base"));
    assert.deepEqual(s.player.owned.filter(k=>ids.includes(k)),ids.slice(0,index+1));
    s.player.weapon=id;
    const restored=Characters.validateRun(structuredClone(s),profiles);
    load().check(restored);
    assert.equal(restored.player.weapon,id);
  }
  const next=stateFor("gruft","Next","endless");
  load().check(next);
  assert(ids.every(id=>next.player.owned.includes(id)));
  s.meta.forge.made=Object.keys(Dungeon.weapons).filter(id=>!ids.includes(id));
  c.check(s);
  assert(c.data.earned.has("master"));
});

test("All divine weapons are available without leaking into an imported expedition",()=>{
  const rows=new Map(),storage={getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v)};
  const divine=DungeonCollection.create("wall",undefined,storage,true);
  const normal=DungeonCollection.create("wall",undefined,storage);
  const s=stateFor("gruft","Hades","divine");
  divine.check(s);
  for(const id of Dungeon.bossWeapons){
    assert(Forge.craft(s,id));
    Forge.toggle(s,id);
  }
  s.player.weapon="sabbath";
  divine.slay(s,{kind:"baphomet"});
  const imported=Characters.validateRun(structuredClone(s),profiles);
  imported.meta.mode="normal";
  normal.check(imported);
  assert.equal(imported.player.weapon,"sword");
  assert(!Dungeon.bossWeapons.some(id=>imported.player.owned.includes(id)));
  assert.deepEqual(imported.meta.forge.made,[]);
  assert.deepEqual(imported.meta.forge.off,[]);
  assert.equal(normal.data.trophies.size,0);
  assert(!rows.has("wall"));
});

function cabinet(){
  const rows=new Map();
  const storage={getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v)};
  return (divine=false)=>DungeonCollection.create("cabinet",undefined,storage,divine);
}
test("Each weapon has its own persistent mastery and only its owner gains the four animated skins",()=>{
  const load=cabinet(),c=load(),s=stateFor();
  assert.deepEqual(Object.keys(Milestones.tasks),Object.keys(Dungeon.weapons));
  const skins=Object.keys(DungeonCollection.styles).filter(id=>DungeonCollection.styles[id].motion);
  assert.equal(skins.length,4);
  const hits={hits:2,kills:5,moved:2,heal:5,frozen:true};
  const targets=Array.from({length:5},(_,i)=>({x:s.player.x,y:s.player.y-5-i,aimAt:{x:1,y:2},frozen:1}));
  for(const [id,[,max]] of Object.entries(Milestones.tasks)){
    if(Dungeon.weapons[id].boss)c.slay(s,{kind:Dungeon.weapons[id].boss});
    assert(!c.equip(id,"souls"));
    c.action(s,{kind:id,targets:[]},hits);
    assert.equal(c.data.legacy.counts[id],0);
    for(let i=1;i<=max;i++){
      s.turns++;
      const a={kind:id,targets};
      const stats=id==="hook"?{...hits,kills:0}:hits;
      c.action(s,a,stats);
      c.action(s,a,stats);
      assert.equal(c.data.legacy.counts[id],i);
    }
    for(const style of skins)assert(c.equip(id,style));
    assert.equal(load().data.skins[id],"veins");
  }
  assert.equal(Milestones.mastered(load().data),20);
  assert(c.selectMask("reaper"));
  assert.equal(load().data.mask,"reaper");
});
test("Gold sightings persist, the roll is seeded and unrelated enemy types remain ordinary",()=>{
  const load=cabinet(),c=load(),kinds=new Set();
  for(let i=0;i<300&&kinds.size<Milestones.gilded.length;i++){
    const s=stateFor("abgruende","Gold"+i);
    const copy=structuredClone(s);
    Milestones.markGold(s);Milestones.markGold(copy);
    assert.deepEqual(copy.level.enemies,s.level.enemies);
    for(const e of s.level.enemies)if(e.gilded){
      kinds.add(e.kind);c.discover(s,e);
      assert(!e.variant);
    }
    assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
  }
  assert.deepEqual(kinds,new Set(Milestones.gilded));
  assert.deepEqual(new Set(load().data.legacy.gold),kinds);
  assert(c.selectMask("oracle"));
  const s=stateFor("sagen");
  s.level.enemies[0].gilded=true;
  assert.throws(()=>Characters.validateRun(s,profiles));
});
test("UTC Monday trials have stable profiles, distinct rules, saved goals and one medal per week",()=>{
  const start=Date.parse("2026-12-28T00:00:00Z");
  const load=cabinet(),c=load(),names=new Set();
  assert(!c.selectMask("sun"));
  for(let i=0;i<4;i++){
    const d=start+i*604800000;
    const week=Milestones.week(new Date(d));
    names.add(week.name);
    assert.equal(week.seed,Milestones.week(new Date(d+604799999)).seed);
    assert.notEqual(week.seed,Milestones.week(new Date(d-1)).seed);
    const s=stateFor(week.profile,week.seed,"weekly"),profile=profiles[s.profile];
    assert.notDeepEqual(Chronicle.floorFor(profile,s),profile.floors[0]);
    assert.equal(Milestones.trial(Characters.validateRun(structuredClone(s),profiles)).name,week.name);
    s.status="won";s.meta.hands=1;c.check(s);
    assert.equal(c.data.legacy.weeks.length,i);
    s.meta.hands=0;s.meta.kills=12;s.meta.forge.made=["sword"];s.player.gold=101;
    c.check(s);c.check(s);
    assert.equal(load().data.legacy.weeks.length,i+1);
    s.seed="bad";assert.throws(()=>Characters.validateRun(s,profiles));
  }
  assert.equal(names.size,4);
  assert(c.selectMask("sun"));
});
test("Secret outcomes follow choices, ranking is bounded and replaying a result never duplicates it",()=>{
  const load=cabinet(),c=load(),s=stateFor();
  assert.equal(Milestones.ending(s),null);
  s.status="won";
  const finish=id=>{assert.equal(Milestones.ending(s),id);c.check(s);c.check(s);};
  finish("dawn");s.player.guard={kind:"rat",hp:1};finish("pact");
  s.player.gold=200;finish("debt");
  s.meta.forge.made=["sword","organ","maw"];finish("smith");
  s.meta.hands=5;finish("wrath");s.meta.extra=[{kind:"rat",hp:1}];finish("mercy");
  assert.equal(load().data.legacy.ends.length,6);
  assert.equal(load().data.legacy.records.length,1);
  for(let i=0;i<14;i++){s.meta.id="run"+i;s.player.gold+=10;c.check(s);}
  const l=load().data.legacy;
  assert.equal(l.records.length,10);
  assert.equal(l.records[0].id,"run13");
  assert.deepEqual(l.treasures,["crown"]);
  s.meta.mode="arena";assert.equal(Milestones.ending(s),null);
  c.loot("axe");c.loot("mask");
  assert(load().data.legacy.gear.includes("axe"));
  assert(load().data.legacy.relics.includes("mask"));
});
test("Divine trophies, masteries, masks and endings never award real medals or scores",()=>{
  const load=cabinet(),god=load(true),s=stateFor("gruft","God","divine");
  assert.equal(Milestones.mastered(god.data),20);
  for(const id of Object.keys(Milestones.masks))assert(god.selectMask(id));
  assert.equal(god.data.legacy.gold.length,4);
  assert.equal(god.data.legacy.ends.length,6);
  assert.equal(god.data.legacy.relics.length,16);
  s.status="won";god.check(s);
  assert.equal(load(true).data.legacy.records.length,0);
  const normal=load();
  assert.equal(Milestones.mastered(normal.data),0);
  assert.equal(normal.data.mask,"base");
  for(const k of ["weeks","records","gold","ends","gear","treasures"])assert.deepEqual(normal.data.legacy[k],[]);
});
test("Divine trophies, seals, skins and kills never change the earned collection",()=>{
  const rows=new Map();
  const storage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};
  const load=divine=>DungeonCollection.create("cabinet",undefined,storage,divine);
  const earned=load(false);
  assert(!earned.attune("abyss")&&!earned.equip("axe","void"));
  earned.award("hound");
  assert(earned.attune("hound"));
  const snapshot=rows.get("cabinet");
  const divine=load(true);
  assert.deepEqual(divine.data.trophies,new Set(DungeonCollection.heads));
  assert.deepEqual(divine.data.seen,new Set(Object.keys(DungeonCollection.entries)));
  assert.deepEqual(divine.data.earned,new Set(Object.keys(DungeonCollection.secrets)));
  for(const id of Object.keys(DungeonCollection.seals))assert(divine.attune(id));
  for(const id of Object.keys(DungeonCollection.styles))assert(divine.equip("axe",id));
  assert(!divine.attune("constructor"));
  const s=stateFor("gruft","Hades","divine");
  s.level.enemies.push({kind:"god",x:2,y:3,hp:3});
  divine.check(s);
  divine.slay(s,s.level.enemies.at(-1));
  assert.deepEqual(load(true).data,divine.data);
  assert.equal(rows.get("cabinet"),snapshot);
  assert.deepEqual(load(false).data,earned.data);
  assert(earned.attune(null));
  assert.equal(load(false).data.seal,null);
  rows.set("cabinet",JSON.stringify({seal:"abyss",marks:{boss:10},skins:{axe:"void"}}));
  const invalid=load(false);
  assert.equal(invalid.data.seal,null);
  assert.equal(invalid.data.skins.axe,"base");
  assert.deepEqual(invalid.data.marks,{});
});
test("Boss names follow their owner through movement, reload and the trophy wall",()=>{
  const s=stateFor("gruft","Grave"),c=DungeonCollection.create("test",undefined,{getItem:()=>null,setItem:()=>{}});
  const a={...s.level.start,kind:"boss",hp:29},b={...a,y:a.y-1};
  s.level.enemies=[a,b];
  const before=structuredClone(s);
  c.check(s);
  const first=DungeonCollection.name(s,a),second=DungeonCollection.name(s,b);
  assert.notEqual(first,second);
  assert.equal(first,DungeonCollection.name(before,before.level.enemies[0]));
  assert.equal(s.meta.rolls,before.meta.rolls);
  s.turns++;a.y-=2;
  const save=JSON.parse(JSON.stringify(s));
  const restored=Characters.validateRun(structuredClone(save),profiles);
  assert.equal(DungeonCollection.name(restored,restored.level.enemies[0]),first);
  c.slay(s,a);
  assert.equal(DungeonCollection.bossName("boss",c.data.marks.boss),first);
  c.slay(s,b);
  assert.equal(DungeonCollection.bossName("boss",c.data.marks.boss),second);
  assert.equal(c.data.trophies.size,1);
  assert(c.attune("collector"));
  save.level.enemies[0].bossMark="edited";
  assert.throws(()=>Characters.validateRun(save,profiles));
});
test("Seal contact and boss victory start at impact and end without altering combat state",()=>{
  Impacts.clear();
  const e={kind:"god",bossMark:51,x:3,y:7,hp:0};
  const before=structuredClone(e);
  Impacts.strike(e,22,"axe",400,true,"forge");
  assert.equal(Impacts.frame(399).visible.length,0);
  const frame=Impacts.frame(400);
  assert.equal(frame.visible[0].execution,true);
  assert.equal(frame.visible[0].seal,"forge");
  assert.equal(frame.visible[0].amount,22);
  assert(frame.shake>0);
  assert.equal(Impacts.frame(1850).visible.length,0);
  assert.deepEqual(e,before);
});
test("Damaged or unavailable collection storage never blocks play or equips locked looks",()=>{
  const invalid=DungeonCollection.create("x",undefined,{getItem:()=>JSON.stringify({
    best:-1,seen:["constructor","no"],trophies:["rat"],earned:["unknown"],skins:{sword:"void"}
  })});
  assert.equal(invalid.data.skins.sword,"base");
  assert.equal(invalid.data.seen.size+invalid.data.trophies.size+invalid.data.earned.size+invalid.data.best,0);
  const memory=DungeonCollection.create("x",undefined,{getItem:()=>"{",setItem(){throw Error("quota");}});
  memory.check({...stateFor(),status:"dead"});
  assert(memory.data.earned.has("dead")&&!memory.data.saved);
});
test("Seeded endless tours rotate all dry landmarks, scale danger and survive saving",()=>{
  const sites=Dungeon.sections.filter(t=>t?.architecture&&t.architecture!=="lake").map(t=>t.architecture);
  for(const profile of ["gruft","vesper","schacht","nachtlande","wurzeldom"]){
    const s=stateFor(profile,"Down","endless"),route=[];
    for(let depth=1;depth<=2*(sites.length+1);depth++){
      s.depth=depth;
      const floor=Chronicle.floorFor(profiles[profile],s);
      assert.deepEqual(floor,Chronicle.floorFor(profiles[profile],s));
      route.push(floor.architecture);
      const level=s.level=Chronicle.decorate(s,Dungeon.generate(floor,s.seed,depth));
      Object.assign(s.player,level.start);
      assert.equal(level.architecture,floor.architecture);
      assert.equal(level.enemies.some(e=>Chronicle.boss(e.kind)),(depth+1)%5===0);
      for(const e of [...level.enemies,...(level.other?.enemies??[])])assert.equal(e.hp,Dungeon.bestiary[e.kind].hp+depth*2+(e.variant?2:0));
      const reachable=Dungeon.distances(level,s.player.x,s.player.y);
      for(const t of [level.exit,...(level.stairs??[])])assert(reachable.has(Dungeon.key(t.x,t.y)));
      const data=JSON.parse(JSON.stringify(s));
      assert.deepEqual(Characters.validateRun(structuredClone(data),profiles),data);
    }
    for(let i=0;i<route.length;i+=sites.length+1){
      assert.deepEqual(new Set(route.slice(i,i+sites.length)),new Set(sites));
      assert.equal(route[i+sites.length],undefined);
    }
    delete s.meta.descent;
    assert.equal(Chronicle.floorFor(profiles[profile],s),profiles[profile].floors[s.depth%profiles[profile].floors.length]);
  }
});
test("Rare variants respect regional forms and reject mismatched saves",()=>{
  const found=new Set();
  for(const profile of ["vesper","schacht","finsternis"])for(let i=0;i<12;i++){
    const s=stateFor(profile,String(i));
    for(const e of s.level.enemies){
      if(profile==="vesper"&&e.kind==="skeleton"||profile==="schacht"&&e.kind==="slime")assert(!e.variant);
      if(e.variant)found.add(e.variant);
    }
  }
  assert(found.has("plague"));
  const s=stateFor();
  s.level.enemies[0].variant="cinder";
  assert.throws(()=>Characters.validateRun(s,profiles));
});
function prepareEffect(s,id){
  const pool=DUNGEON_CONFIG.phenomena;
  try{
    DUNGEON_CONFIG.phenomena=[id];
    Phenomena.prepare(s);
  }finally{DUNGEON_CONFIG.phenomena=pool;}
}
test("Seeded phenomena visit every rule once per tour and never duplicate across the boundary",()=>{
  const keys=Object.keys(Phenomena.all);
  assert.equal(keys.length,10);
  const routes=new Set();
  for(let n=0;n<10;n++){
    const s=stateFor("abgruende","tour"+n,"endless");
    let last;
    for(let i=0;i<5;i++){
      const route=[];
      for(let j=0;j<10;j++){
        s.depth=i*10+j;
        const id=Phenomena.choose(s);
        assert.equal(Phenomena.choose(s),id);
        assert.notEqual(id,last);
        route.push(id);
        last=id;
      }
      routes.add(route.join());
      assert.deepEqual(new Set(route),new Set(keys));
    }
  }
  assert(routes.size>10);
  for(const mode of ["arena","editor"]){
    const s=stateFor();
    s.meta.mode=mode;Phenomena.prepare(s);
    assert(!s.level.phenomenon);
  }
  const old=stateFor();
  assert(!Characters.validateRun(structuredClone(old),profiles).level.phenomenon);
  old.level.phenomenon={kind:"missing",turns:3};
  assert.throws(()=>Characters.validateRun(old,profiles));
});
test("All ten vaults mix into mazes and support every phenomenon, reachable exits and galleries",()=>{
  const floors=profiles.abgruende.floors;
  assert.equal(new Set(floors.map(f=>f.architecture)).size,10);
  const mixed=new Set();
  for(let i=0;i<80;i++){
    const l=Dungeon.generate(profiles.aschengrund.floors[2],"mixed"+i,2);
    for(const id of l.sections.flat())mixed.add(Dungeon.sections[id]?.architecture);
  }
  for(const [depth,f] of floors.entries()){
    assert(mixed.has(f.architecture),f.architecture);
    for(const kind of Object.keys(Phenomena.all)){
      const s=stateFor("abgruende",f.architecture+kind);
      s.depth=depth;
      const l=s.level=Chronicle.decorate(s,Dungeon.generate(f,s.seed,depth));
      Object.assign(s.player,l.start);
      prepareEffect(s,kind);
      const reachable=Dungeon.distances(l,l.start.x,l.start.y);
      for(const t of [l.exit,...l.items,...l.enemies,...(l.stairs??[])])assert(reachable.has(Dungeon.key(t.x,t.y)));
      assert.equal(l.phenomenon.kind,kind);
      assert.equal(l.enemies.some(e=>Chronicle.boss(e.kind)),Boolean(f.boss));
      if(l.stairs){
        Object.assign(s.player,l.stairs[0]);
        assert(Chronicle.changeStorey(s));
        assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
        assert(Chronicle.changeStorey(s));
      }
      const game=runtime(s);
      for(let turn=1;turn<9;turn++){s.turns=turn;game.tick();}
      assert.equal(l.phenomenon.turns,8);
      assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
    }
  }
});
test("Gold rush protects guaranteed weapons, grave peace ends once and preserves the boss",()=>{
  const gold=stateFor("abgruende");
  const [chest]=gold.level.items,amount=chest.gold,count=gold.level.items.length;
  prepareEffect(gold,"gold");
  assert.equal(chest.gold,amount*2);
  assert.equal(chest.weapon,"axe");assert(!chest.mimic);
  assert.equal(gold.level.items.length,count+6);
  assert.equal(gold.level.items.slice(count).filter(t=>t.mimic).length,3);
  const grave=stateFor("sagen");
  const n=grave.level.enemies.length;
  prepareEffect(grave,"grave");
  assert.equal(grave.level.enemies.length,1);
  assert.equal(grave.level.enemies[0].kind,"troll");
  const s=Characters.validateRun(structuredClone(grave),profiles);
  for(let i=0;i<2;i++)Phenomena.wake(s,()=>{},{play(){}});
  assert.equal(s.level.enemies.length,n);
  assert.equal(new Set(s.level.enemies.map(t=>Dungeon.key(t.x,t.y))).size,n);
  assert(!s.level.phenomenon.buried);
  grave.level.phenomenon.buried[0].kind="god";
  assert.throws(()=>Characters.validateRun(grave,profiles));
});
test("Blood moon, falling remains and screams advance on the saved local clock",()=>{
  for(const [kind,delay,sound] of [["moon",7,"wither"],["rain",6,"rubble"],["silence",7,"scream"]]){
    const s=stateFor("abgruende"),sounds=[];
    prepareEffect(s,kind);
    const l=s.level;
    const corpse={type:"corpse",x:s.player.x,y:s.player.y-1};
    l.props=[corpse];l.enemies=[];
    const action={sound:{play:id=>sounds.push(id)},log(){},spawn:runtime(s).spawn};
    for(let i=0;i<delay-1;i++)Phenomena.tick(s,action);
    assert.equal(sounds.length,0);
    Phenomena.tick(s,action);
    assert.deepEqual(sounds,[sound]);
    if(kind==="moon"){
      assert.equal(l.enemies[0].kind,"skeleton");
      assert(!l.props.includes(corpse));
    }
    if(kind==="rain")assert(l.props.some(t=>t.type==="corpse"&&t.ttl));
  }
  Impacts.clear();
});
test("Hunters and cultists navigate beyond normal sight, hunger strengthens surviving monsters",()=>{
  for(const [id,flag] of [["hunt","hunter"],["parade","march"]]){
    const s=stateFor("abgruende");
    prepareEffect(s,id);
    const group=s.level.enemies.filter(e=>e[flag]);
    assert.equal(group.length,id==="hunt"?1:3);
    const e=group[0],{x,y}=s.player;
    Object.assign(e,{x,y:y-8});
    s.level.enemies=[e];s.level.phenomenon.turns=2;
    assert(Phenomena.move(s,e,()=>false));
    assert.equal(e.y,id==="hunt"?y-7:y-9);
  }
  const s=stateFor("abgruende");
  prepareEffect(s,"hunger");
  const {x,y}=s.player;
  const [predator,prey,boss]=s.level.enemies=[
    {kind:"skeleton",x,y:y-2,hp:11},{kind:"rat",x,y:y-3,hp:5},{kind:"troll",x,y:y-1,hp:1}];
  const a=runtime(s);
  for(let i=0;i<3;i++)Phenomena.tick(s,{death:a.death,log(){},sound:{play(){}}});
  assert.equal(predator.growth,1);assert.equal(predator.hp,16);
  assert.equal(prey.hp,0);assert.equal(boss.hp,1);
  assert.equal(s.meta.kills,0);
});
test("Only normal monsters lose a turn on a sticky web",()=>{
  const s=stateFor("abgruende");
  s.depth=2;
  const f=profiles.abgruende.floors[s.depth];
  s.level=Chronicle.decorate(s,Dungeon.generate(f,s.seed,s.depth));
  Object.assign(s.player,s.level.start);
  const t=Chronicle.free(s.level,s.player).find(t=>Dungeon.web(s.level,t.x,t.y));
  assert(t);
  const e={...t,kind:"skeleton",hp:11};
  const game=runtime(s);
  s.turns=3;assert(!game.special(e,new Map()));
  s.turns=4;assert(game.special(e,new Map()));
  e.kind="boss";assert(!game.special(e,new Map()));
});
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
function duel(){
  const s=stateFor("wurzeldom");
  const {player:p,level:l}=s;
  l.props=[];l.traps=[];l.items=[];
  l.enemies=[{kind:"skeleton",x:p.x-1,y:p.y-3,hp:11},{kind:"rat",x:p.x,y:p.y-3,hp:5}];
  return s;
}
test("Only awake rival factions fight, and the player and guards take priority",()=>{
  const s=duel(),[a,b]=s.level.enemies;
  const act=Combat.skirmishes(s);
  assert.equal(act(a,false).target,b);
  assert.equal(act(b,false).target,a);
  for(const kind of ["sentinel","confessor","digger","skeleton","boss","god","cathedral","jaws"]){
    b.kind=kind;
    assert(!act(a,true));
    assert(!act(b,true));
  }
  b.kind="thief";
  assert.equal(act(a,false).target,b);
  for(const status of ["frozen","iced"]){
    b[status]=1;
    assert(!act(a,true));assert(!act(b,true));
    delete b[status];
  }
  s.player.guard={x:a.x,y:a.y+1,kind:"rat",hp:5};
  assert(!act(a,true));
  delete s.player.guard;
  Object.assign(s.player,{x:a.x,y:a.y+1});
  assert(!Combat.skirmishes(s)(a,true));
});
test("Pursuit respects blocked routes, other actors, the movement turn and local range",()=>{
  const s=duel(),[a,b]=s.level.enemies;
  const middle={x:b.x,y:b.y};
  b.x++;
  const move=()=>Combat.skirmishes(s)(a,true);
  assert.deepEqual(move(),{step:middle});
  assert(!Combat.skirmishes(s)(a,false));
  for(const type of ["door","barricade"]){
    s.level.props=[{...middle,type}];
    assert(!move());
  }
  s.level.props=[];
  s.level.grid[middle.y][middle.x]=1;
  assert(!move());
  s.level.grid[middle.y][middle.x]=0;
  s.level.enemies.push({...middle,hp:10,kind:"skeleton"});
  assert(!move());
  a.y=b.y=s.player.y-8;
  b.x--;
  assert(!move());
});
test("Rival kills leave searchable remains and restore theft without player kill rewards",()=>{
  const s=duel(),[a,b]=s.level.enemies,game=runtime(s);
  s.meta.kills=9;
  s.meta.gear=["mail","helm","ring","medallion"];
  s.meta.bag.push(...s.meta.gear);
  Object.assign(b,{kind:"thief",hp:3,stolenGold:4,stolen:"wood"});
  const before=structuredClone(s.player);
  const wood=s.meta.bag.filter(id=>id==="wood").length;
  const fate=s.meta.fate;
  assert.equal(game.clash(a,b),3);
  assert.equal(b.hp,0);
  assert.equal(s.meta.kills,9);
  assert.equal(s.level.enemies.length,2);
  assert.equal(s.meta.fate,fate);
  assert.deepEqual(s.player,{...before,gold:before.gold+4});
  assert.deepEqual(s.meta.forge,Forge.fresh());
  assert.equal(s.meta.bag.filter(id=>id==="wood").length,wood+1);
  assert(s.level.props.some(t=>t.type==="corpse"&&t.kind==="thief"&&Dungeon.at(t,b.x,b.y)));
  assert(!Combat.skirmishes(s)(b,true));
  assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
});
test("Rivals lunge, exchange staggered hits and stay visible until the killing blow",()=>{
  const s=duel(),[a,b]=s.level.enemies,game=runtime(s);
  Impacts.clear();
  a.hp=2;
  const first=Impacts.clash(s,a,b,game.clash(a,b),100);
  const second=Impacts.clash(s,b,a,game.clash(b,a),100);
  assert(first<second);
  assert(Impacts.pose(a,first).x>a.x);
  assert.deepEqual(Impacts.frame(first).pending,[a]);
  assert(Impacts.frame(second-1).visible.every(e=>e.mode!=="cleave"));
  const contact=Impacts.frame(second);
  assert.equal(contact.pending.length,0);
  assert(contact.visible.some(e=>e.mode==="cleave"));
  assert(!Impacts.frame(2000).visible.length);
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
test("Forge placement, migration and save validation work on both storeys",()=>{
  const s=stateFor("nachtlande");
  assert(s.level.props.some(t=>t.type==="forge"));
  Object.assign(s.player,s.level.stairs[0]);
  Chronicle.changeStorey(s);
  delete s.meta.forge;
  s.level.other.props=s.level.other.props.filter(t=>t.type!=="forge");
  const restored=Characters.validateRun(s,profiles);
  assert.deepEqual(restored.meta.forge,Forge.fresh());
  assert(restored.level.other.props.some(t=>t.type==="forge"));
  assert(!restored.level.props.some(t=>t.type==="forge"));
  for(const change of [
    v=>v.meta.forge.parts.bone=-1,v=>v.meta.forge.parts.ember=1.5,
    v=>v.meta.forge.made.push("axe"),v=>v.meta.forge.made.push("sword","sword"),
    v=>v.meta.forge.off.push("sword"),v=>v.level.rain={turns:4,cells:[]},
    v=>v.level.enemies[0].poisoned=5
  ]){
    const copy=structuredClone(restored);change(copy);
    assert.throws(()=>Characters.validateRun(copy,profiles));
  }
});
test("Crafting consumes only the required materials, purchases and toggles are explicit",()=>{
  const s=stateFor(),f=s.meta.forge;
  Forge.collect(s,{kind:"skeleton"});Forge.collect(s,{kind:"rat"});Forge.collect(s,{kind:"sentinel"});
  assert.deepEqual(f.parts,{bone:1,venom:1,ember:1});
  s.player.gold=7;
  assert(!Forge.nearby(s));
  s.player.dir=1;
  assert(Forge.nearby(s));
  assert(!Forge.supply(s,"sword"));assert(!Forge.craft(s,"sword"));
  s.player.gold=8;s.player.dir=0;
  assert(!Forge.supply(s,"sword"));
  s.player.dir=1;
  assert(Forge.supply(s,"sword"));assert.equal(s.player.gold,0);
  assert(Forge.craft(s,"sword"));assert(Forge.active(s,"sword"));
  assert.deepEqual(f.parts,{bone:0,venom:1,ember:1});
  assert(!Forge.craft(s,"sword"));assert(!Forge.craft(s,"axe"));
  s.player.dir=0;
  Forge.toggle(s,"sword");assert(!Forge.active(s,"sword"));
  Forge.collect(s,{kind:"boss"});assert.deepEqual(f.parts,{bone:1,venom:2,ember:2});
  assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
  Forge.toggle(s,"sword");assert(Forge.active(s,"sword"));
  assert.equal(s.turns,0);
});
function weaponAttack(kind,positions,prepare=()=>{},forged=false){
  const s=stateFor("wurzeldom","Schmiede","divine");
  const {level:l,player:p}=s;
  p.owned=Object.keys(Dungeon.weapons);p.weapon=kind;
  l.props=[];l.traps=[];
  l.enemies=positions.map(([dx,d])=>({x:p.x+dx,y:p.y-d,kind:"sentinel",hp:100}));
  prepare(s);
  if(forged)assert(Forge.craft(s,kind));
  const effect=Combat.attack(s,0,(e,n)=>e.hp-=n,()=>{},()=>30);
  assert.equal(effect.forged,forged);
  return s;
}
const forgedAttack=(kind,positions,prepare)=>weaponAttack(kind,positions,prepare,true);

test("Troll, centaur, Krampus and minotaur rewards respect lanes, distance and obstacles",()=>{
  const hp=s=>s.level.enemies.map(e=>e.hp);
  const block=s=>s.level.props.push({type:"door",x:s.player.x,y:s.player.y-3});
  const club=weaponAttack("club",[[0,1]],block);
  assert.equal(club.level.enemies[0].y,club.player.y-2);
  assert.deepEqual(hp(club),[80]);
  const stun=forgedAttack("club",[[0,1]],block);
  assert.deepEqual(hp(stun),[72]);
  assert.equal(stun.level.enemies[0].frozen,1);
  const row=[[0,1],[0,2],[0,4],[0,5]];
  const open=s=>{for(let i=1;i<=8;i++)s.level.grid[s.player.y-i][s.player.x]=0;};
  assert.deepEqual(hp(weaponAttack("longbow",[[0,4],[0,5]],open)),[87,100]);
  assert.deepEqual(hp(forgedAttack("longbow",row,open)),[93,91,100,100]);
  assert.deepEqual(hp(forgedAttack("longbow",[[0,2],[0,4]],block)),[91,100]);
  assert.deepEqual(hp(weaponAttack("labrys",row,open)),[91,86,81,100]);
  assert.deepEqual(hp(forgedAttack("labrys",row,open)),[91,83,75,67]);
  const lanes=[[-1,1],[0,2],[1,1],[0,4],[2,1]];
  const setup=s=>{
    open(s);
    for(let i=-1;i<=1;i++)s.level.grid[s.player.y][s.player.x+i]=0;
    s.level.enemies[0].hp=7;
  };
  const chain=weaponAttack("chain",lanes,setup);
  assert.deepEqual(hp(chain),[0,93,93,100,100]);
  assert.equal(chain.player.gold,6);
  const longer=forgedAttack("chain",lanes,setup);
  assert.deepEqual(hp(longer),[0,93,93,93,100]);
  assert.equal(longer.player.gold,12);
});

test("Medusa shatters petrified targets and Fenrir heals only from killing bites",()=>{
  for(const forged of [false,true]){
    const attack=(id,fn)=>weaponAttack(id,[[0,1]],fn,forged);
    const stone=attack("gorgon"),target=stone.level.enemies[0];
    assert.equal(target.frozen,2);
    Combat.attack(stone,0,(e,n)=>e.hp-=n,()=>{},()=>30);
    assert.equal(target.hp,forged?66:78);
    assert(!target.frozen);
    const bite=attack("fang",s=>{s.player.health=10;s.level.enemies[0].hp=16;});
    assert.equal(bite.level.enemies[0].hp,-2);
    assert.equal(bite.player.health,forged?18:14);
    const full=attack("fang",s=>s.level.enemies[0].hp=17);
    assert.equal(full.level.enemies[0].hp,8);
    assert.equal(full.player.health,25);
    assert.equal(full.level.enemies[0].bleeding,forged?3:undefined);
  }
});

test("Oracle arms take open paths and interrupt windups, Sabbath fire spreads from impact",()=>{
  const hp=s=>s.level.enemies.map(e=>e.hp);
  const positions=[[0,2],[-1,1],[1,1],[0,3],[0,4],[0,5]];
  const prepare=s=>{
    for(let i=0;i<6;i++)for(let dx=-1;dx<=1;dx++)s.level.grid[s.player.y-i][s.player.x+dx]=0;
    s.level.props.push({type:"door",x:s.player.x,y:s.player.y-1});
    Object.assign(s.level.enemies[0],{kind:"troll",aimAt:{x:s.player.x,y:s.player.y}});
  };
  const arms=weaponAttack("tendrils",positions,prepare);
  assert.deepEqual(hp(arms),[93,93,93,100,100,100]);
  assert(!arms.level.enemies[0].aimAt);
  assert.equal(arms.level.enemies[0].cooldown,2);
  assert.deepEqual(hp(forgedAttack("tendrils",positions,prepare)),[93,93,93,93,93,100]);
  const fire=weaponAttack("sabbath",positions);
  assert.deepEqual(hp(fire),[91,100,100,91,100,100]);
  assert.equal(fire.level.enemies[0].burning,2);
  runtime(fire).finishTurn();
  assert.equal(fire.level.enemies[0].hp,87);
  assert.deepEqual(hp(forgedAttack("sabbath",positions)),[91,91,91,91,91,100]);
});
test("Forged blades, venom and black fire deal their full damage once over time",()=>{
  for(const [kind,status,ticks,damage] of [["sword","bleeding",3,3],["organ","poisoned",4,2],["maw","burning",2,4]]){
    const s=forgedAttack(kind,[[0,1]]);
    const e=s.level.enemies[0];
    assert.equal(e[status],ticks);
    const runtimeFor=runtime(s);
    for(let i=0;i<ticks+1;i++)runtimeFor.finishTurn();
    assert.equal(e.hp,100-Dungeon.weapons[kind].damage-ticks*damage);
    assert(!(status in e));
  }
});
test("Thrown axe, spear, hook and wheel hit the intended positions",()=>{
  const hp=s=>s.level.enemies.map(e=>e.hp);
  assert.deepEqual(hp(forgedAttack("axe",[[0,1],[0,4],[0,5],[1,0]])),[83,83,100,89]);
  assert.deepEqual(hp(forgedAttack("spear",[[0,1],[0,2],[1,1],[1,2]])),[85,85,92,100]);
  const s=forgedAttack("hook",[[0,4],[1,4],[0,2]]);
  assert.deepEqual(hp(s),[100,100,86]);assert.equal(s.level.enemies[2].y,s.player.y-1);
  assert.deepEqual(hp(forgedAttack("hook",[[0,3],[1,3],[0,4]])),[86,94,94]);
  assert.deepEqual(hp(forgedAttack("wheel",[[0,1],[0,4]])),[82,82]);
});
test("Forged lightning and frost, blood healing, wall impacts and fire rain",()=>{
  const storm=forgedAttack("storm",[[0,1],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9]]);
  assert.equal(storm.level.enemies.filter(e=>e.hp<100).length,6);
  const eye=forgedAttack("eye",[[0,1],[0,4],[1,1]]);
  assert.deepEqual(eye.level.enemies.map(e=>e.frozen),[3,3,undefined]);
  const blood=forgedAttack("chalice",[[0,1]],s=>{
    s.player.health=10;
    s.player.guard={...s.level.start,kind:"skeleton",hp:3};
  });
  assert.equal(blood.player.health,18);assert.equal(blood.player.guard.hp,8);
  const bell=forgedAttack("bell",[[0,3]],s=>s.level.grid[s.player.y-4][s.player.x]=1);
  assert.equal(bell.level.enemies[0].hp,80);
  const hand=forgedAttack("hand",[[0,2]]);
  assert.equal(hand.level.enemies[0].hp,0);
  const newcomer={...hand.level.enemies[0],hp:100};
  hand.level.enemies.push(newcomer);
  const game=runtime(hand);
  for(let i=0;i<4;i++)game.finishTurn();
  assert.equal(newcomer.hp,76);assert(!hand.level.rain);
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
    {x,y:y-5,kind:"slime",variant:"frost",growth:2,hp:3},
    {x,y:y-6,kind:"slime",hp:42},
    {x,y:y-4,kind:"slime",hp:0}
  ];
  const area=new Set(l.props.slice(0,3).map(t=>Dungeon.key(t.x,t.y)));
  const targets=Combat.blastTargets(l,area);
  assert.deepEqual(targets.destroyed(),[]);
  runtime(s).environment("bomb",area);
  assert.equal(l.enemies[1].hp,24);
  assert.deepEqual(targets.destroyed(),[
    {x,y:y-5,sprite:"slime",variant:"frost",growth:2,debris:"enemy"},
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
test("All seven living chambers occur on mixed maps and have playable landmark floors",()=>{
  const kinds=["feast","ice","woods","library","abyss","bones","flesh"];
  const mixed=new Set();
  for(let i=0;i<60;i++){
    const l=Dungeon.generate(profiles.gruft.floors[1],String(i),1);
    for(const id of l.sections.flat())mixed.add(Dungeon.sections[id]?.architecture);
  }
  assert(!mixed.has("lake")&&!mixed.has("flood"));
  assert.deepEqual(profiles.tiefen.floors.map(f=>f.architecture),kinds);
  for(const [depth,floor] of profiles.tiefen.floors.entries()){
    assert(mixed.has(floor.architecture));
    for(let i=0;i<10;i++){
      const s=stateFor("tiefen",String(i));
      s.depth=depth;
      const l=s.level=Chronicle.decorate(s,Dungeon.generate(floor,s.seed,depth));
      const reach=Dungeon.distances(l,l.start.x,l.start.y);
      for(const t of [l.exit,...l.enemies,...l.items,...l.stairs??[]])assert(reach.has(Dungeon.key(t.x,t.y)));
      assert.deepEqual(Characters.validateRun(structuredClone(s),profiles),s);
      if(floor.architecture==="ice")assert(l.enemies.some(e=>e.iced));
      if(floor.architecture==="flesh")assert(l.props.some(t=>t.type==="door"));
    }
  }
});
test("Ice seals only thaw at close range and survive a save mid-thaw",()=>{
  const s=stateFor("tiefen");
  s.depth=1;
  s.level=Chronicle.decorate(s,Dungeon.generate(profiles.tiefen.floors[1],s.seed,1));
  const index=s.level.enemies.findIndex(e=>e.iced);
  const e=s.level.enemies[index],game=runtime(s),turns=e.iced;
  const id=Dungeon.key(e.x,e.y);
  assert(game.special(e,new Map([[id,5]])));assert.equal(e.iced,turns);
  assert(game.special(e,new Map([[id,4]])));
  const loaded=Characters.validateRun(structuredClone(s),profiles);
  const enemy=loaded.level.enemies[index],after=runtime(loaded);
  assert.equal(enemy.iced,turns-1);
  for(let j=1;j<turns;j++)assert(after.special(enemy,new Map([[id,2]])));
  assert(!("iced" in enemy));
  enemy.iced=5;
  assert.throws(()=>Characters.validateRun(loaded,profiles));
});
test("Old flood saves retain progress on dry ground, unrelated config changes still fail",()=>{
  const s=stateFor("nachtlande");
  s.depth=8;
  const old=JSON.parse(s.config);
  Object.assign(old.floors[8],{name:"Flut der Namenlosen",architecture:"flood"});
  s.config=JSON.stringify(old);
  s.level=Chronicle.decorate(s,Dungeon.generate(profiles.nachtlande.floors[8],s.seed,8));
  s.level.architecture="flood";
  s.level.tide=18;
  const loaded=Characters.validateRun(structuredClone(s),profiles);
  assert.equal(loaded.level.architecture,"feast");
  assert(!("tide" in loaded.level));
  assert.deepEqual(loaded.level.grid,s.level.grid);
  assert.equal(loaded.config,JSON.stringify(profiles.nachtlande));
  old.health++;
  s.config=JSON.stringify(old);
  assert.throws(()=>Characters.validateRun(s,profiles));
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

test("Seeded gates and encounters stay disjoint and every secret world has a reachable keeper, exit and valid return",()=>{
  const saved=DUNGEON_CONFIG.depths;
  try{
    DUNGEON_CONFIG.depths={portalChance:1,eventChance:1,strainChance:1};
    for(const id of Object.keys(Depths.realms)){
      const s=stateFor("abgruende","Beyond_"+id);
      const twin=structuredClone(s);
      Depths.prepare(s);Depths.prepare(twin);
      assert.deepEqual(twin.level,s.level);
      const sites=s.level.props.filter(t=>t.site);
      assert.equal(sites.length,2);
      assert(!Dungeon.at(sites[0],sites[1].x,sites[1].y));
      s.meta.secret=true;s.meta.returnLevel=s.level;s.meta.home={...s.level.start,dir:0};s.meta.realm=id;
      const floor=Chronicle.floorFor(profiles.abgruende,s);
      s.level=Chronicle.decorate(s,Dungeon.generate(floor,s.seed+"-under",s.depth));
      Object.assign(s.player,s.level.start);
      Phenomena.prepare(s);Milestones.markGold(s);Depths.prepare(s);
      const l=s.level,keeper=l.enemies.find(e=>e.keeper);
      assert.equal(keeper.kind,Depths.realms[id][2]);
      assert(Depths.mutations[keeper.affix]);
      const reachable=Dungeon.distances(l,s.player.x,s.player.y);
      for(const point of [keeper,l.exit])assert(reachable.has(Dungeon.key(point.x,point.y)));
      assert(!l.props.some(t=>t.type==="veil"||t.type==="rift"));
      const run=Characters.validateRun(structuredClone(s),profiles);
      assert.equal(run.level.realm,id);
      const game=Expedition.create({current:()=>run,log(){},snapCamera(){}});
      game.portal();
      assert.equal(run.meta.realm,undefined);
      assert.equal(run.meta.secret,false);
      assert.deepEqual(run.level,s.meta.returnLevel);
      Characters.validateRun(run,profiles);
    }
  }finally{DUNGEON_CONFIG.depths=saved;}
});

test("Campaign validation rejects unknown worlds, mutations, pets and encounters",()=>{
  const s=stateFor("gruft");
  for(const breakSave of [
    t=>t.meta.realm="gods",t=>t.level.realm="other",
    t=>t.level.enemies[0].affix="bogus",t=>t.level.enemies[0].strain="constructor",
    t=>t.player.guard={...s.level.start,kind:"rat",pet:"head",hp:2},
    t=>t.level.props.push({...s.level.start,type:"wonder",site:"__proto__"})
  ]){
    const t=structuredClone(s);breakSave(t);
    assert.throws(()=>Characters.validateRun(t,profiles));
  }
});

test("Rival kills promote an elite, a wounded creature rallies and two neighbours can fuse",()=>{
  const s=stateFor("abgruende"),p=s.player,l=s.level,a=runtime(s),sounds=[];
  const e={...Expedition.front(p,2),kind:"sentinel",hp:17};
  l.props=[];l.enemies=[e];l.items=[];l.traps=[];
  for(let i=0;i<2;i++)a.clash(e,{...Expedition.front(p,3),kind:"rat",hp:1});
  assert.equal(e.victories,2);assert.equal(e.growth,2);assert.equal(e.hp,31);
  a.rand=()=>0;
  const engine=Depths.create({current:()=>s,adventure:a,damage(){},log(){},sound:{play:k=>sounds.push(k)}});
  const paths=Dungeon.distances(l,p.x,p.y);
  s.turns=1;e.hp=2;
  assert(engine.shift(e,paths,true));assert(e.called);
  assert(l.enemies.some(t=>t.kind==="skeleton"));
  const one={...Expedition.front(p,2),kind:"rat",hp:5};
  const two={...Expedition.front(p,3),kind:"slime",hp:11};
  s.turns=4;l.enemies=[one,two];
  assert(engine.shift(one,paths,true));assert(one.fused);assert.equal(two.hp,0);
  assert.deepEqual(sounds,["rally","fuse"]);
  Characters.validateRun(s,profiles);
});

test("A bound elite keeps the promotion, can roar and train, and obeys orders after saving",()=>{
  const s=stateFor("abgruende"),game=runtime(s),l=s.level,p=s.player;
  const veteran={...Expedition.front(p,2),kind:"sentinel",hp:17};
  l.props=[];l.enemies=[veteran];
  for(let i=0;i<2;i++)game.clash(veteran,{...Expedition.front(p,3),kind:"rat",hp:1});
  veteran.hp=6;
  veteran.frozen=2;
  const g=Chronicle.boundGuard(s,Combat.zombieTarget(s));
  assert.equal(g.hp,31);
  assert.equal(g.victories,2);
  assert.equal(g.growth,2);
  assert.equal(g.rank,2);
  assert(!g.frozen);
  assert(game.companion(g));
  veteran.hp=0;
  const target={...Expedition.front(p,4),kind:"skeleton",hp:11};
  l.enemies.push(target);
  const hits=[],near=Dungeon.distances(l,p.x,p.y,5);
  const attack=(e,n,move)=>hits.push([e,n,move]);
  g.order="stay";
  s.turns=4;
  Combat.guardTurn(s,near,attack);
  assert.deepEqual(hits,[[target,3,"roar"]]);
  l.props=[{...Expedition.front(p,3),type:"door"}];
  Combat.guardTurn(s,near,attack);
  assert.equal(hits.length,1);
  l.props=[{x:p.x,y:p.y,type:"corpse"}];
  target.y++;
  s.turns++;
  Combat.guardTurn(s,near,attack);
  assert.deepEqual(hits.at(-1),[target,Dungeon.bestiary.sentinel.damage+2+2,"bite"]);
  game.feed(g);
  assert.equal(g.rank,3);assert.equal(g.hp,35);
  const saved=Characters.validateRun(JSON.parse(JSON.stringify(s)),profiles);
  assert.deepEqual(saved.player.guard,g);
  assert.equal(Chronicle.guardMax(saved.player.guard),35);
  for(const field of ["victories","vitality","growth","boundDepth"]){
    const invalid=structuredClone(s);
    invalid.player.guard[field]=-1;
    assert.throws(()=>Characters.validateRun(invalid,profiles));
  }
});

test("A veteran keeps the bonuses of the floor where it was bound in endless mode",()=>{
  const s=stateFor("abgruende","Depth","endless");
  s.depth=8;
  const g=Chronicle.boundGuard(s,{...Expedition.front(s.player),kind:"skeleton",hp:2,variant:"thorn",growth:1,victories:1});
  assert.equal(g.hp,Dungeon.bestiary.skeleton.hp+16+2+4);
  assert.equal(g.rank,1);
  s.player.guard=g;
  s.depth++;
  s.level.props=[];
  s.level.enemies=[{...Expedition.front(s.player,2),kind:"rat",hp:5}];
  const saved=Characters.validateRun(structuredClone(s),profiles);
  let bite;
  Combat.guardTurn(saved,new Map(),(_,n)=>bite=n);
  assert.equal(bite,Dungeon.bestiary.skeleton.damage+2+4+1);
  saved.player.guard.boundDepth=10;
  assert.throws(()=>Characters.validateRun(saved,profiles));
});

test("Old elites, fused monsters and feeding bonuses survive binding in the second guard slot",()=>{
  const s=stateFor("abgruende"),game=runtime(s),p=s.player;
  const foe={...Expedition.front(p),kind:"rat",hp:1};
  assert.equal(Chronicle.boundGuard(s,{...foe,kind:"troll"}),null);
  assert.equal(Chronicle.boundGuard(s,foe).hp,Dungeon.bestiary.rat.hp);
  assert.equal(Chronicle.boundGuard(s,{...foe,victories:2,growth:2}).hp,19);
  s.meta.bag.push("leash");game.use("leash");
  assert(game.companion(Chronicle.boundGuard(s,foe)));
  const chimera={...Expedition.front(p,2),kind:"slime",hp:21,vitality:8,growth:2,fused:true,strain:"albino"};
  Depths.promote(chimera,()=>{},{play(){}},13);
  Depths.promote(chimera,()=>{},{play(){}},9);
  chimera.hp=1;
  const g=Chronicle.boundGuard(s,chimera);
  assert(g.fused&&g.strain==="albino"&&g.hp===43&&g.victories===2);
  assert(game.companion(g));
  const saved=Characters.validateRun(JSON.parse(JSON.stringify(s)),profiles);
  assert.deepEqual(saved.meta.extra,[g]);
  runtime(saved).dismiss(saved.player.guard);
  assert.deepEqual(saved.player.guard,g);
});

test("The cabinet fills without duplicates, persists discoveries and never grants divine progress to normal heroes",()=>{
  const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  const open=(divine=false)=>Cabinet.create(divine?"god":"regular",divine,()=>{},{play(){}},storage);
  const c=open(),s=stateFor();
  assert.equal(open(true).d.finds.size,100);
  assert.equal(c.d.finds.size,0);
  c.scan({kind:"troll",affix:"brood"});c.swing("sword");c.death("Eine Falle");
  c.find(s,"wonder","eye");
  open().find(s,"wonder","eye");
  assert.equal(open().d.finds.size,1);
  for(let i=0;i<110;i++){s.depth++;c.find(s,"wonder","eye");}
  c.select("Archivar der Verdammten");
  const saved=open();
  assert.equal(saved.d.finds.size,100);assert(saved.d.mutants.has("troll/brood"));
  assert.equal(saved.d.swings.sword,1);assert.equal(saved.d.deaths.Falle,1);
  assert.equal(saved.title,"Archivar der Verdammten");
  assert.equal(saved.d.legends.size,0);
});

test("Bosses react to sounds, mirror the previous weapon and split only after death",()=>{
  const s=stateFor("abgruende"),p=s.player,l=s.level,a=runtime(s),hits=[],sounds=[];
  const engine=Depths.create({current:()=>s,adventure:a,damage:n=>hits.push(n),log(){},
    sound:{play:id=>sounds.push(id)},collection:{archive:{kill(){}}}});
  const e={...Expedition.front(p),kind:"troll",hp:8,affix:"blind"};
  l.props=[];l.traps=[];l.items=[];l.enemies=[e];
  const paths=Dungeon.distances(l,p.x,p.y);
  s.turns=3;
  assert(engine.shift(e,paths,true));assert.equal(hits.length,0);
  l.noiseUntil=3;
  assert(engine.shift(e,paths,true));assert.deepEqual(hits,[4]);
  e.affix="double";s.turns=4;
  engine.shift(e,paths,true);assert.equal(hits.at(-1),3);
  e.affix="mirror";s.turns=5;p.weapon="sword";
  engine.shift(e,paths,true);
  s.turns=6;p.weapon="hand";
  assert(engine.shift(e,paths,true));assert.equal(sounds.at(-1),"sword");
  assert.equal(e.echo,"hand");
  delete e.echo;e.affix="eater";
  const meal={...Expedition.front(p,2),hp:5,kind:"rat"};
  l.enemies.push(meal);
  assert(engine.shift(e,paths,true));assert.equal(e.hp,13);assert.equal(meal.hp,0);
  e.affix="shards";e.hp=0;engine.fallen(e);
  assert.equal(l.enemies.filter(t=>t.fragment).length,3);
  e.affix="brood";engine.fallen(e);
  assert.equal(l.enemies.filter(t=>t.kind==="swarm").length,5);
  e.affix="rot";engine.trail(e,e);
  assert(l.props.some(t=>t.type==="gas"&&t.ttl===4));
  Characters.validateRun(s,profiles);
});

test("A refused offering leaves the encounter in place, success consumes it and grants sound and loot",()=>{
  const s=stateFor(),t={type:"wonder",site:"dealer",...s.level.start},sounds=[],prizes=[];
  s.level.props.push(t);
  const engine=Depths.create({current:()=>s,adventure:runtime(s),log(){},damage:n=>s.player.health-=n,
    sound:{play:k=>sounds.push(k)},collection:{archive:{unlock:(_,id)=>prizes.push(id),find(){}}}});
  s.player.health=4;
  engine.use(t);assert(s.level.props.includes(t));assert.equal(prizes.length,0);
  s.player.health=5;
  engine.use(t);assert(!s.level.props.includes(t));assert.equal(s.player.health,1);
  assert.equal(s.player.hearts,2);assert.equal(s.player.potions,5);
  assert.deepEqual(sounds,["wonder-dealer"]);assert.deepEqual(prizes,["dealer"]);
});
