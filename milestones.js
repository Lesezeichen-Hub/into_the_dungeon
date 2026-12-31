// Long-term records live in the collection, outside expedition saves.
window.Milestones=(()=>{
  "use strict";
  const {weapons}=Dungeon;
  // A qualifying action counts once, even when it hits several times.
  const tasks={
    sword:["Besiege Gegner mit dem Schwert.",15,a=>a.kills>0],
    axe:["Triff mindestens zwei Gegner im selben Rundhieb.",5,a=>a.count>=2],
    spear:["Durchbohre zwei oder mehr Ziele in einer Reihe.",6,a=>a.count>=2],
    organ:["Töte aus mindestens vier Feldern Entfernung.",6,a=>a.range>=4&&a.kills>0],
    hook:["Ziehe ein entferntes Ziel zu dir heran.",8,a=>a.range>=3&&!a.kills],
    maw:["Verbrenne mindestens drei Gegner auf einmal.",3,a=>a.count>=3],
    storm:["Lass den Blitz auf mindestens zwei weitere Gegner springen.",5,a=>a.count>=3],
    chalice:["Entziehe einem Gegner mindestens vier LP für dich.",10,a=>a.heal>=4],
    bell:["Stoße mit einer Druckwelle mindestens zwei Gegner zurück.",5,a=>a.moved>=2],
    eye:["Friere einen noch beweglichen Gegner ein.",10,a=>a.frozen],
    wheel:["Erziele mit einer Sägefahrt zwei Todesstöße.",4,a=>a.kills>=2],
    hand:["Richte mindestens fünf Gegner auf einmal.",3,a=>a.kills>=5],
    club:["Schleudere ein Ziel gegen Stein oder eine Tür.",6,a=>a.hits>1],
    longbow:["Triff ein Ziel aus mindestens fünf Feldern Entfernung.",8,a=>a.range>=5],
    chain:["Erbeute mit einem Kettenschlag mehrere Todesprämien.",4,a=>a.kills>=2],
    gorgon:["Zerschmettere die Starre eines Gegners.",6,a=>a.target.frozen],
    labrys:["Spalte mit einem Hieb eine Reihe aus drei Gegnern.",3,a=>a.count>=3],
    fang:["Heile dich mit einem tödlichen Biss.",8,a=>a.heal>0&&a.kills>0],
    tendrils:["Erwische einen Boss beim Ausholen.",3,a=>a.aiming],
    sabbath:["Triff mit dem Feuerball auch einen Nachbarn.",8,a=>a.count>=2]
  };
  const gilded=["rat","slime","skeleton","sentinel"];
  const treasures={crown:"Aschenkrone",seal:"Siegel der Vesper",light:"Grubenlicht",seed:"Herzsamen"};
  const relics=Object.keys(Chronicle.items).slice(0,16);
  const endings={
    mercy:["Der letzte Hirte","Du führst die Toten ins Freie. Als die Sonne aufgeht, sind ihre Halsbänder leer.","Zwei treue Schatten warten am Ausgang."],
    wrath:["Die Hand, die blieb","Deine Hand öffnet sich. In ihrer Mitte kniet ein winziger Gott und bittet um Gnade.","Sprich fünf Urteile in einer Expedition."],
    smith:["Der eiserne Erbe","Der Amboss antwortet auf deinen letzten Schlag. Tief unter der Erde beginnt ein zweites Herz zu schlagen.","Drei Umbauten öffnen das Tor der Schmiede."],
    debt:["Der neue Sammler","Die Münzen wachsen unter deiner Haut zusammen. Schon hörst du den nächsten Abenteurer zählen.","Verlasse das Gewölbe mit mindestens 150 Gold."],
    pact:["Ein Platz am Feuer","Dein Begleiter trägt das Relikt über die Schwelle. Zum ersten Mal erinnert er sich an seinen Namen.","Bring einen Gefährten lebend ans Licht."],
    dawn:["Ein Morgen ohne Glocken","Die Sonne steigt über der leeren Treppe auf. Du schließt das Tor von außen.","Entkomme ohne Begleitung, große Beute oder viele Umbauten."]
  };
  function ending(s){
    if(s.status!=="won"||s.meta.mode==="arena")return null;
    const friends=Chronicle.guards(s).length;
    return friends>=2?"mercy":s.meta.hands>=5?"wrath":s.meta.forge.made.length>=3?"smith":
      s.player.gold>=150?"debt":friends?"pact":"dawn";
  }
  const masks={
    base:["Beruf","Immer verfügbar",()=>true],
    wolf:["Knochenwolf","Binde einen Wachhund.",d=>d.earned.has("hound")],
    flame:["Gluthelm","Schmiede eine Waffe.",d=>d.earned.has("forge")],
    monarch:["Totenkönig","Sammle sechs verschiedene Bossköpfe.",d=>d.trophies.size>=6],
    oracle:["Sternenseher","Entdecke zwei Goldvarianten.",d=>d.legacy.gold.length>=2],
    reaper:["Seelenernter","Meistere fünf Waffen.",d=>mastered(d)>=5],
    sun:["Sonnenmaske","Schließe eine Wochenaufgabe ab.",d=>d.legacy.weeks.length>0]
  };
  const trials=[
    ["Götterfasten","Berge das Relikt ohne die Hand Gottes. Doppelt so viele Fallen.","vesper",
      s=>s.meta.hands===0,f=>({...f,traps:Math.min(300,f.traps*2)})],
    ["Der zehnte Nagel","Zehn Siege und das Relikt. Vier Extra-Gegner je Ebene.","aschengrund",
      s=>s.meta.kills>=10,f=>({...f,monsters:Math.min(300,f.monsters+4)})],
    ["Gold im Dunkeln","Berge das Relikt mit 80 Gold. Keine Wandfackeln.","schacht",
      s=>s.player.gold>=80,f=>({...f,torches:0})],
    ["Hammer und Herz","Berge das Relikt mit einem Umbau. Nur zwei Truhen je Ebene.","wurzeldom",
      s=>s.meta.forge.made.length>0,f=>({...f,treasures:2})]
  ];
  function week(date=new Date()){
    const monday=new Date(date);
    monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
    const day=monday.toISOString().slice(0,10);
    const [name,goal,profile,test,modify]=trials[Math.floor(Date.parse(day)/604800000)%trials.length];
    const profiles=DUNGEON_CONFIG.profiles;
    return {day,seed:"Woche-"+day,name,goal,test,modify,profile:profiles[profile]?profile:Object.keys(profiles)[0]};
  }
  function trial(s){
    if(s.meta.mode!=="weekly"||!/^Woche-\d{4}-\d{2}-\d{2}$/.test(s.seed))return;
    const d=new Date(s.seed.slice(6));
    if(!Number.isFinite(+d)||d.getUTCFullYear()<2020)return;
    const w=week(d);
    if(w.seed===s.seed&&w.profile===s.profile)return w;
  }
  function markGold(s){
    if(["arena","editor"].includes(s.meta.mode))return;
    const rng=Dungeon.randomFor(["gilded",s.seed,s.profile,s.depth,s.meta.secret,s.meta.seal].join("|"));
    for(const l of [s.level,s.level.other]){
      if(!l)continue;
      for(const e of l.enemies)if(gilded.includes(e.kind)&&!e.variant&&rng()<.045)e.gilded=true;
    }
  }
  const mastered=d=>Object.keys(tasks).filter(id=>d.legacy.counts[id]>=tasks[id][1]).length;
  const canWear=(data,id)=>Object.hasOwn(masks,id)&&(data.divine||masks[id][2](data));
  function restore(raw,divine){
    const unique=(list,ids)=>divine?[...ids]:ids.filter(k=>Array.isArray(list)&&list.includes(k));
    const counts={};
    for(const [id,[,max]] of Object.entries(tasks)){
      const n=raw?.counts?.[id];
      counts[id]=divine?max:Number.isSafeInteger(n)&&n>=0?Math.min(max,n):0;
    }
    const records=Array.isArray(raw?.records)?raw.records.filter(r=>r&&typeof r.name==="string"&&r.name.length<=32&&
      typeof r.id==="string"&&r.id.length<=80&&typeof r.won==="boolean"&&Object.hasOwn(Chronicle.modes,r.mode)&&
      [r.depth,r.kills,r.score,r.turns].every(n=>Number.isSafeInteger(n)&&n>=0)).slice(0,10):[];
    const weeks=Array.isArray(raw?.weeks)?[...new Set(raw.weeks.filter(w=>typeof w==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(w)))]:[];
    const recent=Array.isArray(raw?.recent)?raw.recent.filter(a=>Array.isArray(a)&&typeof a[0]==="string"&&Number.isSafeInteger(a[1])).slice(-32):[];
    return {counts,gold:unique(raw?.gold,gilded),ends:unique(raw?.ends,Object.keys(endings)),records,weeks,recent,
      treasures:unique(raw?.treasures,Object.keys(treasures)),gear:unique(raw?.gear,["axe","spear"]),
      relics:unique(["dice","finger",...(Array.isArray(raw?.relics)?raw.relics:[])],relics)};
  }
  function create(data,raw,save,notify){
    const legacy=data.legacy=restore(raw?.legacy,data.divine);
    data.mask=typeof raw?.mask==="string"&&canWear(data,raw.mask)?raw.mask:"base";
    function selectMask(id){
      if(!canWear(data,id))return false;
      data.mask=id;save();return true;
    }
    function collect(field,id,message){
      if(data.divine||legacy[field].includes(id))return;
      legacy[field].push(id);save();
      if(message)notify(message);
    }
    function loot(id){
      if(relics.includes(id))collect("relics",id);
      if(id==="axe"||id==="spear")collect("gear",id);
    }
    function golden(e){
      if(e.gilded&&gilded.includes(e.kind))collect("gold",e.kind,"Goldvariante · "+Dungeon.bestiary[e.kind].name);
    }
    function action(s,effect,stats){
      const {kind,targets}=effect;
      if(data.divine||!targets.length)return;
      const [,goal,qualifies]=tasks[kind];
      if(legacy.counts[kind]>=goal)return;
      const target=targets[0],p=s.player;
      if(!qualifies({...stats,target,count:effect.direct??targets.length,aiming:targets.some(e=>e.aimAt),
        range:Math.abs(target.x-p.x)+Math.abs(target.y-p.y)}))return;
      // Replaying the same turn from a manual snapshot gives no extra credit.
      const last=legacy.recent.find(([id])=>id===s.meta.id);
      if(last&&last[1]>=s.turns)return;
      if(last)last[1]=s.turns;
      else legacy.recent.push([s.meta.id,s.turns]);
      if(legacy.recent.length>32)legacy.recent.shift();
      legacy.counts[kind]++;
      save();
      if(legacy.counts[kind]===goal)notify("Gemeistert · "+weapons[kind].name);
    }
    function finish(s){
      if(data.divine||s.status==="playing")return;
      const {id,mode,kills}=s.meta,won=s.status==="won",depth=s.depth+1;
      const end=ending(s),w=trial(s);
      if(won&&w&&w.test(s))collect("weeks",w.day,"Wochenmedaille · "+w.name);
      if(end){
        collect("ends",end,"Ende · "+endings[end][0]);
        collect("treasures",({vesper:"seal",schacht:"light",wurzeldom:"seed"})[s.profile]??"crown");
      }
      const score=depth*100+kills*10+s.player.gold+(won?500:0);
      if(legacy.records.some(r=>r.id===id&&r.score>=score))return;
      const record={id,mode,kills,depth,won,name:s.player.name,turns:s.turns,score};
      const next=[...legacy.records.filter(r=>r.id!==id),record].sort((a,b)=>b.score-a.score||a.turns-b.turns).slice(0,10);
      if(next.includes(record)){legacy.records=next;save();}
    }
    return {action,selectMask,loot,golden,finish};
  }
  return {create,tasks,mastered,masks,canWear,week,trial,ending,endings,gilded,markGold,relics,treasures};
})();
