const test=require("node:test");
const assert=require("node:assert/strict");
global.window=global;
require("../dungeon.js");
require("../soundscape.js");
const {listen,surface,step,create}=DungeonSoundscape;
const floor={theme:"iron",ceiling:1};
function corridor(){
  const grid=Array.from({length:5},(_,y)=>Array.from({length:13},(_,x)=>Number(y!==2||x===0||x===12)));
  return {player:{x:3,y:2,dir:0,health:25,light:1},
    level:{grid,props:[],enemies:[],torches:[],start:{x:3,y:2},sections:grid.map(row=>row.map(()=>0))}};
}

test("Only reachable, awake enemies can raise tension, with bearing relative to facing",()=>{
  const s=corridor(),l=s.level;
  l.enemies=[{x:2,y:2,hp:3,kind:"rat",iced:2},{x:4,y:2,hp:0,kind:"rat"},
    {x:5,y:2,hp:12,kind:"sentinel"},{x:7,y:2,hp:4,kind:"slime"}];
  const scan=()=>listen(s,floor,25);
  assert.deepEqual(scan().foe,{kind:"sentinel",pan:.9,d:2});
  const near=scan().threat;
  s.player.dir=2;
  assert.equal(scan().foe.pan,-.9);
  l.enemies[2].frozen=1;
  assert(scan().threat<near);
  l.props.push({x:4,y:2,type:"door"});
  assert.deepEqual(scan().door,{d:1,pan:-.9});
  assert.equal(scan().foe,undefined);
  assert.equal(scan().threat,0);
  l.props[0].type="gate";
  assert.equal(scan().door,undefined);
  assert.equal(scan().foe.kind,"slime");
  l.grid[2][4]=1;
  assert.equal(scan().foe,undefined);
  for(let x=3;x<=5;x++)l.grid[1][x]=0;
  assert.equal(scan().foe.d,6);
  assert.equal(scan().threat,0);
});

test("Room acoustics, fire, darkness and wounds follow the player without changing the map",()=>{
  const s=corridor(),l=s.level;
  l.torches=[{x:2,y:2}];
  const stone=listen(s,floor,25);
  assert.equal(stone.space,0);
  assert.equal(stone.fire.pan,-.9);
  l.sections[2][3]=Dungeon.sections.findIndex(r=>r?.architecture==="bones");
  l.props.push({x:3,y:2,type:"forge"});
  s.player.light=0;
  s.player.health=4;
  const before=structuredClone(s);
  const dark=listen(s,{theme:"ink"},25);
  assert(dark.dark&&dark.space>stone.space&&dark.pressure>stone.pressure);
  assert.equal(dark.kind,"bones");
  assert.equal(dark.health,.16);
  assert.equal(dark.fire.kind,"forge");
  assert.deepEqual(s,before);
});

test("Footsteps use the destination surface including props and upper walkways",()=>{
  const s=corridor(),l=s.level;
  for(const [kind,material] of [["library","wood"],["ice","ice"],["flesh","blood"],["woods","earth"],
    ["bones","bones"],["feast","cloth"],["prison","stone"]]){
    l.sections[2][3]=Dungeon.sections.findIndex(r=>r?.architecture===kind);
    assert.equal(surface(s,floor),material);
    const voices=[];
    step((...args)=>voices.push(args),material);
    assert(voices.length>1);
    assert(voices.every(([,hz,to,duration,level])=>hz>0&&to>0&&duration>0&&level>0));
  }
  l.props.push({...s.player,type:"water"});
  assert.equal(surface(s,floor),"water");
  l.upper=true;
  assert.equal(surface(s,floor),"wood");
});

test("The ambience uses one scheduler, starts a heartbeat at low health and stops its voices",t=>{
  const param=()=>({setTargetAtTime(v){this.value=v;}});
  const node=()=>({connect(dest){return dest;},gain:param(),pan:param()});
  const context={sampleRate:24000,currentTime:0,createGain:node,createConvolver:node,
    createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)})};
  const calls=[],stopped=new Set(),pending=new Set();
  t.mock.method(global,"setTimeout",fn=>{pending.add(fn);return fn;});
  t.mock.method(global,"clearTimeout",fn=>pending.delete(fn));
  const engine=create(context,node(),node(),param(),(...args)=>{
    calls.push(args);
    return {stop(){stopped.add(this);}};
  });
  const scene=listen(corridor(),floor,25);
  engine.update(scene);
  for(let i=0;i<20;i++)engine.update({...scene});
  assert.equal(pending.size,1);
  assert(!calls.some(([,f])=>f===108));
  engine.update({...scene,health:.15});
  context.currentTime=.24;
  const [next]=pending;
  pending.delete(next);
  next();
  assert(calls.some(([,f])=>f===108));
  engine.stop();
  assert.equal(stopped.size,calls.length);
  assert.equal(pending.size,0);
  engine.update(scene);
  assert.equal(pending.size,1);
  engine.stop();
});
