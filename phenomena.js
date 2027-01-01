// Each floor keeps its own clock, including while a secret passage is open.
window.Phenomena=(()=>{
  "use strict";
  const {key,at,distances,isFloor,directions,bestiary,randomFor}=Dungeon;
  const {boss,free,guards}=Chronicle;
  const all={
    moon:["Blutmond","Alle sieben Züge kann eine Leiche aufstehen, bis zu sechsmal. Durchsuche sie rechtzeitig."],
    hunt:["Die große Jagd","Eine riesige Eisenwache verfolgt dich durch das ganze Gewölbe. Türen halten sie auf."],
    gold:["Goldrausch","Doppelte Goldbeute in Truhen. Viele der zusätzlichen Truhen beißen."],
    silence:["Silberne Stille","Kein Schritt, kein Atemzug. Nur deine Waffen und ein ferner Schrei sind zu hören."],
    rain:["Knochenregen","Alle sechs Züge fällt eine durchsuchbare Leiche von der Decke."],
    parade:["Die Prozession","Drei Beichtväter ziehen zwischen Eingang und Abstieg hin und her."],
    night:["Ewige Nacht","Folge dem Licht der Pilze und Fackeln. In der Ferne siehst du nur die Augen der Feinde."],
    hunger:["Der Hunger","Alle drei Züge verschlingen stärkere Monster schwächere Nachbarn und wachsen."],
    grave:["Grabesruhe","Die erste geöffnete Truhe weckt das Gewölbe. Nur Bosse halten schon Wache."],
    skin:["Fleischwerdung","Wände pulsieren. Augen öffnen sich im Mauerwerk und folgen deinem Blick."]
  };
  function choose(s){
    const config=DUNGEON_CONFIG.phenomena;
    const options=Array.isArray(config)?config:Object.keys(all);
    const pool=[...new Set(options.filter(id=>typeof id==="string"&&Object.hasOwn(all,id)))];
    if(!pool.length)return;
    const seed="phenomena|"+s.seed+"|"+s.profile;
    const tour=Math.floor(s.depth/pool.length);
    function shuffle(n){
      const ids=[...pool],rng=randomFor(seed+"|"+n);
      for(let i=ids.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [ids[i],ids[j]]=[ids[j],ids[i]];
      }
      return ids;
    }
    const ids=shuffle(pool.length===2?0:tour);
    if(tour&&ids.length>2&&ids[0]===shuffle(tour-1).at(-1))[ids[0],ids[1]]=[ids[1],ids[0]];
    return ids[(s.depth+(s.meta.secret?1:0))%pool.length];
  }
  function prepare(s){
    const l=s.level;
    if(l.phenomenon||["editor","arena"].includes(s.meta.mode))return;
    const kind=choose(s);
    if(!kind)return;
    const event=l.phenomenon={kind,turns:0};
    if(!["gold","hunt","parade","grave"].includes(kind))return;
    const cells=free(l,l.start,3);
    const bonus=s.meta.mode==="endless"?s.depth*2:0;
    if(kind==="hunt"||kind==="parade"){
      const hunter=kind==="hunt",id=hunter?"sentinel":"confessor";
      const routes=distances(l,l.start.x,l.start.y,Infinity,(_,x,y)=>isFloor(l,x,y)&&!l.props.some(t=>t.type==="door"&&at(t,x,y)));
      const open=cells.filter(t=>routes.has(key(t.x,t.y)));
      const ordered=(open.length>=(hunter?1:3)?open:cells).sort((a,b)=>Math.abs(a.d-8)-Math.abs(b.d-8));
      const first=ordered[0];
      if(!first)return;
      const path=distances(l,first.x,first.y);
      ordered.sort((a,b)=>path.get(key(a.x,a.y))-path.get(key(b.x,b.y)));
      for(const {x,y} of ordered.slice(0,hunter?1:3)){
        const e={kind:id,x,y,hp:bestiary[id].hp+bonus};
        if(hunter)Object.assign(e,{hunter:true,growth:3,hp:e.hp+14});
        else e.march=true;
        l.enemies.push(e);
      }
    }
    if(kind==="gold"){
      const rng=randomFor("gold|"+s.seed+"|"+s.depth);
      for(let i=0;i<6&&cells.length&&l.items.length<300;i++){
        const [{x,y}]=cells.splice(Math.floor(rng()*cells.length),1);
        l.items.push({x,y,gold:10+s.depth*2,open:false,weapon:null,mimic:i%2===0});
      }
      for(const chest of [...l.items,...(l.other?.items??[])])chest.gold*=2;
    }
    if(kind==="grave"){
      if(!l.items.length){
        const {x,y}=cells[0]??l.start;
        l.items.push({x,y,gold:10,open:false,weapon:null});
      }
      const dormant=e=>({kind:e.kind,hp:e.hp,...(e.variant?{variant:e.variant}:{})});
      event.buried=l.enemies.filter(e=>!boss(e.kind)).map(dormant);
      l.enemies=l.enemies.filter(e=>boss(e.kind));
      if(l.other){
        event.buried.push(...l.other.enemies.map(dormant));
        l.other.enemies=[];
      }
    }
  }
  const occupied=(s,x,y)=>at(s.player,x,y)||guards(s).some(g=>at(g,x,y))||
    s.level.enemies.some(e=>e.hp>0&&at(e,x,y));
  function wake(s,log,sound){
    const l=s.level,event=l.phenomenon;
    if(!event?.buried)return;
    const ground=l.upper?l.other:l;
    const origin=l.upper?ground.start:s.player;
    const spots=free(ground,origin,1).filter(t=>l.upper||!occupied(s,t.x,t.y));
    spots.sort((a,b)=>Math.abs(a.d-5)-Math.abs(b.d-5));
    for(const e of event.buried){
      const t=spots.shift();
      if(!t)break;
      const risen={kind:e.kind,hp:e.hp,x:t.x,y:t.y,...(e.variant?{variant:e.variant}:{})};
      Depths.mark(s,risen,ground.enemies.length);
      ground.enemies.push(risen);
    }
    delete event.buried;
    sound.play("scream");
    log("Die Grabesruhe bricht. Die Toten stehen auf!");
  }
  function tick(s,{spawn,death,log,sound}){
    const l=s.level,event=l.phenomenon;
    if(!event)return;
    const {kind}=event,n=++event.turns;
    if(kind==="silence"&&n%13===7){
      sound.play("scream");
      log("Ein Schrei zerreißt die Stille.");
    }
    if(kind==="moon"&&n%7===0){
      const i=l.props.findIndex(t=>t.type==="corpse"&&!occupied(s,t.x,t.y)&&isFloor(l,t.x,t.y));
      if(i<0||event.raised>=6)return;
      const t=l.props[i];
      if(spawn("skeleton",t)){
        l.props.splice(i,1);
        event.raised=(event.raised??0)+1;
        sound.play("wither");log("Blutmond · Eine Leiche erhebt sich.");
      }
    }
    if(kind==="rain"&&n%6===0){
      const spots=free(l,s.player).filter(t=>t.d<=4&&!occupied(s,t.x,t.y));
      const [dx,dy]=directions[s.player.dir];
      const t=spots.find(v=>v.d>=2&&at(v,s.player.x+dx*v.d,s.player.y+dy*v.d))??spots[0];
      if(t){
        const corpse={type:"corpse",x:t.x,y:t.y,ttl:36};
        l.props.push(corpse);
        Impacts.queue(corpse,"fall",performance.now(),620);
        sound.play("rubble",.38);log("Ein Leichnam schlägt in deiner Nähe auf.");
      }
    }
    if(kind==="hunger"&&n%3===0){
      const prey=l.enemies.filter(e=>e.hp>0&&!boss(e.kind)&&!e.iced);
      for(const e of prey){
        if(e.hp<=0||e.frozen||e.growth>=5)continue;
        const meal=prey.find(t=>t.hp>0&&t.hp<e.hp&&Math.abs(t.x-e.x)+Math.abs(t.y-e.y)===1);
        if(!meal)continue;
        e.hp+=meal.hp;
        Depths.promote(e,log,sound,true);
        meal.hp=0;
        death(meal,false);
        sound.play("bite");log(bestiary[e.kind].name+" verschlingt "+bestiary[meal.kind].name+" und wächst.");
      }
    }
  }
  // These actors still use normal melee, guard interception and trap checks.
  function move(s,e,blocked){
    if(!e.hunter&&!e.march)return false;
    const l=s.level;
    if(l.phenomenon.turns%2&&!e.march)return true;
    const goal=e.returning?l.start:l.exit;
    if(e.march&&at(e,goal.x,goal.y))e.returning=!e.returning;
    const target=e.hunter?s.player:e.returning?l.start:l.exit;
    const paths=distances(l,target.x,target.y,Infinity,(_,x,y)=>isFloor(l,x,y)&&!blocked(x,y));
    const d=paths.get(key(e.x,e.y));
    for(const [dx,dy] of directions){
      const x=e.x+dx,y=e.y+dy;
      if(paths.get(key(x,y))===d-1&&!occupied(s,x,y)){
        Object.assign(e,{x,y});break;
      }
    }
    return true;
  }
  return {all,choose,prepare,wake,tick,move};
})();
