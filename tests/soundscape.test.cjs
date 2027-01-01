const test=require("node:test");
const assert=require("node:assert/strict");
global.window=global;
require("../dungeon.js");
require("../sanctums.js");
require("../boss-entrance.js");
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

test("The cabin hearth comes into earshot and carpet gives way to wood or stone",()=>{
  const cabin={...floor,sanctum:"krampus"},church={...floor,sanctum:"baphomet"};
  const s=corridor(),l=s.level;
  delete l.sections;
  l.sanctum="krampus";
  l.grid=Array.from({length:11},(_,y)=>[1,1,1,Number(y===0||y===10),Number(y===0||y===10),1]);
  l.start.y=s.player.y=9;
  assert.equal(listen(s,cabin,25).fire,undefined);
  s.player.y=4;
  assert.equal(listen(s,cabin,25).fire.d,2);
  assert.equal(surface(s,cabin),"cloth");
  s.player.x++;
  assert.equal(surface(s,cabin),"wood");
  l.sanctum="baphomet";
  assert.equal(surface(s,church),"stone");
  assert.equal(listen(s,church,25).space,1);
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
  const gains=[];
  const param=()=>({events:[],cancelScheduledValues(){this.events=[];},
    setTargetAtTime(v,time){this.value=v;this.events.push([v,time]);}});
  const node=()=>{const gain=param();gains.push(gain);return {connect(dest){return dest;},gain,pan:param()};};
  const context={sampleRate:24000,currentTime:0,createGain:node,createConvolver:node,
    createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)})};
  const calls=[],stopped=new Set(),pending=new Set();
  let failNext=false;
  const warning=t.mock.method(console,"warn",()=>{});
  t.mock.method(global,"setTimeout",fn=>{pending.add(fn);return fn;});
  t.mock.method(global,"clearTimeout",fn=>pending.delete(fn));
  const engine=create(context,node(),node(),param(),(...args)=>{
    if(failNext){failNext=false;throw new Error("Audio source unavailable");}
    calls.push(args);
    return {stop(){stopped.add(this);}};
  });
  const state=corridor();
  state.level.phenomenon={kind:"hunt"};
  const scene=listen(state,floor,25);
  engine.update(scene);
  engine.update(scene,90);
  assert(gains.some(g=>g.events.length===2&&g.events[1][0]>g.events[0][0]));
  engine.duck();
  assert(gains.some(g=>g.events.length===2&&g.events[0][0]<1&&g.events[1][0]===1&&g.events[1][1]>0));
  for(let i=0;i<20;i++)engine.update({...scene});
  assert.equal(pending.size,1);
  assert(!calls.some(([,f])=>f===108));
  engine.update({...scene,health:.15});
  context.currentTime=.24;
  const [next]=pending;
  pending.delete(next);
  next();
  assert(calls.some(([,f])=>f===108));
  context.currentTime=1.61;
  const [phrase]=pending;
  pending.delete(phrase);
  phrase();
  const march=calls.filter(([type,hz,end])=>type==="triangle"&&hz===148&&end===46);
  assert.equal(march.length,6);
  assert(march[0][7]*march.at(-1)[7]<0);
  // A transient failure used to strand all following callbacks, even after movement.
  const advance=seconds=>{
    context.currentTime+=seconds;
    assert.equal(pending.size,1);
    const [tick]=pending;
    pending.delete(tick);
    tick();
  };
  const before=calls.length;
  failNext=true;
  advance(15);
  assert.equal(warning.mock.callCount(),1);
  assert.equal(calls.length,before);
  advance(.25);
  assert(calls.length>before);
  assert.equal(calls.filter(args=>args[8]?.sustain).length,1);
  engine.stop();
  assert.equal(stopped.size,calls.length);
  assert.equal(pending.size,0);
  engine.update(scene);
  assert.equal(pending.size,1);
  engine.stop();
});

function audioHarness(){
  const {runInNewContext}=require("node:vm");
  const {readFileSync}=require("node:fs");
  const starts=[],handlers={};
  const control=id=>({value:45,setAttribute(){},addEventListener(event,fn){handlers[id+event]=fn;}});
  const param=()=>({setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},
    exponentialRampToValueAtTime(){},setValueCurveAtTime(){}});
  const node=()=>({connect(dest){return dest;},gain:param(),frequency:param(),detune:param(),Q:param(),
    threshold:param(),ratio:param(),knee:param(),delayTime:param(),start(at){starts.push(at);},stop(){}});
  const context={sampleRate:24000,currentTime:0,createGain:node,createOscillator:node,
    createBufferSource:node,createDelay:node,createDynamicsCompressor:node,createBiquadFilter:node,
    createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)})};
  const window={AudioContext:function(){return context;}};
  const document={getElementById:control,addEventListener(){}};
  const DungeonSoundscape={gesture:global.DungeonSoundscape.gesture,create:()=>({stop(){},duck(){}})};
  runInNewContext(readFileSync(require.resolve("../audio.js"),"utf8"),{window,document,Dungeon,DungeonSoundscape,BossEntrance});
  const sound=window.createGameAudio("test");
  return {sound,context,document,starts,handlers};
}

test("Boss scores follow the landing and close-up, allow skipping and respect Silver Silence",()=>{
  const {sound,starts}=audioHarness();
  sound.start();
  for(const kind of ["baphomet","medusa","krampus","troll","centaur","minotaur","fenrir","oracle","god","cathedral","boss"]){
    starts.length=0;
    const stop=sound.entrance({kind,affix:"brood"});
    for(const beat of [.48,.68])assert(starts.includes(beat*(BossEntrance.duration/1000)),kind);
    stop();
  }
  starts.length=0;
  sound.scene({status:"playing",level:{phenomenon:{kind:"silence"}}});
  assert.equal(sound.entrance({kind:"baphomet"}),undefined);
  assert.equal(starts.length,0);
});

test("Visible audio resumes after interruption and can retry a rejected resume",async()=>{
  const {sound,context,document,handlers}=audioHarness();
  sound.start();
  let attempts=0;
  context.resume=async()=>{
    if(++attempts===1)throw new Error("User gesture required");
    context.state="running";
  };
  context.state="interrupted";
  context.onstatechange();
  await new Promise(resolve=>setImmediate(resolve));
  sound.start();
  assert.equal(context.state,"running");
  await new Promise(resolve=>setImmediate(resolve));
  context.state="suspended";
  document.hidden=true;
  context.onstatechange();
  assert.equal(attempts,2);
  document.hidden=false;
  context.onstatechange();
  assert.equal(context.state,"running");
  await new Promise(resolve=>setImmediate(resolve));
  handlers["sound-toggleclick"]({detail:0});
  context.state="suspended";
  context.onstatechange();
  assert.equal(attempts,3);
});

test("Boss weapons sound on a miss, add a timed hit in Silver Silence and respect mute",()=>{
  const {sound,context,starts,handlers}=audioHarness();
  sound.scene({status:"playing",level:{phenomenon:{kind:"silence"}}});
  sound.start();
  sound.play("door");
  assert.equal(starts.length,0);
  for(const [id,w] of Object.entries(Dungeon.weapons).filter(([,w])=>w.boss)){
    const impact=.42*w.duration/1000;
    starts.length=0;
    sound.weapon(id,impact,false);
    const miss=starts.length;
    assert(miss>1,id);
    assert(starts.includes(context.currentTime),id);
    context.currentTime++;
    starts.length=0;
    sound.weapon(id,impact,true);
    assert(starts.length>miss,id);
    assert(starts.includes(context.currentTime+impact),id);
    context.currentTime++;
  }
  handlers["sound-toggleclick"]({detail:0});
  starts.length=0;
  sound.weapon("club",.25,true);
  assert.equal(starts.length,0);
});
